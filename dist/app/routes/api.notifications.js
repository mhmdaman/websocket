"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.loader = loader;
exports.action = action;
const node_1 = require("@remix-run/node");
const notifications_server_1 = require("~/services/notifications.server");
async function loader(_args) {
    try {
        const notifications = await (0, notifications_server_1.getRecentNotifications)();
        return (0, node_1.json)({ notifications });
    }
    catch (error) {
        const message = error instanceof Error ? error.message : "Failed to fetch notifications";
        return (0, node_1.json)({ error: message }, { status: 500 });
    }
}
async function action({ request }) {
    if (request.method !== "POST") {
        return (0, node_1.json)({ error: "Method not allowed" }, { status: 405 });
    }
    try {
        const body = (await request.json());
        if (!body.operation || !body.type || !body.title || !body.body) {
            return (0, node_1.json)({ error: "operation, type, title, and body are required" }, { status: 400 });
        }
        const result = await (0, notifications_server_1.notify)(body);
        return (0, node_1.json)({
            success: result.success,
            messageId: result.messageId,
            reason: result.reason,
        }, { status: 201 });
    }
    catch (error) {
        const message = error instanceof Error ? error.message : "Failed to create notification";
        return (0, node_1.json)({ error: message }, { status: 500 });
    }
}
//# sourceMappingURL=api.notifications.js.map