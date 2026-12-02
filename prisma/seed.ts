import { PrismaClient } from "@prisma/client";
import { seedUsers } from "./seeds/users";
import { seedAssets } from "./seeds/assets";
import { seedTickets } from "./seeds/tickets";
import { seedKnowledgeBase } from "./seeds/kb";
import { ALL_PLAYBOOKS } from "./seeds/playbooks";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Marelvi Impex SRL IT Support Portal database...");

  const users = await seedUsers(prisma);
  console.log("  ✔ Seeded 3 demo accounts (admin, tech, employee)");

  const assetsByTag = await seedAssets(prisma, users);
  console.log(`  ✔ Seeded ${Object.keys(assetsByTag).length} IT assets`);

  for (const pb of ALL_PLAYBOOKS) {
    await prisma.playbook.upsert({
      where: { slug: pb.slug },
      update: {
        category: pb.category,
        titleRo: pb.titleRo,
        titleEn: pb.titleEn,
        summaryRo: pb.summaryRo,
        summaryEn: pb.summaryEn,
        stepsJson: JSON.stringify(pb.steps),
      },
      create: {
        category: pb.category,
        slug: pb.slug,
        titleRo: pb.titleRo,
        titleEn: pb.titleEn,
        summaryRo: pb.summaryRo,
        summaryEn: pb.summaryEn,
        stepsJson: JSON.stringify(pb.steps),
        deflectionCount: pb.deflectionCount,
      },
    });
  }
  console.log(`  ✔ Seeded ${ALL_PLAYBOOKS.length} bilingual guided playbooks`);

  await seedTickets(prisma, users, assetsByTag);
  console.log("  ✔ Seeded 12 sample tickets with TicketActivity audit trails");

  await seedKnowledgeBase(prisma, users);
  console.log("  ✔ Seeded 10 bilingual KB articles & 30-day deflection analytics");

  console.log("Seeding complete!");
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
