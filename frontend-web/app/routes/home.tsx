import { useState, useEffect, useCallback } from 'react'
import TopBar from '~/components/TopBar'
import NotificationPanel from '~/components/NotificationPanel'
import UserTable from '~/components/UserTable'
import UserForm from '~/components/UserForm'
import IdempotencyTable from '~/components/IdempotencyTable'
import { useNotifications } from '~/hooks/useNotifications'
import type { User, CreateUserInput } from '~/types'

const API = 'http://localhost:4000'

export default function Home() {
  const [users, setUsers] = useState<User[]>([])
  const [showPanel, setShowPanel] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [editingUser, setEditingUser] = useState<User | null>(null)

  const {
    connected,
    notifications,
    unreadCount,
    markAsRead,
    clearAll,
    subscribe,
  } = useNotifications()

  // Fetch users on mount
  useEffect(() => {
    fetchUsers()
  }, [])

  // Listen for real-time user updates via WebSocket
  useEffect(() => {
    const unsubscribe = subscribe((message) => {
      if (message.operation === 'USER_CREATED') {
        fetchUsers()
      }
      if (message.operation === 'USER_UPDATED') {
        fetchUsers()
      }
      if (message.operation === 'USER_DELETED') {
        const userId = message.payload.userId as string
        setUsers((prev) => prev.filter((u) => u.id !== userId))
      }
    })
    return unsubscribe
  }, [subscribe])

  function fetchUsers() {
    fetch(`${API}/api/users`)
      .then((r) => r.json())
      .then((data: { users: User[] }) => setUsers(data.users))
      .catch(console.error)
  }

  // Create or update user
  const handleSubmitUser = useCallback(
    async (data: CreateUserInput) => {
      if (editingUser) {
        // Update
        await fetch(`${API}/api/users/${editingUser.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        })
      } else {
        // Create
        await fetch(`${API}/api/users`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        })
      }
      setShowForm(false)
      setEditingUser(null)
      fetchUsers()
    },
    [editingUser]
  )

  // Delete user
  const handleDeleteUser = useCallback(async (id: string) => {
    await fetch(`${API}/api/users/${id}`, {
      method: 'DELETE',
    })
    setUsers((prev) => prev.filter((u) => u.id !== id))
  }, [])

  // Open edit form
  const handleEditUser = useCallback((user: User) => {
    setEditingUser(user)
    setShowForm(true)
  }, [])

  // Open add form
  const handleAddUser = useCallback(() => {
    setEditingUser(null)
    setShowForm(true)
  }, [])

  return (
    <div className="flex flex-col h-screen bg-zinc-950 overflow-hidden">

      {/* Top bar */}
      <TopBar
        connected={connected}
        unreadCount={unreadCount}
        onBellClick={() => setShowPanel((prev) => !prev)}
      />

      {/* Main content */}
      <div className="flex flex-row flex-1 overflow-hidden">
        <main className="flex-1 overflow-auto p-6">

          {/* Users section */}
          <div className="mb-10">
            <div className="flex items-center justify-between mb-4">
              <span className="font-mono text-xs tracking-widest text-zinc-500 uppercase">
                Users
              </span>
              <button
                onClick={handleAddUser}
                className="border border-zinc-700 text-zinc-300 font-mono text-xs px-3 py-1.5 hover:bg-zinc-800 transition-colors"
              >
                ADD USER
              </button>
            </div>
            <UserTable
              users={users}
              onEdit={handleEditUser}
              onDelete={handleDeleteUser}
            />
          </div>

          {/* Idempotency section */}
          <div>
            <IdempotencyTable />
          </div>

        </main>

        {/* Notification panel */}
        <NotificationPanel
          open={showPanel}
          notifications={notifications}
          onMarkAsRead={markAsRead}
          onClearAll={clearAll}
          onClose={() => setShowPanel(false)}
        />
      </div>

      {/* User form modal */}
      {showForm && (
        <UserForm
          user={editingUser ?? undefined}
          onSubmit={handleSubmitUser}
          onCancel={() => {
            setShowForm(false)
            setEditingUser(null)
          }}
        />
      )}
    </div>
  )
}