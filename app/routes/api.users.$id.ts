import { json, type ActionFunctionArgs, type LoaderFunctionArgs } from "@remix-run/node";
import {
  getUserById,
  updateUser,
  deleteUser,
  type UpdateUserInput,
} from "~/services/user.server";

export async function loader({ params }: LoaderFunctionArgs) {
  try {
    const { id } = params;
    if (!id) throw new Error("User ID is required");

    const user = await getUserById(id);
    return json({ user });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to fetch user";
    const status = message === "User not found" ? 404 : 500;
    return json({ error: message }, { status });
  }
}

export async function action({ request, params }: ActionFunctionArgs) {
  try {
    const { id } = params;
    if (!id) throw new Error("User ID is required");

    if (request.method === "PUT") {
      const body = (await request.json()) as UpdateUserInput;
      const user = await updateUser(id, body);
      return json({ user });
    }

    if (request.method === "DELETE") {
      await deleteUser(id);
      return json({ success: true });
    }

    return json({ error: "Method not allowed" }, { status: 405 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to process request";
    const status = message === "User not found" ? 404 : 400;
    return json({ error: message }, { status });
  }
}
