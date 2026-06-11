import { json, type LoaderFunctionArgs } from "@remix-run/node";
import { getIdempotencyLogs } from "~/services/idempotency.server";

export async function loader(_args: LoaderFunctionArgs) {
  try {
    const logs = await getIdempotencyLogs();
    return json({ logs });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to fetch idempotency logs";
    return json({ error: message }, { status: 500 });
  }
}
