import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const TEMPLATES = [
  {
    name: "Verse Classic",
    styleTags: ["verse", "clean", "serif"],
    structure: "verse-classic",
  },
  {
    name: "Verse Bold",
    styleTags: ["verse", "bold", "color-block"],
    structure: "verse-bold",
  },
  {
    name: "Announcement Clean",
    styleTags: ["announcement", "minimal"],
    structure: "announcement-clean",
  },
  {
    name: "Photo Overlay",
    styleTags: ["behind-the-scenes", "photo"],
    structure: "photo-overlay",
  },
];

async function main() {
  for (const template of TEMPLATES) {
    await prisma.template.upsert({
      where: { name: template.name },
      update: template,
      create: template,
    });
  }
  console.log(`Seeded ${TEMPLATES.length} templates.`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
