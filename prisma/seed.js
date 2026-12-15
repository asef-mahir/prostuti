import { existsSync } from "node:fs";
import { PrismaClient } from "@prisma/client";
import { seedQuestions } from "../data/seed-questions.js";
import {
  fiftiethBcsOmittedQuestionNumbers,
  fiftiethBcsReviewQuestionNumbers,
} from "../data/seed-50th-bcs-questions.js";

if (!process.env.DATABASE_URL && existsSync(".env")) {
  process.loadEnvFile(".env");
}

const prisma = new PrismaClient();

try {
  const verifiedQuestions = seedQuestions.filter((question) => question.verified);
  const draftQuestions = seedQuestions.filter((question) => !question.verified);
  const omittedDraftIds = fiftiethBcsOmittedQuestionNumbers.map((number) =>
    `bcs-50th-${String(number).padStart(3, "0")}`,
  );
  const removedDrafts = await prisma.question.deleteMany({
    where: { id: { in: omittedDraftIds }, verified: false },
  });
  const reviewQuestionIds = fiftiethBcsReviewQuestionNumbers.map((number) =>
    `bcs-50th-${String(number).padStart(3, "0")}`,
  );
  const existingQuestions = await prisma.question.findMany({
    where: { id: { in: seedQuestions.map(({ id }) => id) } },
    select: { id: true },
  });
  const questionWrites = [
    prisma.question.updateMany({
      where: { id: { in: reviewQuestionIds }, verified: true },
      data: { verified: false },
    }),
    ...seedQuestions.map((question) => {
      const { id, ...data } = question;
      return prisma.question.upsert({
        where: { id },
        create: question,
        update: data,
      });
    }),
  ];
  const [deactivatedReviewQuestions] = await prisma.$transaction(questionWrites);
  const createdQuestions = seedQuestions.length - existingQuestions.length;
  const updatedQuestions = existingQuestions.length;

  console.log(
    `Seed completed: ${seedQuestions.length} active BCS questions (${verifiedQuestions.length} verified, ${draftQuestions.length} drafts; ${createdQuestions} created, ${updatedQuestions} updated, ${removedDrafts.count} flagged drafts removed, ${deactivatedReviewQuestions.count} parked questions deactivated).`,
  );
} catch (error) {
  console.error(
    `Question seed failed (${error.code ?? "database error"}). Confirm the migration and local Supabase connection.`,
  );
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
