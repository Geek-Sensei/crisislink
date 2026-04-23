import mongoose from 'mongoose'

const hotelSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  passwordHash: { type: String, required: true },
  address: {
    street: String,
    city: String,
    postcode: String,
  },
  hotelCode: { type: String, unique: true, uppercase: true, length: 6 },
  floorPlanPaths: [{ floor: Number, path: String }],
  staffIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  lat: Number,
  lng: Number,
  createdAt: { type: Date, default: Date.now },
})

export default mongoose.model('Hotel', hotelSchema)
