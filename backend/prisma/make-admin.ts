// Usage: npm run admin:promote -- someone@example.com
import "dotenv/config";
import { prisma } from "../src/config/database";

async function main() {
  const email = process.argv[2];
  if (!email) throw new Error("Pass the email of an existing account");

  const { count } = await prisma.user.updateMany({
    where: { email: { equals: email, mode: "insensitive" } },
    data: { role: "ADMIN" },
  });
  if (!count) throw new Error("No account with that email. Sign up on the site first.");
  console.log(`${email} is now an administrator.`);
}

main()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
