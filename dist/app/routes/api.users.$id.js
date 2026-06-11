"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.loader = loader;
exports.action = action;
const node_1 = require("@remix-run/node");
const user_server_1 = require("~/services/user.server");
async function loader({ params }) {
    try {
        const { id } = params;
        if (!id)
            throw new Error("User ID is required");
        const user = await (0, user_server_1.getUserById)(id);
        return (0, node_1.json)({ user });
    }
    catch (error) {
        const message = error instanceof Error ? error.message : "Failed to fetch user";
        const status = message === "User not found" ? 404 : 500;
        return (0, node_1.json)({ error: message }, { status });
    }
}
async function action({ request, params }) {
    try {
        const { id } = params;
        if (!id)
            throw new Error("User ID is required");
        if (request.method === "PUT") {
            const body = (await request.json());
            const user = await (0, user_server_1.updateUser)(id, body);
            return (0, node_1.json)({ user });
        }
        if (request.method === "DELETE") {
            await (0, user_server_1.deleteUser)(id);
            return (0, node_1.json)({ success: true });
        }
        return (0, node_1.json)({ error: "Method not allowed" }, { status: 405 });
    }
    catch (error) {
        const message = error instanceof Error ? error.message : "Failed to process request";
        const status = message === "User not found" ? 404 : 400;
        return (0, node_1.json)({ error: message }, { status });
    }
}
//# sourceMappingURL=api.users.$id.js.map