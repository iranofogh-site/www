// ─── Socket.io Client ───────────────────────────────────────────
// Lightweight client singleton for connecting to the WebSocket server.
// Import and use in any component with the useSocket hook below.

import { io, type Socket } from "socket.io-client"

let socket: Socket | null = null

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || ""

export function getSocket(): Socket | null {
  if (typeof window === "undefined") return null // SSR safety
  if (!SOCKET_URL) return null

  if (!socket) {
    socket = io(SOCKET_URL, {
      autoConnect: false,
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      timeout: 20000,
    })

    socket.on("connect_error", (err) => {
      console.warn("[Socket] Connection error:", err.message)
    })

    socket.on("reconnect", (attempt) => {
      console.log(`[Socket] Reconnected after ${attempt} attempts`)
    })
  }

  return socket
}

export function connectSocket(token?: string): Socket | null {
  const s = getSocket()
  if (!s || s.connected) return s

  if (token) {
    s.auth = { token }
  }

  s.connect()
  return s
}

export function disconnectSocket(): void {
  if (socket?.connected) {
    socket.disconnect()
  }
}
