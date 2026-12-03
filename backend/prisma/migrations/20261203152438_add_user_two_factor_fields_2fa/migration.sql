-- AlterTable
ALTER TABLE "User" ADD COLUMN     "twoFactorAttempts" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "twoFactorCode" TEXT,
ADD COLUMN     "twoFactorExpiresAt" TIMESTAMP(3);
