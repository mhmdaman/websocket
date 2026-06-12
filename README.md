# Enterprise Real-time Event & Notification Gateway

A generic, application-agnostic, and high-performance real-time event ingestion and notification delivery system. 

It is designed to be plugged into any app (HRMS, ERP, E-commerce, Banking, 3D collaborative viewers, etc.) to securely route notifications and sync states to specific users across their multiple active devices while enforcing **strict idempotency checks** to prevent duplicate deliveries.

---

##  Getting Started

### 1. Installation
Install the gateway dependencies:
```bash
npm install
```

### 2. Database Setup (SQLite & Prisma)
Synchronize your database schema:
```bash
npx prisma db push
```

### 3. Running the Server

#### Development Mode (With Hot Reloading)
```bash
npm run dev
```
* **API Server:** runs on `http://localhost:4000`
* **WebSocket Gateway:** runs on `ws://localhost:3001`

#### Production Mode
Build and run the compiled production bundle:
```bash
npm run build
npm run start
```

---

## 🔌 Integrating Your Apps

To plug your other applications (e.g., HRMS, ERP, SketchUp) into this gateway, follow these instructions for both your backend and frontend codebases.

### 1. In Your Other App's Backend (Event Ingestion)

Your application's backend (the **Event Producer**) publishes events to the gateway by sending HTTP POST requests.

#### A. Sync Users (Optional but Recommended)
Call this when a user registers or is onboarded in your primary application so the gateway database knows they exist:

* **Endpoint:** `POST http://localhost:4000/api/users`
* **Payload:**
  ```json
  {
    "id": "usr_alice_123",
    "name": "Alice Smith",
    "email": "alice@company.com"
  }
  ```

#### B. Send Targeted Notifications
Call this to trigger a notification to a specific user. The gateway checks the `messageId` for duplicate protection:

* **Endpoint:** `POST http://localhost:4000/api/notifications`
* **Payload:**
  ```json
  {
    "messageId": "unique_transaction_or_event_id", // Used for idempotency check
    "operation": "LEAVE_APPROVED",                // Routing topic identifier
    "type": "SUCCESS",                            // INFO | SUCCESS | WARNING | ERROR
    "title": "Leave Approved",
    "body": "Your annual leave request has been approved.",
    "userId": "usr_alice_123",                     // Intended recipient's user ID
    "payload": {                                  // Custom event JSON metadata
      "leaveId": "leave_9921"
    }
  }
  ```

---

### 2. In Your Other App's Frontend (Event Consumption)

Your client app (the **Consumer** running in the user's browser, desktop, or mobile app) opens a WebSocket connection to the gateway to receive events.

#### A. WebSocket Connection Lifecycle
Write this JavaScript inside your frontend application:

```javascript
const WS_URL = "ws://localhost:3001";

function initializeRealTimeNotifications(userId, deviceType = "web") {
  // 1. Generate a temporary session device ID
  const deviceId = `device_${deviceType}_${Math.random().toString(36).substr(2, 9)}`;

  // 2. Open connection
  const socket = new WebSocket(WS_URL);

  socket.onopen = () => {
    console.log("WebSocket connected. Sending IDENTIFY handshake...");

    // 3. Immediately send the IDENTIFY frame to register this connection
    socket.send(JSON.stringify({
      operation: "IDENTIFY",
      userId: userId,
      deviceId: deviceId
    }));
  };

  socket.onmessage = (event) => {
    const data = JSON.parse(event.data);

    // 4. Handle incoming notification events
    if (data.operation === "NOTIFICATION" || data.operation === "LEAVE_APPROVED") {
      console.log("Notification received:", data);

      // Acknowledge receipt of the notification back to the gateway
      socket.send(JSON.stringify({
        operation: "ACK",
        messageId: data.messageId
      }));

      // Render notification banner, toast, badge, or update UI elements
      showBannerNotification(data.title, data.body);
    }
  };

  socket.onclose = () => {
    console.warn("WebSocket closed. Attempting auto-reconnect in 5 seconds...");
    setTimeout(() => initializeRealTimeNotifications(userId, deviceType), 5000);
  };
}

function showBannerNotification(title, body) {
  // Standard UI alert fallback (replace with your custom Toast/Notification UI component)
  alert(`🔔 ${title}\n${body}`);
}
```

---

## ⚡ Scalability & Production Best Practices

* **JWT Authentication:** Do not send raw `userId`s in the `IDENTIFY` frame in production. Instead, pass a secure JWT token containing the verified `userId` and validate the signature on the server.
* **Horizontal Scaling (Redis Pub/Sub):** If running multiple instances of this gateway behind a load balancer, activate Redis Pub/Sub coordination inside `websocket.server.ts` to broadcast messages across all server nodes.
* **Idempotency Log TTL:** Ensure your idempotency database log is cleaned up regularly (via the auto-cleanup task) to prevent performance degradation over time.

---
