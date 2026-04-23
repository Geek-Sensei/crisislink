import dotenv from 'dotenv'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: path.resolve(__dirname, '../../.env') })
dotenv.config()

import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import Hotel from '../models/Hotel.js'
import User from '../models/User.js'
import Alert from '../models/Alert.js'

if (!process.env.MONGODB_URI) {
  console.error('MONGODB_URI is required to seed')
  process.exit(1)
}

await mongoose.connect(process.env.MONGODB_URI)
await Promise.all([Hotel.deleteMany({}), User.deleteMany({}), Alert.deleteMany({})])

const passwordHash = await bcrypt.hash('demo123', 12)
const hotel = await Hotel.create({
  name: 'Hotel Grand',
  email: 'admin@hotelgrand.com',
  passwordHash,
  hotelCode: 'GRAND1',
  address: { street: 'Anna Salai', city: 'Chennai', postcode: '600001' },
  lat: 13.0827,
  lng: 80.2707,
})

const staff = await User.create([
  { name: 'Duty Manager Anil Kumar', email: 'duty@hotelgrand.com', passwordHash, role: 'hotel_staff', hotelId: hotel._id, verified: true },
  { name: 'Security Head Deepa', email: 'security@hotelgrand.com', passwordHash, role: 'hotel_staff', hotelId: hotel._id, verified: true },
])
hotel.staffIds = staff.map((s) => s._id)
await hotel.save()

const guests = await User.create([
  { name: 'Priya Sharma', phone: '+91 9876543210', role: 'guest', hotelId: hotel._id, room: '604', floor: 6 },
  { name: 'Arjun Mehta', phone: '+91 9876543211', role: 'guest', hotelId: hotel._id, room: '601', floor: 6 },
  { name: 'Riya Patel', phone: '+91 9876543212', role: 'guest', hotelId: hotel._id, room: '608', floor: 6 },
  { name: 'Vikram Nair', phone: '+91 9876543213', role: 'guest', hotelId: hotel._id, room: '612', floor: 6 },
])

const responders = await User.create([
  {
    name: 'Fire Officer Rajan',
    email: 'rajan@chn-fire.gov.in',
    passwordHash,
    role: 'responder',
    responderType: 'fire',
    coverageZones: ['600001', '600002'],
    lat: 13.09,
    lng: 80.28,
    verified: true,
    available: true,
    reliabilityScore: 0.97,
  },
  {
    name: 'Paramedic Kavitha',
    email: 'kavitha@chn-ems.gov.in',
    passwordHash,
    role: 'responder',
    responderType: 'medical',
    coverageZones: ['600001', '600002'],
    lat: 13.075,
    lng: 80.265,
    verified: true,
    available: true,
    reliabilityScore: 0.94,
  },
])

const now = Date.now()
const past = [
  ['fire', 3, '301', 2, 'Fire contained in kitchen area. No injuries. Cause: unattended cooking equipment.'],
  ['medical', 7, '712', 5, 'Guest required medical assistance. Paramedic responded in 7 minutes. Guest transported to hospital.'],
  ['security', 1, '108', 8, 'Suspicious individual reported. Security responded. Individual escorted off premises.'],
]

for (const [type, floor, room, days, report] of past) {
  const raisedAt = new Date(now - days * 24 * 60 * 60 * 1000)
  await Alert.create({
    type,
    severity: type === 'security' ? 'high' : 'critical',
    floor,
    room,
    description: report,
    raisedBy: guests[0]._id,
    hotelId: hotel._id,
    responderId: responders[type === 'medical' ? 1 : 0]._id,
    status: 'resolved',
    raisedAt,
    resolvedAt: new Date(raisedAt.getTime() + 18 * 60 * 1000),
    safetyConfirmed: true,
    guestAction: 'Follow staff guidance and remain reachable by phone.',
    summary: report.split(' ').slice(0, 5).join(' '),
    incidentReport: report,
    events: [
      { time: raisedAt, actor: 'guest', action: 'Alert raised' },
      { time: new Date(raisedAt.getTime() + 2 * 60 * 1000), actor: 'hotel_staff', action: 'Duty manager acknowledged alert' },
      { time: new Date(raisedAt.getTime() + 6 * 60 * 1000), actor: 'responder', action: 'Responder accepted and arrived' },
      { time: new Date(raisedAt.getTime() + 18 * 60 * 1000), actor: 'guest', action: 'Guest confirmed safe' },
    ],
  })
}

console.log('Seed complete: Hotel Grand, staff, guests, responders, and resolved alerts created.')
await mongoose.disconnect()
