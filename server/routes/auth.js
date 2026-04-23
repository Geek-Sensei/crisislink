import express from 'express'
import bcrypt from 'bcryptjs'
import QRCode from 'qrcode'
import Hotel from '../models/Hotel.js'
import User from '../models/User.js'
import auth, { signToken } from '../middleware/auth.js'

const router = express.Router()

const publicUser = (user) => {
  const obj = user.toObject ? user.toObject() : user
  delete obj.passwordHash
  if (obj.role !== 'guest') delete obj.phone
  return obj
}

router.post('/guest-checkin', async (req, res) => {
  const { name, phone, room, hotelCode } = req.body
  const hotel = await Hotel.findOne({ hotelCode: String(hotelCode || '').toUpperCase() })
  if (!hotel) return res.status(404).json({ error: 'Hotel not found' })
  const floor = Number(String(room || '').match(/\d/)?.[0] || 1)
  const user = await User.create({ name, phone, room, floor, hotelId: hotel._id, role: 'guest' })
  const token = signToken(user)
  res.json({ token, user: publicUser(user), hotel })
})

router.post('/staff-login', async (req, res) => {
  const user = await User.findOne({ email: String(req.body.email || '').toLowerCase(), role: 'hotel_staff' })
  if (!user || !await bcrypt.compare(req.body.password || '', user.passwordHash || '')) return res.status(401).json({ error: 'Invalid credentials' })
  const hotel = await Hotel.findById(user.hotelId)
  res.json({ token: signToken(user), user: publicUser(user), hotel })
})

router.post('/responder-login', async (req, res) => {
  const user = await User.findOne({ email: String(req.body.email || '').toLowerCase(), role: 'responder' })
  if (!user || !await bcrypt.compare(req.body.password || '', user.passwordHash || '')) return res.status(401).json({ error: 'Invalid credentials' })
  res.json({ token: signToken(user), user: publicUser(user) })
})

router.post('/hotel-register', async (req, res) => {
  const { name, email, password, street, city, postcode, lat, lng } = req.body
  const passwordHash = await bcrypt.hash(password, 12)
  const hotelCode = String(name || 'HOTELX').replace(/[^a-z0-9]/gi, '').slice(0, 5).toUpperCase().padEnd(5, 'X') + Math.floor(Math.random() * 9 + 1)
  const hotel = await Hotel.create({
    name,
    email,
    passwordHash,
    hotelCode,
    address: { street, city, postcode },
    lat: Number(lat),
    lng: Number(lng),
  })
  const user = await User.create({ name: 'Duty Manager', email, passwordHash, role: 'hotel_staff', hotelId: hotel._id })
  hotel.staffIds = [user._id]
  await hotel.save()
  const qrDataUrl = await QRCode.toDataURL(`${process.env.VITE_CLIENT_URL || 'http://localhost:5173'}/guest/checkin?code=${hotel.hotelCode}`)
  res.json({ token: signToken(user), user: publicUser(user), hotel, hotelCode: hotel.hotelCode, qrDataUrl })
})

router.post('/responder-register', async (req, res) => {
  const passwordHash = await bcrypt.hash(req.body.password, 12)
  const user = await User.create({
    name: req.body.name,
    email: String(req.body.email || '').toLowerCase(),
    passwordHash,
    role: 'responder',
    responderType: req.body.responderType,
    coverageZones: req.body.coverageZones || [],
    available: false,
    verified: false,
    lat: Number(req.body.lat || 13.08),
    lng: Number(req.body.lng || 80.27),
  })
  res.status(201).json({ user: publicUser(user) })
})

router.get('/me', auth, async (req, res) => {
  const hotel = req.user.hotelId ? await Hotel.findById(req.user.hotelId) : null
  res.json({ user: publicUser(req.user), hotel })
})

export default router
