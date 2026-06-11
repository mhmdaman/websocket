import WebSocket from 'ws';

async function runTest() {
  console.log("Starting verification test...");

  // 1. Create a dynamic test user first via the Users Ingestion API to satisfy the DB foreign key
  console.log("Creating test user...");
  const userResponse = await fetch("http://localhost:4000/api/users", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Test Alice",
      email: `alice-${Date.now()}@example.com` // Unique email to avoid unique-constraint failures
    })
  });

  if (!userResponse.ok) {
    const errorData = await userResponse.json();
    console.error("❌ Failed to create test user:", errorData);
    return;
  }

  const { user } = await userResponse.json();
  const userId = user.id;
  console.log(`✅ Test user created with ID: ${userId}`);

  // 2. Connect a WebSocket client to our Gateway
  const ws = new WebSocket("ws://localhost:3001");
  const wsMessages: any[] = [];
  
  ws.on('open', () => {
    console.log(`WebSocket connected. Sending IDENTIFY frame for user: ${userId}...`);
    ws.send(JSON.stringify({
      operation: "IDENTIFY",
      userId: userId,
      deviceId: "device_123",
      messageId: "ident-1"
    }));
  });

  ws.on('message', (data) => {
    const msg = JSON.parse(data.toString());
    console.log("WebSocket Received:", msg);
    wsMessages.push(msg);
  });

  // Wait for connection and identify to complete
  await new Promise((resolve) => setTimeout(resolve, 1000));

  // 3. Post a targeted notification to our new userId
  console.log("\nSending first notification (targeted to user)...");
  const uniqueMessageId = "msg-" + Date.now();
  const response1 = await fetch("http://localhost:4000/api/notifications", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      messageId: uniqueMessageId,
      operation: "NOTIFICATION",
      type: "SUCCESS",
      title: "Salary Credited",
      body: "Your salary for June has been processed.",
      userId: userId,
      payload: { amount: 5000 }
    })
  });

  console.log("Response 1 HTTP Status:", response1.status);
  const data1 = await response1.json();
  console.log("Response 1 Body:", data1);

  // Wait a moment for socket delivery
  await new Promise((resolve) => setTimeout(resolve, 1000));

  // 4. Post a duplicate notification (same messageId) to test idempotency
  console.log("\nSending duplicate notification (same messageId)...");
  const response2 = await fetch("http://localhost:4000/api/notifications", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      messageId: uniqueMessageId,
      operation: "NOTIFICATION",
      type: "SUCCESS",
      title: "Salary Credited",
      body: "Your salary for June has been processed.",
      userId: userId,
      payload: { amount: 5000 }
    })
  });

  console.log("Response 2 HTTP Status:", response2.status);
  const data2 = await response2.json();
  console.log("Response 2 Body:", data2);

  // Wait a moment
  await new Promise((resolve) => setTimeout(resolve, 1000));

  // 5. Verify results
  console.log("\n--- Verification Summary ---");
  const identifyAck = wsMessages.find(m => m.operation === "ACK");
  const notificationRecv = wsMessages.filter(m => m.operation === "NOTIFICATION");

  if (identifyAck) {
    console.log("✅ Device identified successfully.");
  } else {
    console.error("❌ Device failed to identify.");
  }

  if (response1.status === 201 && notificationRecv.length === 1) {
    console.log("✅ First notification successfully sent and delivered over WebSocket.");
  } else {
    console.error(`❌ First notification delivery failed. Status: ${response1.status}, WebSocket received count: ${notificationRecv.length}`);
  }

  if (response2.status === 409) {
    console.log("✅ Duplicate notification correctly rejected with 409 Conflict.");
  } else {
    console.error(`❌ Duplicate notification check failed. Status: ${response2.status}`);
  }

  if (notificationRecv.length === 1) {
    console.log("✅ Idempotency check verified: WebSocket client did NOT receive the duplicate.");
  } else {
    console.error(`❌ Idempotency check failed: Client received ${notificationRecv.length} messages (expected 1).`);
  }

  ws.close();
}

runTest().catch(console.error);