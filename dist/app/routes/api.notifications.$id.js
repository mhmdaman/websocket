"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.action = action;
const node_1 = require("@remix-run/node");
const db_server_1 = require("~/services/db.server");
async function action({ request, params }) {
    try {
        const { id } = params;
        if (!id)
            throw new Error("Notification ID is required");
        if (request.method === "PUT") {
            await db_server_1.prisma.notification.update({
                where: { id },
                data: { readAt: new Date() },
            });
            return (0, node_1.json)({ success: true });
        }
        if (request.method === "DELETE") {
            await db_server_1.prisma.notification.delete({
                where: { id },
            });
            return (0, node_1.json)({ success: true });
        }
        return (0, node_1.json)({ error: "Method not allowed" }, { status: 405 });
    }
    catch (error) {
        const message = error instanceof Error ? error.message : "Failed to process request";
        // Prisma throws P2025 when the record is not found
        const isNotFound = error instanceof Error &&
            (message.includes("Record to update not found") ||
                message.includes("Record to delete does not exist"));
        return (0, node_1.json)({ error: message }, { status: isNotFound ? 404 : 500 });
    }
}
//# sourceMappingURL=api.notifications.$id.js.map