import mongoose from 'mongoose'

const eventSchema = new mongoose.Schema({
  time: { type: Date, default: Date.now },
  actor: String,
  action: String,
}, { _id: false })

const alertSchema = new mongoose.Schema({
  type: { type: String, enum: ['fire', 'medical', 'security', 'general'], default: 'general' },
  severity: { type: String, enum: ['critical', 'high', 'low'], default: 'critical' },
  floor: Number,
  room: String,
  description: String,
  raisedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  hotelId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hotel' },
  responderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  status: {
    type: String,
    enum: ['open', 'accepted', 'onScene', 'awaitingSafetyConfirmation', 'resolved'],
    default: 'open',
  },
  raisedAt: { type: Date, default: Date.now },
  resolvedAt: Date,
  safetyConfirmed: { type: Boolean, default: false },
  guestAction: String,
  summary: String,
  translations: {
    hi: String,
    ta: String,
    zh: String,
    fr: String,
  },
  events: [eventSchema],
  incidentReport: String,
  smsSent: { type: Boolean, default: false },
  smsCount: { type: Number, default: 0 },
})

alertSchema.index({ hotelId: 1 })
alertSchema.index({ status: 1 })
alertSchema.index({ raisedAt: 1 })

export default mongoose.model('Alert', alertSchema)
