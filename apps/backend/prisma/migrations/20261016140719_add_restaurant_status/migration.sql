/*
  Warnings:

  - Made the column `ownerId` on table `Restaurant` required. This step will fail if there are existing NULL values in that column.

*/
-- CreateEnum
CREATE TYPE "RestaurantStatus" AS ENUM ('PENDING', 'APPROVED', 'SUSPENDED', 'REJECTED');

-- Backfill existing restaurants with an owner
UPDATE "Restaurant"
SET "ownerId" = '7itIX8N8kp0rzTn9y05BD9rEyON9W1Ei'
WHERE "ownerId" IS NULL;

-- DropForeignKey
ALTER TABLE "Restaurant" DROP CONSTRAINT "Restaurant_ownerId_fkey";

-- AlterTable
ALTER TABLE "Restaurant"
ADD COLUMN "status" "RestaurantStatus" NOT NULL DEFAULT 'PENDING',
ALTER COLUMN "ownerId" SET NOT NULL;

-- AddForeignKey
ALTER TABLE "Restaurant"
ADD CONSTRAINT "Restaurant_ownerId_fkey"
FOREIGN KEY ("ownerId") REFERENCES "User"("id")
ON DELETE CASCADE
ON UPDATE CASCADE;