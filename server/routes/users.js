import express from 'express'
import User from '../models/User.js'
import auth, { requireRole } from '../middleware/auth.js'

const router = express.Router()

router.get('/', auth, requireRole('hotel_staff'), async (req, res) => {
  const filter = {}
  if (req.query.hotelId) filter.hotelId = req.query.hotelId
  if (req.query.role) filter.role = req.query.role
  const users = await User.find(filter).select('-passwordHash -phone').sort({ room: 1 })
  res.json(users)
})

router.patch('/:id/availability', auth, requireRole('responder'), async (req, res) => {
  if (String(req.user._id) !== String(req.params.id)) return res.status(403).json({ error: 'Access denied' })
  const user = await User.findByIdAndUpdate(req.params.id, { available: Boolean(req.body.available) }, { new: true }).select('-passwordHash')
  res.json(user)
})

export default router
