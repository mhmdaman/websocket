"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.loader = loader;
const node_1 = require("@remix-run/node");
const idempotency_server_1 = require("~/services/idempotency.server");
async function loader(_args) {
    try {
        const logs = await (0, idempotency_server_1.getIdempotencyLogs)();
        return (0, node_1.json)({ logs });
    }
    catch (error) {
        const message = error instanceof Error ? error.message : "Failed to fetch idempotency logs";
        return (0, node_1.json)({ error: message }, { status: 500 });
    }
}
//# sourceMappingURL=api.idempotency-log.js.map