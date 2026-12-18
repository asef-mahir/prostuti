import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE_NAME, verifySessionToken } from "./session.js";

export async function requireSessionUserId() {
  const cookieStore = await cookies();
  let userId = null;

  try {
    userId = verifySessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value);
  } catch {
    // Invalid or missing session configuration must fail closed.
  }

  if (!userId) redirect("/login");
  return userId;
}
