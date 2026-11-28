import { existsSync } from "node:fs";
import { PrismaClient } from "@prisma/client";
import { seedQuestions } from "../data/seed-questions.js";

if (!process.env.DATABASE_URL && existsSync(".env")) {
  process.loadEnvFile(".env");
}

const prisma = new PrismaClient();

try {
  let created = 0;
  let updated = 0;

  for (const question of seedQuestions) {
    const { id, ...data } = question;
    const existing = await prisma.question.findUnique({
      where: { id },
      select: { id: true },
    });

    await prisma.question.upsert({
      where: { id },
      create: question,
      update: data,
    });

    if (existing) updated += 1;
    else created += 1;
  }

  console.log(
    `Seed completed: ${seedQuestions.length} verified BCS questions (${created} new, ${updated} updated).`,
  );
} catch (error) {
  console.error(
    `Question seed failed (${error.code ?? "database error"}). Confirm the migration and local Supabase connection.`,
  );
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
