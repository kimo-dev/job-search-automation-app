-- CreateTable
CREATE TABLE "JobSearchCache" (
    "cacheKey" TEXT NOT NULL,
    "query" TEXT NOT NULL,
    "location" TEXT,
    "jobs" JSONB NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "JobSearchCache_pkey" PRIMARY KEY ("cacheKey")
);

-- CreateIndex
CREATE INDEX "JobSearchCache_expiresAt_idx" ON "JobSearchCache"("expiresAt");
