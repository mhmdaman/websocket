export type User = {
    id: string
    name: string
    email: string
    role: string
    createdAt: string
    updatedAt: string
  }
  
  export type Notification = {
    id: string
    messageId: string
    type: string
    title: string
    body: string
    payload: string
    createdAt: string
    readAt: string | null
    userId: string | null
  }
  
  export type IdempotencyLog = {
    id: string
    messageId: string
    operation: string
    payload: string
    status: string
    processedAt: string
    expiresAt: string
  }
  
  export type WebSocketMessage = {
    messageId: string
    operation: string
    type: 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR'
    title: string
    body: string
    payload: Record<string, unknown>
    timestamp: string
    serverId: string
  }
  
  export type CreateUserInput = {
    name: string
    email: string
    role: string
  }
  
  export type UpdateUserInput = {
    name?: string
    email?: string
    role?: string
  }