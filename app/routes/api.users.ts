import { json, type ActionFunctionArgs, type LoaderFunctionArgs } from "@remix-run/node";
import {
  getAllUsers,
  createUser,
  type CreateUserInput,
} from "~/services/user.server";

export async function loader(_args: LoaderFunctionArgs) {
  try {
    const users = await getAllUsers();
    return json({ users });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to fetch users";
    return json({ error: message }, { status: 500 });
  }
}

export async function action({ request }: ActionFunctionArgs) {
  if (request.method !== "POST") {
    return json({ error: "Method not allowed" }, { status: 405 });
  }

  try {
    const body = (await request.json()) as CreateUserInput;

    if (!body.name || !body.email) {
      return json({ error: "name and email are required" }, { status: 400 });
    }

    const user = await createUser(body);
    return json({ user }, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to create user";
    const status = message === "Email already exists" ? 409 : 400;
    return json({ error: message }, { status });
  }
}
