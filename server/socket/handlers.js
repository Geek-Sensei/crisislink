import Hotel from '../models/Hotel.js'
import User from '../models/User.js'
import Alert from '../models/Alert.js'
import { simulateResponderMovement, stopResponderMovement } from '../services/simulation.js'

export default function attachSocketHandlers(io) {
  io.on('connection', (socket) => {
    socket.on('join-hotel', async ({ hotelCode, floor, userId }) => {
      const hotel = await Hotel.findOne({ hotelCode: String(hotelCode || '').toUpperCase() })
      if (!hotel) return
      if (userId) {
        const user = await User.findById(userId)
        if (user && String(user.hotelId) !== String(hotel._id)) return
      }
      socket.join(`hotel-${hotel.hotelCode}`)
      if (floor) socket.join(`hotel-${hotel.hotelCode}-floor-${floor}`)
    })

    socket.on('join-responder', async ({ responderId }) => {
      const user = await User.findById(responderId)
      if (user?.role === 'responder') socket.join(`responder-${user._id}`)
    })

    socket.on('alert:accept', async ({ alertId, responderId }) => {
      const [alert, responder] = await Promise.all([Alert.findById(alertId), User.findById(responderId)])
      if (!alert || responder?.role !== 'responder') return
      const hotel = await Hotel.findById(alert.hotelId)
      alert.status = 'accepted'
      alert.responderId = responder._id
      alert.events.push({ actor: responder.name, action: 'Accepted alert' })
      await alert.save()
      io.to(`hotel-${hotel.hotelCode}`).emit('alert:accepted', { alertId: alert._id, responder, eta: '9 min' })
      simulateResponderMovement(responder._id, hotel, io)
    })

    socket.on('location:update', async ({ responderId, lat, lng }) => {
      const responder = await User.findByIdAndUpdate(responderId, { lat, lng }, { new: true })
      const alert = await Alert.findOne({ responderId, status: { $in: ['accepted', 'onScene'] } })
      if (!alert) return
      const hotel = await Hotel.findById(alert.hotelId)
      io.to(`hotel-${hotel.hotelCode}`).emit('location:update', { responderId: responder._id, lat, lng, eta: '6 min' })
    })

    socket.on('alert:on-scene', async ({ alertId }) => {
      const alert = await Alert.findById(alertId)
      if (!alert) return
      const hotel = await Hotel.findById(alert.hotelId)
      alert.status = 'onScene'
      alert.events.push({ actor: 'responder', action: 'Responder on scene' })
      await alert.save()
      io.to(`hotel-${hotel.hotelCode}`).emit('alert:accepted', { alertId: alert._id, responder: await User.findById(alert.responderId), eta: 'Arrived' })
    })

    socket.on('alert:resolve', async ({ alertId }) => {
      const alert = await Alert.findById(alertId)
      if (!alert) return
      const hotel = await Hotel.findById(alert.hotelId)
      stopResponderMovement(alert.responderId)
      alert.status = 'awaitingSafetyConfirmation'
      alert.events.push({ actor: 'responder', action: 'Marked resolved; awaiting guest safety confirmation' })
      await alert.save()
      io.to(`hotel-${hotel.hotelCode}-floor-${alert.floor}`).emit('safety:ping', { alertId: alert._id })
      io.to(`hotel-${hotel.hotelCode}`).emit('safety:ping', { alertId: alert._id, floor: alert.floor })
      setTimeout(async () => {
        const fresh = await Alert.findById(alert._id)
        if (fresh && !fresh.safetyConfirmed && fresh.status === 'awaitingSafetyConfirmation') {
          io.to(`responder-${fresh.responderId}`).emit('alert:reopened', { alertId: fresh._id, room: fresh.room, guestName: 'Guest' })
        }
      }, 60_000)
    })

    socket.on('safety:confirm', async ({ alertId, userId }) => {
      const [alert, user] = await Promise.all([Alert.findById(alertId), User.findById(userId)])
      if (!alert || user?.role !== 'guest') return
      const hotel = await Hotel.findById(alert.hotelId)
      alert.safetyConfirmed = true
      alert.status = 'resolved'
      alert.events.push({ actor: user.name, action: 'Guest confirmed safe' })
      await alert.save()
      io.to(`hotel-${hotel.hotelCode}`).emit('safety:confirm', { alertId: alert._id, userId })
    })
  })
}
