import { json, type ActionFunctionArgs } from "@remix-run/node";
import { prisma } from "~/services/db.server";

export async function action({ request, params }: ActionFunctionArgs) {
  try {
    const { id } = params;
    if (!id) throw new Error("Notification ID is required");

    if (request.method === "PUT") {
      await prisma.notification.update({
        where: { id },
        data: { readAt: new Date() },
      });
      return json({ success: true });
    }

    if (request.method === "DELETE") {
      await prisma.notification.delete({
        where: { id },
      });
      return json({ success: true });
    }

    return json({ error: "Method not allowed" }, { status: 405 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to process request";
    
    // Prisma throws P2025 when the record is not found
    const isNotFound = error instanceof Error && 
      (message.includes("Record to update not found") || 
       message.includes("Record to delete does not exist"));
       
    return json({ error: message }, { status: isNotFound ? 404 : 500 });
  }
}
