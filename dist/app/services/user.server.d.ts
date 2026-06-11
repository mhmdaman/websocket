import type { User } from "@prisma/client";
export interface CreateUserInput {
    name: string;
    email: string;
    role?: "ADMIN" | "USER";
}
export interface UpdateUserInput {
    name?: string;
    email?: string;
    role?: "ADMIN" | "USER";
}
/**
 * Create a new user. Throws if email already exists.
 * Sends a USER_CREATED notification on success.
 */
export declare function createUser(input: CreateUserInput): Promise<User>;
/**
 * Return all users, most recent first.
 */
export declare function getAllUsers(): Promise<User[]>;
/**
 * Find a user by ID. Throws if not found.
 */
export declare function getUserById(id: string): Promise<User>;
/**
 * Update a user by ID. Verifies existence first.
 * Sends a USER_UPDATED notification on success.
 */
export declare function updateUser(id: string, input: UpdateUserInput): Promise<User>;
/**
 * Delete a user and all their notifications in a transaction.
 * Sends a USER_DELETED notification on success.
 */
export declare function deleteUser(id: string): Promise<{
    success: boolean;
}>;
//# sourceMappingURL=user.server.d.ts.map