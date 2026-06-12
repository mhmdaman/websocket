import { useEffect, useRef, useState, useCallback } from 'react'
import type { WebSocketMessage } from '~/types'

const WS_URL = 'ws://localhost:3001'
const PING_INTERVAL = 30000
const MAX_BACKOFF = 30000

type Listener = (message: WebSocketMessage) => void

export function useWebSocket() {
  const [connected, setConnected] = useState(false)
  const wsRef = useRef<WebSocket | null>(null)
  const listenersRef = useRef<Set<Listener>>(new Set())
  const seenIds = useRef<Set<string>>(new Set())
  const reconnectTimeout = useRef<ReturnType<typeof setTimeout> | null>(null)
  const pingInterval = useRef<ReturnType<typeof setInterval> | null>(null)
  const backoff = useRef(1000)

  const connect = useCallback(() => {
    try {
      const ws = new WebSocket(WS_URL)
      wsRef.current = ws

      ws.onopen = () => {
        setConnected(true)
        backoff.current = 1000

        // Start ping
        pingInterval.current = setInterval(() => {
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ operation: 'PING' }))
          }
        }, PING_INTERVAL)
      }

      ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data as string) as WebSocketMessage

          // Skip PONG and CONNECT messages
          if (
            message.operation === 'PONG' ||
            message.operation === 'CONNECT'
          ) return

          // Client-side idempotency check
          if (seenIds.current.has(message.messageId)) return
          seenIds.current.add(message.messageId)

          // Notify all listeners
          listenersRef.current.forEach((listener) => listener(message))
        } catch {
          // ignore parse errors
        }
      }

      ws.onclose = () => {
        setConnected(false)

        if (pingInterval.current) {
          clearInterval(pingInterval.current)
        }

        // Reconnect with exponential backoff
        reconnectTimeout.current = setTimeout(() => {
          backoff.current = Math.min(backoff.current * 2, MAX_BACKOFF)
          connect()
        }, backoff.current)
      }

      ws.onerror = () => {
        ws.close()
      }
    } catch {
      // retry on error
      reconnectTimeout.current = setTimeout(() => {
        connect()
      }, backoff.current)
    }
  }, [])

  useEffect(() => {
    connect()

    return () => {
      if (reconnectTimeout.current) clearTimeout(reconnectTimeout.current)
      if (pingInterval.current) clearInterval(pingInterval.current)
      wsRef.current?.close()
    }
  }, [connect])

  const send = useCallback((message: unknown) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(message))
    }
  }, [])

  const subscribe = useCallback((listener: Listener) => {
    listenersRef.current.add(listener)
    return () => {
      listenersRef.current.delete(listener)
    }
  }, [])

  return { connected, send, subscribe }
}