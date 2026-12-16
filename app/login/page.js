import { connection } from "next/server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import LoginClient from "./login-client.js";
import { getAuthMode } from "../../lib/applink/index.js";
import { getSubscriptionTerms } from "../../lib/applink/terms.js";
import { SESSION_COOKIE_NAME, verifySessionToken } from "../../lib/auth/session.js";

export const metadata = {
  title: "সাইন ইন — PROSTUTI",
  description: "Phone OTP sign-in for PROSTUTI.",
};

function hasValidSession(cookieStore) {
  try {
    return Boolean(verifySessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value));
  } catch {
    return false;
  }
}

export default async function LoginPage() {
  await connection();
  const cookieStore = await cookies();

  if (hasValidSession(cookieStore)) {
    redirect("/");
  }

  const mode = getAuthMode() === "applink" ? "applink" : "mock";
  const terms = mode === "applink" ? getSubscriptionTerms() : null;

  return <LoginClient mode={mode} terms={terms} />;
}
