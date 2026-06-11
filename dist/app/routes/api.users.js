"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.loader = loader;
exports.action = action;
const node_1 = require("@remix-run/node");
const user_server_1 = require("~/services/user.server");
async function loader(_args) {
    try {
        const users = await (0, user_server_1.getAllUsers)();
        return (0, node_1.json)({ users });
    }
    catch (error) {
        const message = error instanceof Error ? error.message : "Failed to fetch users";
        return (0, node_1.json)({ error: message }, { status: 500 });
    }
}
async function action({ request }) {
    if (request.method !== "POST") {
        return (0, node_1.json)({ error: "Method not allowed" }, { status: 405 });
    }
    try {
        const body = (await request.json());
        if (!body.name || !body.email) {
            return (0, node_1.json)({ error: "name and email are required" }, { status: 400 });
        }
        const user = await (0, user_server_1.createUser)(body);
        return (0, node_1.json)({ user }, { status: 201 });
    }
    catch (error) {
        const message = error instanceof Error ? error.message : "Failed to create user";
        const status = message === "Email already exists" ? 409 : 400;
        return (0, node_1.json)({ error: message }, { status });
    }
}
//# sourceMappingURL=api.users.js.map