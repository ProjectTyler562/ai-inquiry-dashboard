/**
 * Resets the demo's sample inquiries. Run with: npm run db:seed
 *
 * The same sample data appears when someone clicks "Try the demo". It is
 * marked isDemo, so it never shows up in the owner's real inbox; sign in with
 * "Try the demo" to see it. Real inquiries are never touched.
 */
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { resetDemoData } from "../src/lib/demo/reset";
import { SAMPLE_INQUIRIES } from "../src/lib/demo/sample-inquiries";

async function main() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not set. Copy .env.example to .env and fill it in.");
  }
  const db = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

  try {
    await resetDemoData(db);
    console.log(`Demo data reset: ${SAMPLE_INQUIRIES.length} sample inquiries.`);
  } finally {
    await db.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
