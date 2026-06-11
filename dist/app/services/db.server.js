"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.prisma = void 0;
const client_1 = require("@prisma/client");
function createPrismaClient() {
    const client = new client_1.PrismaClient({
        log: process.env.NODE_ENV === "development"
            ? ["query", "error", "warn"]
            : ["error"],
    });
    client.$connect().catch((error) => {
        console.error("[db.server] Failed to connect to database:", error);
        process.exit(1);
    });
    return client;
}
exports.prisma = globalThis.__prisma ?? createPrismaClient();
if (process.env.NODE_ENV !== "production") {
    globalThis.__prisma = exports.prisma;
}
//# sourceMappingURL=db.server.js.map