import { io, Socket } from 'socket.io-client'

const SOCKET_URL = ((import.meta.env.VITE_API_URL as string | undefined) ?? '').replace('/api/v1', '')

let socket: Socket | null = null

export function getSocket(): Socket {
  if (!socket) {
    socket = io(SOCKET_URL, {
      autoConnect: false,
      auth: (cb) => cb({ token: localStorage.getItem('accessToken') }),
    })
  }
  return socket
}

export function connectSocket() {
  const instance = getSocket()
  instance.auth = { token: localStorage.getItem('accessToken') }
  instance.connect()
}

export function disconnectSocket() {
  socket?.disconnect()
  socket = null
}
