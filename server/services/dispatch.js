function haversineKm(a, b) {
  const R = 6371
  const dLat = (b.lat - a.lat) * Math.PI / 180
  const dLng = (b.lng - a.lng) * Math.PI / 180
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * Math.PI / 180) * Math.cos(b.lat * Math.PI / 180) * Math.sin(dLng / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x))
}

export function scoreResponder(responder, alert, hotel) {
  const distKm = haversineKm(responder, hotel)
  const distScore = (1 / (distKm + 0.1)) * 40
  const typeScore = responder.responderType === alert.type ? 30 : 10
  const availScore = 20
  const reliabilityScore = (responder.reliabilityScore || 0.8) * 10
  return Math.round(distScore + typeScore + availScore + reliabilityScore)
}
