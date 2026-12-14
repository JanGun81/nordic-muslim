import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();
const email = (process.env.ADMIN_EMAIL || "admin@nordicmuslim.local").toLowerCase();
const password = process.env.ADMIN_PASSWORD || "admin123";

const users = await prisma.user.findMany();
console.log("users", users.map((u) => ({ id: u.id, email: u.email, role: u.role, hasHash: !!u.passwordHash })));

const user = await prisma.user.findUnique({ where: { email } });
if (!user) {
  console.error("missing user", email);
  process.exit(1);
}
const ok = await bcrypt.compare(password, user.passwordHash ?? "");
console.log("passwordOk", ok);
await prisma.$disconnect();
