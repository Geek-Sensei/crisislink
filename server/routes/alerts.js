import express from 'express'
import rateLimit from 'express-rate-limit'
import Alert from '../models/Alert.js'
import Hotel from '../models/Hotel.js'
import User from '../models/User.js'
import auth, { requireRole } from '../middleware/auth.js'
import { classifyAlert, generateIncidentReport } from '../services/ai.js'
import { scoreResponder } from '../services/dispatch.js'
import { sendSms } from '../services/sms.js'
import { simulateResponderMovement, stopResponderMovement } from '../services/simulation.js'

const router = express.Router()
const classifyLimiter = rateLimit({ windowMs: 60_000, limit: 10 })

function maskPhone(phone = '') {
  const last = phone.slice(-5)
  const prefix = phone.startsWith('+') ? phone.slice(0, 3) : '+91'
  return `${prefix} ***** ${last}`
}

async function fullAlert(id) {
  const alert = await Alert.findById(id)
    .populate('raisedBy', 'name floor room')
    .populate('responderId', 'name responderType reliabilityScore')
    .populate('hotelId', 'name hotelCode address lat lng')
  return alert
}

router.post('/classify', classifyLimiter, async (req, res) => {
  const io = req.app.get('io')
  const { type, description, floor, room, hotelId } = req.body
  const hotel = await Hotel.findById(hotelId)
  if (!hotel) return res.status(404).json({ error: 'Hotel not found' })
  let guest = req.user
  if (!guest?._id && req.headers.authorization) {
    try {
      const authHeader = req.headers.authorization
      req.headers.authorization = authHeader
    } catch {}
  }
  const alert = await Alert.create({
    type: type || 'general',
    severity: 'critical',
    floor,
    room,
    description,
    raisedBy: req.body.raisedBy,
    hotelId,
    guestAction: 'Stay calm. Hotel staff and responders have been notified.',
    summary: 'Emergency alert has been raised',
    events: [{ actor: 'guest', action: 'Alert raised' }],
  })
  let payload = await fullAlert(alert._id)
  io.to(`hotel-${hotel.hotelCode}`).emit('alert:created', payload)

  const responders = await User.find({ role: 'responder', available: true, verified: true, coverageZones: hotel.address?.postcode })
  const scored = responders.map((r) => ({ responder: r, score: scoreResponder(r, alert, hotel) })).sort((a, b) => b.score - a.score)
  if (scored[0]) {
    io.to(`responder-${scored[0].responder._id}`).emit('alert:created', {
      ...(payload.toObject ? payload.toObject() : payload),
      dispatchScore: scored[0].score,
      candidateResponders: scored.map((s) => String(s.responder._id)),
    })
    setTimeout(async () => {
      const fresh = await Alert.findById(alert._id)
      if (!fresh || fresh.status !== 'open') return
      const next = scored[1]
      if (next) {
        io.to(`responder-${next.responder._id}`).emit('alert:created', {
          ...(payload.toObject ? payload.toObject() : payload),
          dispatchScore: next.score,
          candidateResponders: scored.slice(1).map((s) => String(s.responder._id)),
        })
      }
    }, 30_000)
  }
  res.status(201).json(payload)

  const ai = await classifyAlert(description || type || '')
  Object.assign(alert, ai)
  alert.events.push({ actor: 'ai', action: `Classified as ${ai.type} ${ai.severity}` })
  await alert.save()
  payload = await fullAlert(alert._id)
  io.to(`hotel-${hotel.hotelCode}`).emit('alert:classified', { alertId: alert._id, ...ai, alert: payload })
  io.to(`hotel-${hotel.hotelCode}-floor-${alert.floor}`).emit('alert:classified', { alertId: alert._id, ...ai, alert: payload })
})

router.get('/', auth, async (req, res) => {
  const filter = {}
  if (req.query.hotelId) filter.hotelId = req.query.hotelId
  if (req.query.status) filter.status = req.query.status
  if (req.user.role === 'hotel_staff') filter.hotelId = req.user.hotelId
  const alerts = await Alert.find(filter).sort({ raisedAt: -1 }).limit(50)
    .populate('raisedBy', 'name floor room')
    .populate('responderId', 'name responderType')
    .populate('hotelId', 'name hotelCode address lat lng')
  res.json(alerts)
})

