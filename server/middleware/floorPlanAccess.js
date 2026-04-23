import Alert from '../models/Alert.js'

export default async function floorPlanAccess(req, res, next) {
  const { role, _id } = req.user
  if (role === 'guest') return res.status(403).json({ error: 'Access denied' })
  if (role === 'hotel_staff') return next()
  if (role === 'responder') {
    const active = await Alert.findOne({
      hotelId: req.params.id,
      status: { $in: ['accepted', 'onScene'] },
      responderId: _id,
    })
    if (!active) return res.status(403).json({ error: 'No active accepted alert' })
    return next()
  }
  return res.status(403).json({ error: 'Unknown role' })
}
