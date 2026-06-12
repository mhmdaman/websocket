import type { Notification } from '~/types'
import NotificationItem from './NotificationItem'

type NotificationPanelProps = {
  open: boolean
  notifications: Notification[]
  onMarkAsRead: (id: string) => void
  onClearAll: () => void
  onClose: () => void
}

export default function NotificationPanel({
  open,
  notifications,
  onMarkAsRead,
  onClearAll,
  onClose,
}: NotificationPanelProps) {
  if (!open) return null

  const unread = notifications.filter((n) => n.readAt === null)

  return (
    <div className="fixed right-0 top-12 h-[calc(100vh-48px)] w-80 bg-zinc-900 border-l border-zinc-800 z-50 flex flex-col">
      
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-800 shrink-0">
        <span className="font-mono text-xs tracking-widest text-zinc-500 uppercase">
          Notifications
        </span>
        <button
          onClick={onClose}
          className="font-mono text-xs text-zinc-500 hover:text-zinc-100"
        >
          ×
        </button>
      </div>

      {/* Action row */}
      <div className="flex items-center gap-4 px-4 py-2 border-b border-zinc-800 shrink-0">
        <button
          onClick={() => unread.forEach((n) => onMarkAsRead(n.id))}
          className="font-mono text-xs text-zinc-500 hover:text-zinc-300"
        >
          MARK ALL READ
        </button>
        <span className="text-zinc-700">|</span>
        <button
          onClick={onClearAll}
          className="font-mono text-xs text-zinc-500 hover:text-zinc-300"
        >
          CLEAR ALL
        </button>
      </div>

      {/* Notification list */}
      <div className="flex-1 overflow-y-auto">
        {notifications.length === 0 ? (
          <div className="flex items-center justify-center h-32">
            <span className="font-mono text-xs text-zinc-700">
              NO NOTIFICATIONS
            </span>
          </div>
        ) : (
          notifications.map((notification) => (
            <NotificationItem
              key={notification.id}
              notification={notification}
              onMarkAsRead={onMarkAsRead}
            />
          ))
        )}
      </div>
    </div>
  )
}