router.get('/:id', auth, async (req, res) => res.json(await fullAlert(req.params.id)))

router.patch('/:id/accept', auth, requireRole('responder'), async (req, res) => {
  const io = req.app.get('io')
  const alert = await Alert.findById(req.params.id)
  const hotel = await Hotel.findById(alert.hotelId)
  alert.responderId = req.user._id
  alert.status = 'accepted'
  alert.events.push({ actor: req.user.name, action: 'Accepted alert' })
  await alert.save()
  io.to(`hotel-${hotel.hotelCode}`).emit('alert:accepted', { alertId: alert._id, responder: req.user, eta: '9 min' })
  simulateResponderMovement(req.user._id, hotel, io)
  res.json(await fullAlert(alert._id))
})

router.patch('/:id/on-scene', auth, requireRole('responder'), async (req, res) => {
  const alert = await Alert.findByIdAndUpdate(req.params.id, { status: 'onScene', $push: { events: { actor: req.user.name, action: 'Responder on scene' } } }, { new: true })
  res.json(alert)
})

router.patch('/:id/resolve', auth, requireRole('responder'), async (req, res) => {
  const io = req.app.get('io')
  const alert = await Alert.findById(req.params.id)
  const hotel = await Hotel.findById(alert.hotelId)
  stopResponderMovement(alert.responderId)
  alert.status = 'awaitingSafetyConfirmation'
  alert.resolvedAt = new Date()
  alert.events.push({ actor: req.user.name, action: 'Marked resolved; awaiting guest safety confirmation' })
  await alert.save()
  io.to(`hotel-${hotel.hotelCode}-floor-${alert.floor}`).emit('safety:ping', { alertId: alert._id })
  io.to(`hotel-${hotel.hotelCode}`).emit('safety:ping', { alertId: alert._id, floor: alert.floor })
  setTimeout(async () => {
    const fresh = await Alert.findById(alert._id)
    if (fresh && !fresh.safetyConfirmed && fresh.status === 'awaitingSafetyConfirmation') {
      io.to(`responder-${fresh.responderId}`).emit('alert:reopened', { alertId: fresh._id, room: fresh.room, guestName: 'Guest' })
    }
  }, 60_000)
  res.json(await fullAlert(alert._id))
})

router.patch('/:id/confirm-safe', auth, requireRole('guest'), async (req, res) => {
  const io = req.app.get('io')
  const alert = await Alert.findById(req.params.id)
  const hotel = await Hotel.findById(alert.hotelId)
  alert.safetyConfirmed = true
  alert.status = 'resolved'
  alert.events.push({ actor: req.user.name, action: 'Guest confirmed safe' })
  await alert.save()
  io.to(`hotel-${hotel.hotelCode}`).emit('safety:confirm', { alertId: alert._id, userId: req.user._id })
  res.json(await fullAlert(alert._id))
})

router.post('/:id/broadcast', auth, requireRole('hotel_staff'), async (req, res) => {
  const io = req.app.get('io')
  const alert = await Alert.findById(req.params.id)
  const hotel = await Hotel.findById(alert.hotelId)
  const floor = req.body.floor || alert.floor
  const room = floor === 'all' ? `hotel-${hotel.hotelCode}` : `hotel-${hotel.hotelCode}-floor-${floor}`
  io.to(room).emit('broadcast:floor', { message: req.body.message, sentBy: req.user.name })
  await sendSms('floor-guests', req.body.message)
  res.json({ ok: true, count: floor === 'all' ? 4 : 4 })
})

router.post('/:id/report', auth, requireRole('hotel_staff'), async (req, res) => {
  const alert = await Alert.findById(req.params.id)
  const [hotel, guest, responder] = await Promise.all([
    Hotel.findById(alert.hotelId),
    User.findById(alert.raisedBy).select('name'),
    User.findById(alert.responderId).select('name'),
  ])
  alert.incidentReport = await generateIncidentReport(alert, hotel, guest || { name: 'Guest' }, responder)
  await alert.save()
  res.json({ incidentReport: alert.incidentReport })
})

export { maskPhone }
export default router
