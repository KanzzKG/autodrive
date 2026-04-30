require("dotenv").config();

const bcrypt = require("bcryptjs");
const { prisma } = require("./prisma.js");

async function main() {
  const email = process.env.SEED_ADMIN_EMAIL || "admin@example.com";
  const password = process.env.SEED_ADMIN_PASSWORD || "admin12345";

  const passwordHash = await bcrypt.hash(password, 10);

  await prisma.user.upsert({
    where: { email },
    update: { passwordHash, role: "ADMIN" },
    create: { email, passwordHash, role: "ADMIN" },
  });

  const existingCount = await prisma.instructor.count();
  if (existingCount === 0) {
    await prisma.instructor.createMany({
      data: [
        { name: "Азамат", priceKgs: 1000, isActive: true },
        { name: "Руслан", priceKgs: 1000, isActive: true },
        { name: "Бакыт", priceKgs: 1000, isActive: true },
      ],
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
    // eslint-disable-next-line no-console
    console.log("Seed complete");
  })
  .catch(async (e) => {
    // eslint-disable-next-line no-console
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });

