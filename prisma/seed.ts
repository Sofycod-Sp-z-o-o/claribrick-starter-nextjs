import { randomBytes } from "node:crypto";
import { PrismaClient } from "@prisma/client";
import { hash } from "@node-rs/argon2";

const prisma = new PrismaClient();

/** Creates one admin account if none exists yet. The generated password is printed ONCE and never stored in the repository. */
async function main() {
  const email = process.env.SEED_ADMIN_EMAIL ?? "admin@example.com";
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.log(`Seed: an admin already exists for ${email}; nothing to do.`);
    return;
  }

  const plainPassword = randomBytes(12).toString("base64url");
  const passwordHash = await hash(plainPassword, { algorithm: 2, memoryCost: 19456, timeCost: 2, parallelism: 1 });

  await prisma.user.create({
    data: { email, passwordHash, role: "admin" },
  });

  console.log("Seed: admin account created.");
  console.log(`  email:    ${email}`);
  console.log(`  password: ${plainPassword}`);
  console.log("This password is shown only now. Store it somewhere safe; it is not saved anywhere in this repository.");
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
