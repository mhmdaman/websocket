# Enterprise Real-time Event & Notification Gateway

A generic, application-agnostic, and high-performance real-time event ingestion and notification delivery system. 

It is designed to be plugged into any app (HRMS, ERP, E-commerce, Banking, 3D collaborative viewers, etc.) to securely route notifications and sync states to specific users across their multiple active devices while enforcing **strict idempotency checks** to prevent duplicate deliveries.

---

## 🚀 Getting Started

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

## 🎨 UI Integration: Notification Bell Widget

To build an interactive notification bell with a dynamic red badge in your other apps' frontends, copy and paste this code pattern:

### 1. HTML (Navbar Component)
```html
<div class="notification-container">
  <button id="notification-bell-btn" class="bell-button">
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
    </svg>
    <span id="notification-badge" class="badge hidden">0</span>
  </button>

  <div id="notification-dropdown" class="dropdown hidden">
    <div class="dropdown-header">
      <h4>Notifications</h4>
      <button id="mark-all-read-btn">Clear all</button>
    </div>
    <div id="notification-list" class="dropdown-list">
      <div class="no-notifications">No new notifications</div>
    </div>
  </div>
</div>
```

### 2. CSS (Styling)
```css
.notification-container {
  position: relative;
  display: inline-block;
}
.bell-button {
  background: transparent;
  border: none;
  cursor: pointer;
  padding: 8px;
  position: relative;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.2s ease;
}
.bell-button:hover {
  background: rgba(0, 0, 0, 0.05);
}
.bell-button svg {
  width: 24px;
  height: 24px;
  stroke: #4f46e5;
  transition: transform 0.2s ease;
}
.bell-button:hover svg {
  transform: rotate(15deg);
}
.badge {
  position: absolute;
  top: 2px;
  right: 2px;
  background: linear-gradient(135deg, #f43f5e, #e11d48);
  color: white;
  font-family: sans-serif;
  font-size: 10px;
  font-weight: bold;
  min-width: 18px;
  height: 18px;
  border-radius: 9px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 4px;
  border: 2px solid white;
  box-shadow: 0 0 8px rgba(225, 29, 72, 0.4);
}
.badge.hidden {
  display: none;
}
.dropdown {
  position: absolute;
  right: 0;
  top: 40px;
  width: 320px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1);
  border: 1px solid #e5e7eb;
  overflow: hidden;
  z-index: 1000;
  transition: all 0.2s ease;
}
.dropdown.hidden {
  display: none;
}
.dropdown-header {
  padding: 12px 16px;
  border-bottom: 1px solid #f3f4f6;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #fafafa;
}
.dropdown-header h4 {
  margin: 0;
  font-size: 14px;
  color: #1f2937;
  font-weight: 600;
}
.dropdown-header button {
  background: none;
  border: none;
  color: #6366f1;
  font-size: 11px;
  cursor: pointer;
  font-weight: 500;
}
.dropdown-header button:hover {
  text-decoration: underline;
}
.dropdown-list {
  max-height: 280px;
  overflow-y: auto;
}
.no-notifications {
  padding: 24px;
  text-align: center;
  color: #9ca3af;
  font-size: 12px;
}
.notification-item {
  padding: 12px 16px;
  border-bottom: 1px solid #f3f4f6;
  font-size: 12px;
  transition: background 0.15s ease;
  cursor: pointer;
}
.notification-item:hover {
  background: #f9fafb;
}
.notification-item-title {
  font-weight: bold;
  color: #1f2937;
  margin-bottom: 2px;
}
.notification-item-body {
  color: #4b5563;
}
```

### 3. JavaScript (UI Binder)
```javascript
let unreadCount = 0;
const notificationsList = [];

const badgeEl = document.getElementById("notification-badge");
const bellBtn = document.getElementById("notification-bell-btn");
const dropdownEl = document.getElementById("notification-dropdown");
const listEl = document.getElementById("notification-list");
const clearBtn = document.getElementById("mark-all-read-btn");

bellBtn.addEventListener("click", () => {
  dropdownEl.classList.toggle("hidden");
});

clearBtn.addEventListener("click", () => {
  unreadCount = 0;
  badgeEl.classList.add("hidden");
  badgeEl.innerText = "0";
  dropdownEl.classList.add("hidden");
});

function handleIncomingWebSocketNotification(message) {
  unreadCount++;
  badgeEl.classList.remove("hidden");
  badgeEl.innerText = unreadCount;
  notificationsList.unshift(message);
  renderNotifications();
}

function renderNotifications() {
  if (notificationsList.length === 0) {
    listEl.innerHTML = '<div class="no-notifications">No new notifications</div>';
    return;
  }
  listEl.innerHTML = notificationsList.map(item => `
    <div class="notification-item">
      <div class="notification-item-title">${item.title}</div>
      <div class="notification-item-body">${item.body}</div>
    </div>
  `).join('');
}
```
