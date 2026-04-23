import { MapContainer, Marker, Polyline, TileLayer } from 'react-leaflet'
import L from 'leaflet'
import { Building2 } from 'lucide-react'
import { renderToStaticMarkup } from 'react-dom/server'

const hotelIcon = L.divIcon({
  html: renderToStaticMarkup(<div className="marker-hotel h-9 w-9 rounded-full border-4 border-critical bg-white text-critical"><Building2 size={18} /></div>),
  className: '',
  iconSize: [36, 36],
  iconAnchor: [18, 18],
})
const responderIcon = L.divIcon({ html: '<div class="marker-responder"></div>', className: '', iconSize: [40, 40], iconAnchor: [20, 20] })
const alertIcon = L.divIcon({ html: '<div class="marker-alert h-8 w-8 rounded-full bg-critical text-white shadow-critical">!</div>', className: '', iconSize: [32, 32], iconAnchor: [16, 16] })

export default function MapView({ center = [13.0827, 80.2707], hotelMarker, responderMarker, alertMarker, theme = 'light', height = '100%' }) {
  const hotel = hotelMarker || center
  const responder = responderMarker || [center[0] + 0.012, center[1] + 0.012]
  const tile = theme === 'dark'
    ? ['https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', '&copy; OpenStreetMap &copy; CARTO']
    : ['https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', '&copy; OpenStreetMap contributors']
  return (
    <div style={{ height }}>
      <MapContainer center={center} zoom={15} zoomControl={false} scrollWheelZoom>
        <TileLayer url={tile[0]} attribution={tile[1]} />
        <Marker position={hotel} icon={hotelIcon} title="Hotel location" />
        <Marker position={responder} icon={responderIcon} title="Responder location" />
        {alertMarker && <Marker position={alertMarker} icon={alertIcon} title="Alert origin" />}
        <Polyline positions={[responder, hotel]} pathOptions={{ color: '#1D4ED8', opacity: 0.45, weight: 3, dashArray: '8 6' }} />
      </MapContainer>
    </div>
  )
}
