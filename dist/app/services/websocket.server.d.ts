import { WebSocketServer } from "ws";
export interface WebSocketMessage {
    messageId: string;
    operation: "CONNECT" | "DISCONNECT" | "PING" | "PONG" | "ACK" | "USER_CREATED" | "USER_UPDATED" | "USER_DELETED" | "NOTIFICATION" | "DUPLICATE_DROPPED";
    type: "INFO" | "SUCCESS" | "WARNING" | "ERROR";
    title: string;
    body: string;
    payload: Record<string, unknown>;
    timestamp: string;
    serverId: string;
}
export declare function getWebSocketServer(): WebSocketServer;
/**
 * Broadcast a message to ALL connected clients.
 * Skips clients whose readyState is not OPEN.
 */
export declare function broadcast(message: WebSocketMessage): void;
/**
 * Send a message to ONE specific client by clientId.
 */
export declare function broadcastToClient(clientId: string, message: WebSocketMessage): void;
/**
 * Return the number of currently connected clients.
 */
export declare function getConnectedCount(): number;
//# sourceMappingURL=websocket.server.d.ts.map