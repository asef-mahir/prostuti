import { clearSessionCookie } from "../../../../lib/auth/session.js";

export function POST() {
  return Response.json(
    { loggedOut: true },
    {
      headers: {
        "Cache-Control": "no-store",
        "Set-Cookie": clearSessionCookie(),
      },
    },
  );
}
