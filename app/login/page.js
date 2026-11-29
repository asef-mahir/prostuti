import { connection } from "next/server";
import LoginClient from "./login-client.js";
import { getAuthMode } from "../../lib/applink/index.js";
import { getSubscriptionTerms } from "../../lib/applink/terms.js";

export const metadata = {
  title: "সাইন ইন — PROSTUTI",
  description: "Phone OTP sign-in for PROSTUTI.",
};

export default async function LoginPage() {
  await connection();
  const mode = getAuthMode() === "applink" ? "applink" : "mock";
  const terms = mode === "applink" ? getSubscriptionTerms() : null;

  return <LoginClient mode={mode} terms={terms} />;
}
