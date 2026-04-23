import { Navigate, RouterProvider, createBrowserRouter } from 'react-router-dom'
import GuestCheckin from './portals/guest/GuestCheckin'
import GuestEnableAlerts from './portals/guest/GuestEnableAlerts'
import GuestHome from './portals/guest/GuestHome'
import GuestTrack from './portals/guest/GuestTrack'
import HotelRegister from './portals/hotel/HotelRegister'
import HotelLogin from './portals/hotel/HotelLogin'
import HotelDashboard from './portals/hotel/HotelDashboard'
import HotelFloorPlan from './portals/hotel/HotelFloorPlan'
import HotelSettings from './portals/hotel/HotelSettings'
import ResponderLogin from './portals/responder/ResponderLogin'
import ResponderRegister from './portals/responder/ResponderRegister'
import ResponderHome from './portals/responder/ResponderHome'
import ResponderIncomingAlert from './portals/responder/ResponderIncomingAlert'
import ResponderActive from './portals/responder/ResponderActive'
import ResponderReopen from './portals/responder/ResponderReopen'
import RouteError from './components/RouteError'

function roleLogin(role) {
  if (role === 'hotel_staff') return '/hotel/login'
  if (role === 'responder') return '/responder/login'
  return '/guest/checkin'
}

function Protected({ role, children }) {
  const token = localStorage.getItem('cl_token')
  const user = JSON.parse(localStorage.getItem('cl_user') || 'null')
  if (!token || !user || user.role !== role) return <Navigate to={roleLogin(role)} replace />
  return children
}

const router = createBrowserRouter([
  { path: '/', element: <Navigate to="/guest/checkin" replace />, errorElement: <RouteError /> },
  { path: '/guest/checkin', element: <GuestCheckin />, errorElement: <RouteError /> },
  { path: '/guest/enable-alerts', element: <Protected role="guest"><GuestEnableAlerts /></Protected>, errorElement: <RouteError /> },
  { path: '/guest/home', element: <Protected role="guest"><GuestHome /></Protected>, errorElement: <RouteError /> },
  { path: '/guest/track', element: <Protected role="guest"><GuestTrack /></Protected>, errorElement: <RouteError /> },
  { path: '/hotel/register', element: <HotelRegister />, errorElement: <RouteError /> },
  { path: '/hotel/login', element: <HotelLogin />, errorElement: <RouteError /> },
  { path: '/hotel/dashboard', element: <Protected role="hotel_staff"><HotelDashboard /></Protected>, errorElement: <RouteError /> },
  { path: '/hotel/floormap', element: <Protected role="hotel_staff"><HotelFloorPlan /></Protected>, errorElement: <RouteError /> },
  { path: '/hotel/settings', element: <Protected role="hotel_staff"><HotelSettings /></Protected>, errorElement: <RouteError /> },
  { path: '/responder/login', element: <ResponderLogin />, errorElement: <RouteError /> },
  { path: '/responder/register', element: <ResponderRegister />, errorElement: <RouteError /> },
  { path: '/responder/home', element: <Protected role="responder"><ResponderHome /></Protected>, errorElement: <RouteError /> },
  { path: '/responder/incoming', element: <Protected role="responder"><ResponderIncomingAlert /></Protected>, errorElement: <RouteError /> },
  { path: '/responder/active', element: <Protected role="responder"><ResponderActive /></Protected>, errorElement: <RouteError /> },
  { path: '/responder/reopen', element: <Protected role="responder"><ResponderReopen /></Protected>, errorElement: <RouteError /> },
])

export default function App() {
  return <RouterProvider router={router} />
}
