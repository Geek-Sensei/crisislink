import express from 'express'
import multer from 'multer'
import path from 'path'
import Hotel from '../models/Hotel.js'
import auth, { requireRole } from '../middleware/auth.js'
import floorPlanAccess from '../middleware/floorPlanAccess.js'

const router = express.Router()
const storage = multer.diskStorage({
  destination: 'uploads/floorplans',
  filename: (req, file, cb) => cb(null, `${req.params.id}-${Date.now()}${path.extname(file.originalname)}`),
})
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => cb(file.mimetype.startsWith('image/') ? null : new Error('Images only'), file.mimetype.startsWith('image/')),
})

router.get('/:id', auth, async (req, res) => res.json(await Hotel.findById(req.params.id).select('-passwordHash')))

router.patch('/:id', auth, requireRole('hotel_staff'), async (req, res) => {
  const hotel = await Hotel.findByIdAndUpdate(req.params.id, req.body, { new: true }).select('-passwordHash')
  res.json(hotel)
})

router.post('/:id/upload-floorplan', auth, requireRole('hotel_staff'), upload.single('floorplan'), async (req, res) => {
  const hotel = await Hotel.findById(req.params.id)
  hotel.floorPlanPaths.push({ floor: Number(req.body.floor), path: req.file.path })
  await hotel.save()
  res.json({ path: req.file.path })
})

router.get('/:id/floorplan/:floor', auth, floorPlanAccess, async (req, res) => {
  const hotel = await Hotel.findById(req.params.id)
  const plan = hotel.floorPlanPaths.find((p) => p.floor === Number(req.params.floor))
  if (!plan) return res.status(404).json({ error: 'Floor plan not found' })
  res.sendFile(path.resolve(plan.path))
})

export default router
