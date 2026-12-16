import { getAuthMode } from "../../../lib/applink/index.js";
import { hasPracticeAccess } from "../../../lib/auth/practice-access.js";
import { getSessionUserId } from "../../../lib/auth/session.js";
import { prisma } from "../../../lib/prisma.js";
import { getQuestionTopicGroup } from "../../../lib/questions/bcs-syllabus.js";
import {
  isValidQuestionCursor,
  listVerifiedTopicQuestions,
} from "../../../lib/questions/question-list.js";

const NO_STORE = { "Cache-Control": "no-store" };
const MAX_PAGE_SIZE = 20;
const DEFAULT_PAGE_SIZE = 10;
const MAX_FILTER_LENGTH = 120;

function parsePageSize(value) {
  if (value === null) return DEFAULT_PAGE_SIZE;
  if (!/^\d{1,2}$/.test(value)) return null;

  const pageSize = Number(value);
  return pageSize >= 1 && pageSize <= MAX_PAGE_SIZE ? pageSize : null;
}

export async function GET(request) {
  const userId = getSessionUserId(request);
  if (!userId) {
    return Response.json({ error: "Sign in to browse BCS questions." }, { status: 401, headers: NO_STORE });
  }

  const searchParams = new URL(request.url).searchParams;
  const subject = searchParams.get("subject")?.trim();
  const topicGroup = searchParams.get("topicGroup")?.trim();
  const after = searchParams.get("after");
  const limit = parsePageSize(searchParams.get("limit"));

  if (
    !subject || subject.length > MAX_FILTER_LENGTH ||
    !topicGroup || topicGroup.length > MAX_FILTER_LENGTH ||
    limit === null ||
    (after !== null && !isValidQuestionCursor(after))
  ) {
    return Response.json({ error: "Invalid question filters." }, { status: 400, headers: NO_STORE });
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

    const result = await listVerifiedTopicQuestions(prisma, {
      userId,
      subject,
      topicGroup,
      limit,
      after,
    });

    return Response.json(
      {
        subject,
        topicGroup: getQuestionTopicGroup(topicGroup),
        ...result,
      },
      { headers: NO_STORE },
    );
  } catch {
    return Response.json({ error: "Could not load these questions." }, { status: 500, headers: NO_STORE });
  }
}
