const activeSimulations = new Map()

export function simulateResponderMovement(responderId, hotel, io) {
  stopResponderMovement(responderId)
  let lat = hotel.lat + 0.018
  let lng = hotel.lng + 0.018
  let steps = 0
  const interval = setInterval(() => {
    lat += (hotel.lat - lat) * 0.15
    lng += (hotel.lng - lng) * 0.15
    steps++
    const eta = Math.max(0, 10 - steps)
    io.to(`hotel-${hotel.hotelCode}`).emit('location:update', {
      responderId, lat, lng, eta: `${eta} min`,
    })
    if (steps >= 10) {
      clearInterval(interval)
      activeSimulations.delete(String(responderId))
      io.to(`hotel-${hotel.hotelCode}`).emit('responder:arrived', { responderId })
    }
  }, 3000)
  activeSimulations.set(String(responderId), interval)
}

export function stopResponderMovement(responderId) {
  const interval = activeSimulations.get(String(responderId))
  if (interval) clearInterval(interval)
  activeSimulations.delete(String(responderId))
}
