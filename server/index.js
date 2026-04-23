import dotenv from 'dotenv'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: path.resolve(__dirname, '../.env') })
dotenv.config()

import express from 'express'
import http from 'http'
import cors from 'cors'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import { Server } from 'socket.io'
import connectDb from './config/db.js'
import authRoutes from './routes/auth.js'
import alertRoutes from './routes/alerts.js'
import hotelRoutes from './routes/hotels.js'
import userRoutes from './routes/users.js'
import attachSocketHandlers from './socket/handlers.js'

await connectDb()

const app = express()
app.use((req, res, next) => {
  console.log(`[REQ] ${req.method} ${req.originalUrl} origin=${req.headers.origin}`)
  next()
})
const server = http.createServer(app)
const origins = [process.env.VITE_CLIENT_URL, 'http://localhost:5173', 'http://127.0.0.1:5173', 'http://localhost:5174'].filter(Boolean)
const io = new Server(server, { cors: { origin: true, credentials: true } })

app.set('io', io)
app.use(helmet({ crossOriginResourcePolicy: false }))
app.use(cors({ origin: true, credentials: true }))
app.use(rateLimit({ windowMs: 60_000, limit: 300 }))
app.use(express.json({ limit: '1mb' }))
app.use((req, res, next) => {
  console.log(`[REQ] ${req.method} ${req.originalUrl} origin=${req.headers.origin}`)
  next()
})

app.get('/health', (req, res) => res.json({ ok: true }))
app.use('/api/auth', authRoutes)
app.use('/api/alerts', alertRoutes)
app.use('/api/hotels', hotelRoutes)
app.use('/api/users', userRoutes)

attachSocketHandlers(io)

const port = process.env.PORT || 5000
server.listen(port, () => console.log(`CrisisLink API running on ${port}`))
