import { useEffect, useState, useCallback } from 'react'
import { useWebSocket } from './useWebSocket'
import type { Notification, WebSocketMessage } from '~/types'

const API = 'http://localhost:4000'

export function useNotifications() {
  const { connected, send, subscribe } = useWebSocket()
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [unreadCount, setUnreadCount] = useState(0)

  // Fetch existing notifications on mount
  useEffect(() => {
    fetch(`${API}/api/notifications`)
      .then((r) => r.json())
      .then((data: { notifications: Notification[] }) => {
        setNotifications(data.notifications)
        setUnreadCount(
          data.notifications.filter((n) => n.readAt === null).length
        )
      })
      .catch(console.error)
  }, [])

  // Listen for new WebSocket messages
  useEffect(() => {
    const unsubscribe = subscribe((message: WebSocketMessage) => {
      // Only handle notification-type operations
      if (
        !['USER_CREATED', 'USER_UPDATED',
          'USER_DELETED', 'NOTIFICATION'].includes(message.operation)
      ) return

      const newNotification: Notification = {
        id: message.messageId,
        messageId: message.messageId,
        type: message.type,
        title: message.title,
        body: message.body,
        payload: JSON.stringify(message.payload),
        createdAt: message.timestamp,
        readAt: null,
        userId: null,
      }

      // Add to top of list
      setNotifications((prev) => [newNotification, ...prev])
      setUnreadCount((prev) => prev + 1)
    })

    return unsubscribe
  }, [subscribe])

  // Mark one notification as read
  const markAsRead = useCallback((id: string) => {
    fetch(`${API}/api/notifications/${id}`, {
      method: 'PUT',
    }).catch(console.error)

    setNotifications((prev) =>
      prev.map((n) =>
        n.id === id
          ? { ...n, readAt: new Date().toISOString() }
          : n
      )
    )
    setUnreadCount((prev) => Math.max(0, prev - 1))
  }, [])

  // Clear all notifications
  const clearAll = useCallback(() => {
    notifications.forEach((n) => {
      fetch(`${API}/api/notifications/${n.id}`, {
        method: 'DELETE',
      }).catch(console.error)
    })

    setNotifications([])
    setUnreadCount(0)
  }, [notifications])

  return {
    connected,
    send,
    subscribe,
    notifications,
    unreadCount,
    markAsRead,
    clearAll,
  }
}