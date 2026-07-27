import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const DEMO_EMAIL = "admin@afresh.church";
const DEMO_PASSWORD = "AfreshDemo!2026";

/**
 * Seeds the "Afresh Church" pilot account (see spec section 2) as a fully
 * set-up paid-tier demo: brand colors, logo, and sample congregation photos
 * already in place. Safe to re-run — upserts by email.
 */
async function main() {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  const existingUser = await prisma.user.findUnique({ where: { email: DEMO_EMAIL } });

  const church = await prisma.church.upsert({
    where: { id: existingUser?.churchId ?? "__none__" },
    update: {
      subscriptionTier: "PAID",
      brandColorPrimary: "#B5432B",
      brandColorSecondary: "#2B2118",
      logoUrl: "/demo-assets/logo.png",
    },
    create: {
      name: "Afresh Church",
      subscriptionTier: "PAID",
      brandColorPrimary: "#B5432B",
      brandColorSecondary: "#2B2118",
      logoUrl: "/demo-assets/logo.png",
      users: {
        create: { email: DEMO_EMAIL, passwordHash },
      },
    },
  });

  if (existingUser) {
    await prisma.user.update({ where: { id: existingUser.id }, data: { passwordHash } });
  }

  await prisma.photo.deleteMany({ where: { churchId: church.id } });
  await prisma.photo.createMany({
    data: [
      { churchId: church.id, url: "/demo-assets/photo1.jpg" },
      { churchId: church.id, url: "/demo-assets/photo2.jpg" },
    ],
  });

  console.log(`Demo admin ready: ${DEMO_EMAIL} / ${DEMO_PASSWORD} (church: ${church.name}, paid tier)`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
