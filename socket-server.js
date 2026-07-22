// ─── Iran Ofogh WebSocket Server ────────────────────────────────
// Standalone Socket.io server for real-time features.
// Run: node socket-server.js
// In production, this is deployed as a sidecar container (see docker-compose.yml)

const { createServer } = require("http")
const { Server } = require("socket.io")

const PORT = parseInt(process.env.SOCKET_PORT || "3001", 10)
const CORS_ORIGIN = process.env.CORS_ORIGIN || "*"
const REDIS_URL = process.env.REDIS_URL || ""

const httpServer = createServer()

const io = new Server(httpServer, {
  cors: {
    origin: CORS_ORIGIN.split(",").map((s) => s.trim()),
    methods: ["GET", "POST"],
    credentials: true,
  },
  pingTimeout: 60000,
  pingInterval: 25000,
})

// ─── Redis Adapter (for multi-instance scaling) ────────────────
if (REDIS_URL) {
  try {
    const { createAdapter } = require("@socket.io/redis-adapter")
    const { createClient } = require("redis")
    const pubClient = createClient({ url: REDIS_URL })
    const subClient = pubClient.duplicate()
    Promise.all([pubClient.connect(), subClient.connect()]).then(() => {
      io.adapter(createAdapter(pubClient, subClient))
      console.log("[Socket] Redis adapter connected")
    })
  } catch (err) {
    console.warn("[Socket] Redis adapter not available:", err.message)
  }
}

// ─── Connection Tracking ───────────────────────────────────────
const userSockets = new Map() // userId → Set<socketId>

// ─── Authentication Middleware ─────────────────────────────────
io.use((socket, next) => {
  const token = socket.handshake.auth?.token || socket.handshake.query?.token
  if (!token) {
    // Allow connection without token (limited features)
    socket.data.user = null
    return next()
  }
  try {
    // Simple JWT-like decode — in production, verify with the auth service
    const payload = Buffer.from(token.split(".")[1], "base64").toString()
    socket.data.user = JSON.parse(payload)
    next()
  } catch {
    socket.data.user = null
    next()
  }
})

// ─── Connection Handler ────────────────────────────────────────
io.on("connection", (socket) => {
  const userId = socket.data.user?.sub || socket.data.user?.id
  console.log(`[Socket] Connected: ${socket.id}${userId ? ` (user: ${userId})` : ""}`)

  // Track user sockets
  if (userId) {
    if (!userSockets.has(userId)) userSockets.set(userId, new Set())
    userSockets.get(userId).add(socket.id)
    socket.join(`user:${userId}`)
  }

  // ── Join room ──────────────────────────────────────────────
  socket.on("join", (room) => {
    if (typeof room === "string") {
      socket.join(room)
    }
  })

  socket.on("leave", (room) => {
    if (typeof room === "string") {
      socket.leave(room)
    }
  })

  // ── Order tracking ─────────────────────────────────────────
  socket.on("order:subscribe", (orderId) => {
    if (typeof orderId === "string") {
      socket.join(`order:${orderId}`)
    }
  })

  socket.on("order:unsubscribe", (orderId) => {
    if (typeof orderId === "string") {
      socket.leave(`order:${orderId}`)
    }
  })

  // ── Chat messages ─────────────────────────────────────────
  socket.on("chat:message", async (data) => {
    const { room, message } = data || {}
    if (!room || !message) return

    const msg = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      userId: userId || "guest",
      username: socket.data.user?.name || "کاربر",
      message,
      timestamp: new Date().toISOString(),
    }

    io.to(room).emit("chat:message", msg)
  })

  socket.on("chat:typing", (data) => {
    const { room, isTyping } = data || {}
    if (room) {
      socket.to(room).emit("chat:typing", {
        userId,
        username: socket.data.user?.name || "کاربر",
        isTyping: !!isTyping,
      })
    }
  })

  // ── Admin notifications ───────────────────────────────────
  socket.on("admin:subscribe", () => {
    if (socket.data.user?.role === "admin" || socket.data.user?.role === "super_admin") {
      socket.join("admin")
    }
  })

  // ── Disconnect ────────────────────────────────────────────
  socket.on("disconnect", (reason) => {
    console.log(`[Socket] Disconnected: ${socket.id} (${reason})`)
    if (userId && userSockets.has(userId)) {
      userSockets.get(userId).delete(socket.id)
      if (userSockets.get(userId).size === 0) {
        userSockets.delete(userId)
      }
    }
  })
})

// ─── API for emitting events from other processes ──────────────
// Other services can POST to this endpoint
httpServer.on("request", (req, res) => {
  if (req.method === "POST" && req.url === "/emit") {
    let body = ""
    req.on("data", (chunk) => (body += chunk))
    req.on("end", () => {
      try {
        const { event, data, rooms } = JSON.parse(body)
        const targets = Array.isArray(rooms) ? rooms : [rooms || "admin"]
        targets.forEach((room) => io.to(room).emit(event, data))
        res.writeHead(200, { "Content-Type": "application/json" })
        res.end(JSON.stringify({ ok: true }))
      } catch (err) {
        res.writeHead(400)
        res.end(JSON.stringify({ error: err.message }))
      }
    })
  } else if (req.url === "/health") {
    res.writeHead(200, { "Content-Type": "application/json" })
    res.end(
      JSON.stringify({
        status: "ok",
        connections: io.engine?.clientsCount || 0,
        rooms: io.engine?.roomsCount || 0,
      }),
    )
  } else {
    res.writeHead(404)
    res.end()
  }
})

// ─── Start ─────────────────────────────────────────────────────
httpServer.listen(PORT, () => {
  console.log(`[Socket] Server running on port ${PORT}`)
})
