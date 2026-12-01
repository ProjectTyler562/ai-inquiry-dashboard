-- AlterTable
ALTER TABLE "inquiries" ADD COLUMN     "ipHash" VARCHAR(64),
ADD COLUMN     "isDemo" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "ai_calls" (
    "id" TEXT NOT NULL,
    "kind" VARCHAR(16) NOT NULL,
    "isDemo" BOOLEAN NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_calls_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "demo_state" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "lastResetAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "demo_state_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ai_calls_isDemo_createdAt_idx" ON "ai_calls"("isDemo", "createdAt");

-- CreateIndex
CREATE INDEX "inquiries_isDemo_createdAt_idx" ON "inquiries"("isDemo", "createdAt");

-- CreateIndex
CREATE INDEX "inquiries_ipHash_createdAt_idx" ON "inquiries"("ipHash", "createdAt");

-- Data: the sample inquiries added earlier by `npm run db:seed` all use
-- @example.com addresses. They become demo data, so the owner's inbox only
-- holds real messages.
UPDATE "inquiries" SET "isDemo" = true WHERE "email" LIKE '%@example.com';
