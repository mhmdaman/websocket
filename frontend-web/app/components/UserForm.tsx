import { useState, useEffect } from 'react'
import type { User, CreateUserInput } from '~/types'

type UserFormProps = {
  user?: User
  onSubmit: (data: CreateUserInput) => void
  onCancel: () => void
}

export default function UserForm({
  user,
  onSubmit,
  onCancel,
}: UserFormProps) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState('USER')

  // Pre-fill form when editing
  useEffect(() => {
    if (user) {
      setName(user.name)
      setEmail(user.email)
      setRole(user.role)
    } else {
      setName('')
      setEmail('')
      setRole('USER')
    }
  }, [user])

  function handleSubmit() {
    if (!name.trim() || !email.trim()) return
    onSubmit({ name: name.trim(), email: email.trim(), role })
  }

  const inputClass = `
    w-full bg-zinc-950 border border-zinc-800
    text-zinc-100 font-mono text-sm px-3 py-2
    outline-none focus:border-zinc-600
    transition-colors
  `

  const labelClass = `
    font-mono text-xs text-zinc-500
    uppercase tracking-widest mb-1 block
  `

  return (
    // Overlay
    <div className="fixed inset-0 bg-zinc-950/80 flex items-center justify-center z-50">
      
      {/* Form panel */}
      <div className="bg-zinc-900 border border-zinc-800 w-96 p-6">
        
        {/* Title */}
        <h2 className="font-mono text-xs tracking-widest text-zinc-500 uppercase mb-6">
          {user ? 'Edit User' : 'Add User'}
        </h2>

        {/* Name field */}
        <div className="mb-4">
          <label className={labelClass}>Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={inputClass}
            placeholder="Enter name"
          />
        </div>

        {/* Email field */}
        <div className="mb-4">
          <label className={labelClass}>Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
            placeholder="Enter email"
          />
        </div>

        {/* Role field */}
        <div className="mb-6">
          <label className={labelClass}>Role</label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className={inputClass}
          >
            <option value="USER">USER</option>
            <option value="ADMIN">ADMIN</option>
          </select>
        </div>

        {/* Buttons */}
        <div className="flex gap-3">
          <button
            onClick={handleSubmit}
            className="bg-white text-zinc-950 font-mono text-xs px-4 py-2 hover:bg-zinc-200 transition-colors"
          >
            SAVE
          </button>
          <button
            onClick={onCancel}
            className="border border-zinc-700 text-zinc-400 font-mono text-xs px-4 py-2 hover:bg-zinc-800 transition-colors"
          >
            CANCEL
          </button>
        </div>
      </div>
    </div>
  )
}