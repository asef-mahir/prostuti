import { getAuthMode } from "../../../../lib/applink/index.js";
import { getSessionUserId } from "../../../../lib/auth/session.js";
import { hasPracticeAccess } from "../../../../lib/auth/practice-access.js";
import { prisma } from "../../../../lib/prisma.js";
import { buildBcsQuestionCatalog } from "../../../../lib/questions/bcs-syllabus.js";

const NO_STORE = { "Cache-Control": "no-store" };

export async function GET(request) {
  const userId = getSessionUserId(request);
  if (!userId) {
    return Response.json({ error: "Sign in to browse BCS questions." }, { status: 401, headers: NO_STORE });
  }

  try {
    const allowed = await hasPracticeAccess({
      db: prisma,
      userId,
      authMode: getAuthMode(),
    });
    if (!allowed) {
      return Response.json({ error: "An active subscription is required." }, { status: 402, headers: NO_STORE });
    }

    const rows = await prisma.question.groupBy({
      by: ["subject", "topic"],
      where: { examTrack: "BCS", verified: true },
      _count: { _all: true },
    });

    return Response.json(
      { subjects: buildBcsQuestionCatalog(rows) },
      { headers: NO_STORE },
    );
  } catch {
    return Response.json({ error: "Could not load the BCS question catalog." }, { status: 500, headers: NO_STORE });
  }
}
