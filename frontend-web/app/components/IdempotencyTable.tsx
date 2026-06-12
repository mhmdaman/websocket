import { useEffect, useState } from 'react'
import type { IdempotencyLog } from '~/types'

const API = 'http://localhost:4000'

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function getStatusColor(status: string): string {
  switch (status) {
    case 'PROCESSED':         return 'text-green-400'
    case 'DUPLICATE_DROPPED': return 'text-yellow-400'
    case 'EXPIRED':           return 'text-red-400'
    default:                  return 'text-zinc-400'
  }
}

function truncateId(id: string): string {
  return id.length > 16 ? `${id.slice(0, 16)}...` : id
}

export default function IdempotencyTable() {
  const [logs, setLogs] = useState<IdempotencyLog[]>([])

  function fetchLogs() {
    fetch(`${API}/api/idempotency-log`)
      .then((r) => r.json())
      .then((data: { logs: IdempotencyLog[] }) => {
        setLogs(data.logs)
      })
      .catch(console.error)
  }

  // Fetch on mount
  useEffect(() => {
    fetchLogs()
  }, [])

  // Auto refresh every 5 seconds
  useEffect(() => {
    const interval = setInterval(fetchLogs, 5000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div>
      {/* Label */}
      <p className="font-mono text-xs tracking-widest text-zinc-500 uppercase mb-3">
        Idempotency Log
      </p>

      {/* Table */}
      <div className="border border-zinc-800 overflow-x-auto">
        {logs.length === 0 ? (
          <div className="py-8">
            <p className="font-mono text-xs text-zinc-600 text-center">
              NO LOGS FOUND
            </p>
          </div>
        ) : (
          <table className="w-full">

            {/* Header */}
            <thead>
              <tr className="bg-zinc-900 border-b border-zinc-800">
                <th className="px-4 py-3 text-left font-mono text-xs uppercase tracking-widest text-zinc-500">
                  Message ID
                </th>
                <th className="px-4 py-3 text-left font-mono text-xs uppercase tracking-widest text-zinc-500">
                  Operation
                </th>
                <th className="px-4 py-3 text-left font-mono text-xs uppercase tracking-widest text-zinc-500">
                  Status
                </th>
                <th className="px-4 py-3 text-left font-mono text-xs uppercase tracking-widest text-zinc-500">
                  Processed At
                </th>
                <th className="px-4 py-3 text-left font-mono text-xs uppercase tracking-widest text-zinc-500">
                  Expires At
                </th>
              </tr>
            </thead>

            {/* Rows */}
            <tbody>
              {logs.map((log) => (
                <tr
                  key={log.id}
                  className="border-b border-zinc-800/50 hover:bg-zinc-900 transition-colors"
                >
                  <td className="px-4 py-3 font-mono text-xs text-zinc-500">
                    {truncateId(log.messageId)}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-zinc-300 uppercase">
                    {log.operation}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`font-mono text-xs uppercase ${getStatusColor(log.status)}`}>
                      {log.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-zinc-500">
                    {formatDate(log.processedAt)}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-zinc-500">
                    {formatDate(log.expiresAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}