"use client"

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from "react"
import { getSocket, connectSocket } from "@/lib/socket-client"
import type { Socket } from "socket.io-client"

interface SocketContextType {
  socket: Socket | null
  isConnected: boolean
  joinRoom: (room: string) => void
  leaveRoom: (room: string) => void
  subscribeOrder: (orderId: string) => void
  unsubscribeOrder: (orderId: string) => void
  sendChat: (room: string, message: string) => void
  sendTyping: (room: string, isTyping: boolean) => void
}

const SocketContext = createContext<SocketContextType>({
  socket: null,
  isConnected: false,
  /* eslint-disable @typescript-eslint/no-empty-function */
  joinRoom: () => {},
  leaveRoom: () => {},
  subscribeOrder: () => {},
  unsubscribeOrder: () => {},
  sendChat: () => {},
  sendTyping: () => {},
  /* eslint-enable @typescript-eslint/no-empty-function */
})

export function SocketProvider({
  children,
  token,
}: {
  children: ReactNode
  token?: string
}) {
  const [isConnected, setIsConnected] = useState(false)
  const socket = getSocket()

  useEffect(() => {
    if (!socket) return

    const onConnect = () => setIsConnected(true)
    const onDisconnect = () => setIsConnected(false)

    socket.on("connect", onConnect)
    socket.on("disconnect", onDisconnect)

    connectSocket(token)

    return () => {
      socket.off("connect", onConnect)
      socket.off("disconnect", onDisconnect)
    }
  }, [socket, token])

  const joinRoom = useCallback(
    (room: string) => socket?.emit("join", room),
    [socket],
  )
  const leaveRoom = useCallback(
    (room: string) => socket?.emit("leave", room),
    [socket],
  )
  const subscribeOrder = useCallback(
    (orderId: string) => socket?.emit("order:subscribe", orderId),
    [socket],
  )
  const unsubscribeOrder = useCallback(
    (orderId: string) => socket?.emit("order:unsubscribe", orderId),
    [socket],
  )
  const sendChat = useCallback(
    (room: string, message: string) => socket?.emit("chat:message", { room, message }),
    [socket],
  )
  const sendTyping = useCallback(
    (room: string, isTyping: boolean) => socket?.emit("chat:typing", { room, isTyping }),
    [socket],
  )

  return (
    <SocketContext.Provider
      value={{
        socket,
        isConnected,
        joinRoom,
        leaveRoom,
        subscribeOrder,
        unsubscribeOrder,
        sendChat,
        sendTyping,
      }}
    >
      {children}
    </SocketContext.Provider>
  )
}

export const useSocket = () => useContext(SocketContext)
