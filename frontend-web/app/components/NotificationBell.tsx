type NotificationBellProps = {
    unreadCount: number
    onClick: () => void
  }
  
  export default function NotificationBell({
    unreadCount,
    onClick,
  }: NotificationBellProps) {
    return (
      <button
        onClick={onClick}
        className="relative text-zinc-400 hover:text-zinc-100 transition-colors"
      >
        {/* Bell SVG icon */}
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
        </svg>
  
        {/* Unread badge */}
        {unreadCount > 0 && (
          <span className="absolute -top-2 -right-2 bg-red-500 text-white font-mono text-xs min-w-4 h-4 flex items-center justify-center animate-bounce px-1">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>
    )
  }