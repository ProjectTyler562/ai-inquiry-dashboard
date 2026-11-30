/**
 * Fills the database with realistic demo inquiries so the dashboard has
 * something to show. Run with: npm run db:seed
 *
 * Safe to run more than once: it first removes earlier demo rows (every demo
 * customer uses an @example.com address) and never touches real inquiries.
 */
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, type InquiryStatus } from "../src/generated/prisma/client";

const DEMO_EMAIL_DOMAIN = "@example.com";

type DemoInquiry = {
  name: string;
  email: string;
  subject: string;
  message: string;
  status: InquiryStatus;
  /** How long ago the inquiry arrived, in hours. */
  hoursAgo: number;
};

const demoInquiries: DemoInquiry[] = [
  {
    name: "Maria Lopez",
    email: "maria.lopez@example.com",
    subject: "Catering for a 40-person office lunch",
    message:
      "Hi! We're planning a team lunch on the 12th for about 40 people. Do you offer catering, and could you send a menu with prices? We'd need a few vegetarian and gluten-free options.",
    status: "NEW",
    hoursAgo: 2,
  },
  {
    name: "James Carter",
    email: "j.carter@example.com",
    subject: "Charged twice for my order",
    message:
      "I placed one order last Friday (order #4821) but my card statement shows two charges of $36.50. Can you please refund the duplicate charge?",
    status: "NEW",
    hoursAgo: 5,
  },
  {
    name: "Priya Shah",
    email: "priya.shah@example.com",
    subject: "Do you open earlier on weekends?",
    message:
      "Your website says you open at 9am. Is that the same on Saturdays and Sundays? I'd love to stop by before my 8:30 class.",
    status: "NEW",
    hoursAgo: 20,
  },
  {
    name: "Tom Becker",
    email: "tom.becker@example.com",
    subject: "Cold food and a 50-minute wait",
    message:
      "I ordered delivery on Tuesday evening. It arrived almost an hour late and the food was cold. This is the second time this month. I'd like someone to get back to me about this.",
    status: "IN_PROGRESS",
    hoursAgo: 30,
  },
  {
    name: "Aisha Bello",
    email: "aisha.bello@example.com",
    subject: "Partnership with our farmers market",
    message:
      "I run the Saturday farmers market on Elm Street. We're looking for a local bakery to host a stall this summer. Would you be interested in chatting about it?",
    status: "IN_PROGRESS",
    hoursAgo: 52,
  },
  {
    name: "Daniel Kim",
    email: "daniel.kim@example.com",
    subject: "Website contact form feedback",
    message:
      "Just wanted to say the new online ordering is so much easier than calling. Small suggestion: it would be great to save my usual order for next time.",
    status: "COMPLETED",
    hoursAgo: 75,
  },
  {
    name: "Sofia Rossi",
    email: "sofia.rossi@example.com",
    subject: "Allergy information for the almond croissant",
    message:
      "My son has a peanut allergy. Are your almond croissants made in a kitchen that also handles peanuts? Thanks for letting me know.",
    status: "COMPLETED",
    hoursAgo: 120,
  },
  {
    name: "Liam O'Connor",
    email: "liam.oconnor@example.com",
    subject: "Gift cards for employee appreciation",
    message:
      "We'd like to buy 25 gift cards at $20 each for our staff. Is there a bulk discount, and can they be emailed instead of mailed?",
    status: "NEW",
    hoursAgo: 0.5,
  },
];

async function main() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not set. Copy .env.example to .env and fill it in.");
  }
  const db = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

  try {
    const removed = await db.inquiry.deleteMany({
      where: { email: { endsWith: DEMO_EMAIL_DOMAIN } },
    });

    const now = Date.now();
    await db.inquiry.createMany({
      data: demoInquiries.map(({ hoursAgo, ...inquiry }) => ({
        ...inquiry,
        createdAt: new Date(now - hoursAgo * 60 * 60 * 1000),
      })),
    });

    console.log(
      `Removed ${removed.count} old demo inquiries, added ${demoInquiries.length} new ones.`,
    );
  } finally {
    await db.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
