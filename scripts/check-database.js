import { randomUUID } from "node:crypto";
import { existsSync } from "node:fs";
import { PrismaClient } from "@prisma/client";

for (const file of [".env", ".env.local"]) {
  if (!process.env.DATABASE_URL && existsSync(file)) {
    process.loadEnvFile(file);
  }
}

if (!process.env.DATABASE_URL) {
  console.error(
    "Database check not run: configure DATABASE_URL in a local .env file first.",
  );
  process.exit(1);
}

const prisma = new PrismaClient();
const id = `phase0-check-${randomUUID()}`;

try {
  await prisma.$transaction(async (transaction) => {
    await transaction.question.create({
      data: {
        id,
        examTrack: "BCS",
        subject: "Setup check",
        topic: "Database connectivity",
        prompt: "Temporary Phase 0 connectivity check",
        options: ["temporary"],
        correctOptionIndex: 0,
        explanation: "This row is created and removed by the check script.",
        sourceNote: "Automated Phase 0 check",
      },
    });

    const created = await transaction.question.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!created) {
      throw new Error("Database read-after-write check failed.");
    }

    await transaction.question.delete({ where: { id } });
  });

  console.log("Database read/write check passed; temporary row was removed.");
} catch (error) {
  console.error(
    `Database check failed (${error.code ?? "connection error"}). Verify the Supabase URLs and apply migrations.`,
  );
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
