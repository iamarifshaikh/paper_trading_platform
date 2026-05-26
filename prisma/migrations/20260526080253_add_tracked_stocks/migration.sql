-- CreateTable
CREATE TABLE "tracked_stocks" (
    "symbol" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "exchange" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tracked_stocks_pkey" PRIMARY KEY ("symbol")
);
