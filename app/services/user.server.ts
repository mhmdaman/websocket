import type { User } from "@prisma/client";
import { prisma } from "./db.server";
import { notify } from "./notifications.server";

// ─── Types ─────────────────────────────────────────────────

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

// ─── Functions ─────────────────────────────────────────────

/**
 * Create a new user. Throws if email already exists.
 * Sends a USER_CREATED notification on success.
 */
export async function createUser(input: CreateUserInput): Promise<User> {
  try {
    const existing = await prisma.user.findUnique({
      where: { email: input.email },
    });

    if (existing) {
      throw new Error("Email already exists");
    }

    const user = await prisma.user.create({
      data: {
        name: input.name,
        email: input.email,
        role: input.role ?? "USER",
      },
    });

    await notify({
      operation: "USER_CREATED",
      type: "SUCCESS",
      title: "New User Added",
      body: `${user.name} has been added`,
      payload: { userId: user.id },
    });

    return user;
  } catch (error: unknown) {
    console.error("[user.server] createUser failed:", error);
    throw error;
  }
}

/**
 * Return all users, most recent first.
 */
export async function getAllUsers(): Promise<User[]> {
  try {
    return await prisma.user.findMany({
      orderBy: { createdAt: "desc" },
    });
  } catch (error: unknown) {
    console.error("[user.server] getAllUsers failed:", error);
    throw error;
  }
}

/**
 * Find a user by ID. Throws if not found.
 */
export async function getUserById(id: string): Promise<User> {
  try {
    const user = await prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      throw new Error("User not found");
    }

    return user;
  } catch (error: unknown) {
    console.error("[user.server] getUserById failed:", error);
    throw error;
  }
}

/**
 * Update a user by ID. Verifies existence first.
 * Sends a USER_UPDATED notification on success.
 */
export async function updateUser(
  id: string,
  input: UpdateUserInput
): Promise<User> {
  try {
    // Verify user exists
    await getUserById(id);

    const updatedUser = await prisma.user.update({
      where: { id },
      data: input,
    });

    await notify({
      operation: "USER_UPDATED",
      type: "INFO",
      title: "User Updated",
      body: `${updatedUser.name} has been updated`,
      payload: { userId: updatedUser.id, changes: input },
    });

    return updatedUser;
  } catch (error: unknown) {
    console.error("[user.server] updateUser failed:", error);
    throw error;
  }
}

/**
 * Delete a user and all their notifications in a transaction.
 * Sends a USER_DELETED notification on success.
 */
export async function deleteUser(
  id: string
): Promise<{ success: boolean }> {
  try {
    const user = await getUserById(id);

    await prisma.$transaction([
      prisma.notification.deleteMany({
        where: { userId: id },
      }),
      prisma.user.delete({
        where: { id },
      }),
    ]);

    await notify({
      operation: "USER_DELETED",
      type: "WARNING",
      title: "User Removed",
      body: `${user.name} has been removed`,
      payload: { userId: id },
    });

    return { success: true };
  } catch (error: unknown) {
    console.error("[user.server] deleteUser failed:", error);
    throw error;
  }
}
