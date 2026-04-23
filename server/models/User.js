import mongoose from 'mongoose'

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, lowercase: true },
  phone: String,
  passwordHash: String,
  role: { type: String, enum: ['guest', 'hotel_staff', 'responder'], required: true },
  hotelId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hotel' },
  floor: Number,
  room: String,
  coverageZones: [String],
  responderType: { type: String, enum: ['fire', 'medical', 'police'] },
  available: { type: Boolean, default: false },
  reliabilityScore: { type: Number, default: 0.8, min: 0, max: 1 },
  lat: Number,
  lng: Number,
  verified: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
})

userSchema.index({ email: 1 })
userSchema.index({ hotelId: 1 })
userSchema.index({ role: 1 })
userSchema.index({ coverageZones: 1 })

export default mongoose.model('User', userSchema)
