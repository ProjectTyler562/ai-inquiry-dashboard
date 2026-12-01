import type { InquiryCategory, InquiryStatus, Priority } from "../../generated/prisma/client";

/**
 * Made-up inquiries for the public demo (and `npm run db:seed`).
 * Most come with a pre-written analysis so the demo looks complete without
 * calling the AI; a few are left unanalysed so visitors can try "Analyze with AI".
 */
export type SampleInquiry = {
  name: string;
  email: string;
  subject: string;
  message: string;
  status: InquiryStatus;
  /** How long before the reset the inquiry "arrived", in hours. */
  hoursAgo: number;
  analysis?: { summary: string; category: InquiryCategory; priority: Priority };
};

/** Stored as the analysis "model", so the page can say it was pre-written, not made by AI. */
export const SAMPLE_ANALYSIS_MODEL = "sample";

export const SAMPLE_INQUIRIES: SampleInquiry[] = [
  {
    name: "Liam O'Connor",
    email: "liam.oconnor@example.com",
    subject: "Gift cards for employee appreciation",
    message:
      "We'd like to buy 25 gift cards at $20 each for our staff. Is there a bulk discount, and can they be emailed instead of mailed?",
    status: "NEW",
    hoursAgo: 0.5,
  },
  {
    name: "Maria Lopez",
    email: "maria.lopez@example.com",
    subject: "Catering for a 40-person office lunch",
    message:
      "Hi! We're planning a team lunch on the 12th for about 40 people. Do you offer catering, and could you send a menu with prices? We'd need a few vegetarian and gluten-free options.",
    status: "NEW",
    hoursAgo: 2,
    analysis: {
      summary:
        "Wants catering for a 40-person office lunch on the 12th and asks for a menu with prices, including vegetarian and gluten-free options.",
      category: "SALES",
      priority: "HIGH",
    },
  },
  {
    name: "James Carter",
    email: "j.carter@example.com",
    subject: "Charged twice for my order",
    message:
      "I placed one order last Friday (order #4821) but my card statement shows two charges of $36.50. Can you please refund the duplicate charge?",
    status: "NEW",
    hoursAgo: 5,
    analysis: {
      summary:
        "Was charged twice ($36.50 each) for order #4821 placed last Friday and asks for the duplicate charge to be refunded.",
      category: "BILLING",
      priority: "URGENT",
    },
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
    analysis: {
      summary:
        "Tuesday's delivery arrived almost an hour late and cold, the second time this month. Expects a response.",
      category: "COMPLAINT",
      priority: "HIGH",
    },
  },
  {
    name: "Aisha Bello",
    email: "aisha.bello@example.com",
    subject: "Partnership with our farmers market",
    message:
      "I run the Saturday farmers market on Elm Street. We're looking for a local bakery to host a stall this summer. Would you be interested in chatting about it?",
    status: "IN_PROGRESS",
    hoursAgo: 52,
    analysis: {
      summary:
        "Organiser of the Elm Street Saturday farmers market invites the bakery to run a stall this summer.",
      category: "SALES",
      priority: "MEDIUM",
    },
  },
  {
    name: "Daniel Kim",
    email: "daniel.kim@example.com",
    subject: "Website contact form feedback",
    message:
      "Just wanted to say the new online ordering is so much easier than calling. Small suggestion: it would be great to save my usual order for next time.",
    status: "COMPLETED",
    hoursAgo: 75,
    analysis: {
      summary:
        "Likes the new online ordering and suggests letting customers save their usual order.",
      category: "FEEDBACK",
      priority: "LOW",
    },
  },
  {
    name: "Sofia Rossi",
    email: "sofia.rossi@example.com",
    subject: "Allergy information for the almond croissant",
    message:
      "My son has a peanut allergy. Are your almond croissants made in a kitchen that also handles peanuts? Thanks for letting me know.",
    status: "COMPLETED",
    hoursAgo: 120,
    analysis: {
      summary:
        "Asks whether almond croissants are made in a kitchen that also handles peanuts, because her son has a peanut allergy.",
      category: "SUPPORT",
      priority: "HIGH",
    },
  },
];
