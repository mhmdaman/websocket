import type { Notification } from '~/types'

type NotificationItemProps = {
  notification: Notification
  onMarkAsRead: (id: string) => void
}

function getRelativeTime(dateString: string): string {
  const now = new Date()
  const date = new Date(dateString)
  const diffMs = now.getTime() - date.getTime()
  const diffSecs = Math.floor(diffMs / 1000)
  const diffMins = Math.floor(diffSecs / 60)
  const diffHours = Math.floor(diffMins / 60)
  const diffDays = Math.floor(diffHours / 24)

  if (diffSecs < 60) return 'just now'
  if (diffMins < 60) return `${diffMins} minute${diffMins === 1 ? '' : 's'} ago`
  if (diffHours < 24) return `${diffHours} hour${diffHours === 1 ? '' : 's'} ago`
  return `${diffDays} day${diffDays === 1 ? '' : 's'} ago`
}

function getTypeColor(type: string): string {
  switch (type) {
    case 'SUCCESS': return 'text-green-400'
    case 'WARNING': return 'text-yellow-400'
    case 'ERROR':   return 'text-red-400'
    case 'INFO':    return 'text-blue-400'
    default:        return 'text-zinc-400'
  }
}

export default function NotificationItem({
  notification,
  onMarkAsRead,
}: NotificationItemProps) {
  const isUnread = notification.readAt === null

  return (
    <div
      onClick={() => onMarkAsRead(notification.id)}
      className={`
        px-4 py-3 border-b border-zinc-800 cursor-pointer
        hover:bg-zinc-800/50 transition-colors
        ${isUnread
          ? 'border-l-2 border-l-white bg-zinc-800/30'
          : 'border-l-2 border-l-transparent'
        }
      `}
    >
      {/* Type badge */}
      <div className={`font-mono text-xs uppercase mb-1 ${getTypeColor(notification.type)}`}>
        {notification.type}
      </div>

      {/* Title */}
      <div className="font-mono text-sm text-zinc-100">
        {notification.title}
      </div>

      {/* Body */}
      <div className="font-mono text-xs text-zinc-500 mt-1">
        {notification.body}
      </div>

      {/* Timestamp */}
      <div className="font-mono text-xs text-zinc-700 mt-1">
        {getRelativeTime(notification.createdAt)}
      </div>
    </div>
  )
}