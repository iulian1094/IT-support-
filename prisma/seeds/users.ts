import bcrypt from "bcryptjs";
import type { PrismaClient } from "@prisma/client";

export async function seedUsers(prisma: PrismaClient) {
  const [adminHash, techHash, employeeHash] = await Promise.all([
    bcrypt.hash("MarelviAdmin2026!", 10),
    bcrypt.hash("MarelviTech2026!", 10),
    bcrypt.hash("MarelviUser2026!", 10),
  ]);

  const admin = await prisma.user.upsert({
    where: { email: "admin@marelvi.ro" },
    update: {
      name: "Andrei Popescu",
      role: "ADMIN",
      department: "IT & Infrastructură",
      specialty: "INFRASTRUCTURE",
    },
    create: {
      name: "Andrei Popescu",
      email: "admin@marelvi.ro",
      passwordHash: adminHash,
      role: "ADMIN",
      department: "IT & Infrastructură",
      specialty: "INFRASTRUCTURE",
    },
  });

  const tech = await prisma.user.upsert({
    where: { email: "tech@marelvi.ro" },
    update: {
      name: "Mihai Ionescu",
      role: "TECHNICIAN",
      department: "IT Field Support",
      specialty: "FIELD_SUPPORT",
    },
    create: {
      name: "Mihai Ionescu",
      email: "tech@marelvi.ro",
      passwordHash: techHash,
      role: "TECHNICIAN",
      department: "IT Field Support",
      specialty: "FIELD_SUPPORT",
    },
  });

  const employee = await prisma.user.upsert({
    where: { email: "employee@marelvi.ro" },
    update: {
      name: "Elena Dumitru",
      role: "EMPLOYEE",
      department: "Vânzări & Logistică",
      specialty: null,
    },
    create: {
      name: "Elena Dumitru",
      email: "employee@marelvi.ro",
      passwordHash: employeeHash,
      role: "EMPLOYEE",
      department: "Vânzări & Logistică",
      specialty: null,
    },
  });

  return { admin, tech, employee };
}
