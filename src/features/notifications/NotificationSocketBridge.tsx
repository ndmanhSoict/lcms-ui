import { useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { connectSocket, disconnectSocket, getSocket } from '@/lib/socket'
import { useAuthStore } from '@/stores/authStore'

type NotificationEvent = {
  id?: string
  _id?: string
  type?: string
  unread_count?: number
}

export function NotificationSocketBridge() {
  const queryClient = useQueryClient()
  const userId = useAuthStore((state) => state.user?.id)
  const accessToken = useAuthStore((state) => state.accessToken)

  useEffect(() => {
    if (!userId || !accessToken) {
      disconnectSocket()
      return undefined
    }

    const socket = getSocket()
    const invalidateNotifications = () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] })
    }

    const handleNotificationEvent = (payload: NotificationEvent) => {
      invalidateNotifications()
      if (payload.type === 'class_session_material') {
        queryClient.invalidateQueries({ queryKey: ['students', userId, 'schedule'] })
      }
      if (payload.type === 'invoice_due' || payload.type === 'system') {
        queryClient.invalidateQueries({ queryKey: ['students', userId, 'invoices'] })
      }
    }

    const handleMessageEvent = () => {
      queryClient.invalidateQueries({ queryKey: ['messages'] })
    }

    const handleConnectError = () => {
      socket.disconnect()
    }

    socket.on('notification:new', handleNotificationEvent)
    socket.on('notification:read', handleNotificationEvent)
    socket.on('notification:read_all', handleNotificationEvent)
    socket.on('notification:unread_count', handleNotificationEvent)
    socket.on('message:new', handleMessageEvent)
    socket.on('message:read', handleMessageEvent)
    socket.on('message:unread_count', handleMessageEvent)
    socket.on('connect_error', handleConnectError)

    connectSocket()

    return () => {
      socket.off('notification:new', handleNotificationEvent)
      socket.off('notification:read', handleNotificationEvent)
      socket.off('notification:read_all', handleNotificationEvent)
      socket.off('notification:unread_count', handleNotificationEvent)
      socket.off('message:new', handleMessageEvent)
      socket.off('message:read', handleMessageEvent)
      socket.off('message:unread_count', handleMessageEvent)
      socket.off('connect_error', handleConnectError)
      disconnectSocket()
    }
  }, [accessToken, queryClient, userId])

  return null
}
