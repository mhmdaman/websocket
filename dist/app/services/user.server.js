"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createUser = createUser;
exports.getAllUsers = getAllUsers;
exports.getUserById = getUserById;
exports.updateUser = updateUser;
exports.deleteUser = deleteUser;
const db_server_1 = require("./db.server");
const notifications_server_1 = require("./notifications.server");
// ─── Functions ─────────────────────────────────────────────
/**
 * Create a new user. Throws if email already exists.
 * Sends a USER_CREATED notification on success.
 */
async function createUser(input) {
    try {
        const existing = await db_server_1.prisma.user.findUnique({
            where: { email: input.email },
        });
        if (existing) {
            throw new Error("Email already exists");
        }
        const user = await db_server_1.prisma.user.create({
            data: {
                name: input.name,
                email: input.email,
                role: input.role ?? "USER",
            },
        });
        await (0, notifications_server_1.notify)({
            operation: "USER_CREATED",
            type: "SUCCESS",
            title: "New User Added",
            body: `${user.name} has been added`,
            payload: { userId: user.id },
        });
        return user;
    }
    catch (error) {
        console.error("[user.server] createUser failed:", error);
        throw error;
    }
}
/**
 * Return all users, most recent first.
 */
async function getAllUsers() {
    try {
        return await db_server_1.prisma.user.findMany({
            orderBy: { createdAt: "desc" },
        });
    }
    catch (error) {
        console.error("[user.server] getAllUsers failed:", error);
        throw error;
    }
}
/**
 * Find a user by ID. Throws if not found.
 */
async function getUserById(id) {
    try {
        const user = await db_server_1.prisma.user.findUnique({
            where: { id },
        });
        if (!user) {
            throw new Error("User not found");
        }
        return user;
    }
    catch (error) {
        console.error("[user.server] getUserById failed:", error);
        throw error;
    }
}
/**
 * Update a user by ID. Verifies existence first.
 * Sends a USER_UPDATED notification on success.
 */
async function updateUser(id, input) {
    try {
        // Verify user exists
        await getUserById(id);
        const updatedUser = await db_server_1.prisma.user.update({
            where: { id },
            data: input,
        });
        await (0, notifications_server_1.notify)({
            operation: "USER_UPDATED",
            type: "INFO",
            title: "User Updated",
            body: `${updatedUser.name} has been updated`,
            payload: { userId: updatedUser.id, changes: input },
        });
        return updatedUser;
    }
    catch (error) {
        console.error("[user.server] updateUser failed:", error);
        throw error;
    }
}
/**
 * Delete a user and all their notifications in a transaction.
 * Sends a USER_DELETED notification on success.
 */
async function deleteUser(id) {
    try {
        const user = await getUserById(id);
        await db_server_1.prisma.$transaction([
            db_server_1.prisma.notification.deleteMany({
                where: { userId: id },
            }),
            db_server_1.prisma.user.delete({
                where: { id },
            }),
        ]);
        await (0, notifications_server_1.notify)({
            operation: "USER_DELETED",
            type: "WARNING",
            title: "User Removed",
            body: `${user.name} has been removed`,
            payload: { userId: id },
        });
        return { success: true };
    }
    catch (error) {
        console.error("[user.server] deleteUser failed:", error);
        throw error;
    }
}
//# sourceMappingURL=user.server.js.map