import { json, type ActionFunctionArgs, type LoaderFunctionArgs } from "@remix-run/node";
import {
  getRecentNotifications,
  notify,
  type NotifyOptions,
} from "~/services/notifications.server";

export async function loader(_args: LoaderFunctionArgs) {
  try {
    const notifications = await getRecentNotifications();
    return json({ notifications });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to fetch notifications";
    return json({ error: message }, { status: 500 });
  }
}

export async function action({ request }: ActionFunctionArgs) {
  if (request.method !== "POST") {
    return json({ error: "Method not allowed" }, { status: 405 });
  }

  try {
    const body = (await request.json()) as NotifyOptions;

    if (!body.operation || !body.type || !body.title || !body.body) {
      return json(
        { error: "operation, type, title, and body are required" },
        { status: 400 }
      );
    }

    const result = await notify(body);

    // If the notification failed to send due to a duplicate ID, return a 409 Conflict
    if (!result.success) {
      if (result.reason === "DUPLICATE") {
        return json(
          {
            success: false,
            reason: "Duplicate event dropped (idempotency)",
          },
          { status: 409 }
        );
      }
      return json({ success: false, reason: result.reason }, { status: 400 });
    }

    // Success response
    return json(
      {
        success: true,
        messageId: result.messageId,
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to create notification";
    return json({ error: message }, { status: 500 });
  }
}
