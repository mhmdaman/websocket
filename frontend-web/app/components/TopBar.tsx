import NotificationBell from './NotificationBell'

type TopBarProps = {
  connected: boolean
  unreadCount: number
  onBellClick: () => void
}

export default function TopBar({
  connected,
  unreadCount,
  onBellClick,
}: TopBarProps) {
  return (
    <div className="h-12 bg-zinc-900 border-b border-zinc-800 flex items-center justify-between px-6 shrink-0">
      
      {/* Left - App name */}
      <span className="font-mono text-xs tracking-widest text-zinc-500 uppercase">
        Notification System
      </span>

      {/* Center - WebSocket status */}
      <span
        className={`font-mono text-xs ${
          connected ? 'text-green-400' : 'text-red-400'
        }`}
      >
        {connected ? '● CONNECTED' : '○ DISCONNECTED'}
      </span>

      {/* Right - Notification bell */}
      <NotificationBell
        unreadCount={unreadCount}
        onClick={onBellClick}
      />
    </div>
  )
}