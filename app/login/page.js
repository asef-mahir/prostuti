import { connection } from "next/server";
import LoginClient from "./login-client.js";
import { getAuthMode } from "../../lib/applink/index.js";

export const metadata = {
  title: "সাইন ইন — PROSTUTI",
  description: "Phone OTP sign-in for PROSTUTI.",
};

export default async function LoginPage() {
  await connection();
  const mode = getAuthMode() === "applink" ? "applink" : "mock";

  return <LoginClient mode={mode} />;
}
