import type { User } from '~/types'

type UserTableProps = {
  users: User[]
  onEdit: (user: User) => void
  onDelete: (id: string) => void
}

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export default function UserTable({
  users,
  onEdit,
  onDelete,
}: UserTableProps) {
  if (users.length === 0) {
    return (
      <div className="border border-zinc-800 py-8">
        <p className="font-mono text-xs text-zinc-600 text-center">
          NO USERS FOUND
        </p>
      </div>
    )
  }

  return (
    <div className="border border-zinc-800 overflow-x-auto">
      <table className="w-full">

        {/* Header */}
        <thead>
          <tr className="bg-zinc-900 border-b border-zinc-800">
            <th className="px-4 py-3 text-left font-mono text-xs uppercase tracking-widest text-zinc-500">
              Name
            </th>
            <th className="px-4 py-3 text-left font-mono text-xs uppercase tracking-widest text-zinc-500">
              Email
            </th>
            <th className="px-4 py-3 text-left font-mono text-xs uppercase tracking-widest text-zinc-500">
              Role
            </th>
            <th className="px-4 py-3 text-left font-mono text-xs uppercase tracking-widest text-zinc-500">
              Created
            </th>
            <th className="px-4 py-3 text-left font-mono text-xs uppercase tracking-widest text-zinc-500">
              Actions
            </th>
          </tr>
        </thead>

        {/* Rows */}
        <tbody>
          {users.map((user) => (
            <tr
              key={user.id}
              className="border-b border-zinc-800/50 hover:bg-zinc-900 transition-colors"
            >
              <td className="px-4 py-3 font-mono text-sm text-zinc-300">
                {user.name}
              </td>
              <td className="px-4 py-3 font-mono text-sm text-zinc-300">
                {user.email}
              </td>
              <td className="px-4 py-3">
                <span
                  className={`font-mono text-xs uppercase ${
                    user.role === 'ADMIN'
                      ? 'text-yellow-400'
                      : 'text-zinc-400'
                  }`}
                >
                  {user.role}
                </span>
              </td>
              <td className="px-4 py-3 font-mono text-sm text-zinc-300">
                {formatDate(user.createdAt)}
              </td>
              <td className="px-4 py-3">
                <button
                  onClick={() => onEdit(user)}
                  className="font-mono text-xs text-zinc-400 hover:text-white mr-4 transition-colors"
                >
                  EDIT
                </button>
                <button
                  onClick={() => onDelete(user.id)}
                  className="font-mono text-xs text-red-400 hover:text-red-300 transition-colors"
                >
                  DELETE
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}