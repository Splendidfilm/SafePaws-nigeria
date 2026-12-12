-- AlterEnum: Rename PetType to Species
ALTER TYPE "PetType" RENAME TO "Species";

-- AlterEnum: Add new species values
ALTER TYPE "Species" ADD VALUE 'GOAT';
ALTER TYPE "Species" ADD VALUE 'SHEEP';
ALTER TYPE "Species" ADD VALUE 'CATTLE';
ALTER TYPE "Species" ADD VALUE 'PIG';
ALTER TYPE "Species" ADD VALUE 'POULTRY';
ALTER TYPE "Species" ADD VALUE 'HORSE';
ALTER TYPE "Species" ADD VALUE 'FISH';

-- CreateEnum: Sex
CREATE TYPE "Sex" AS ENUM ('MALE', 'FEMALE', 'UNKNOWN');

-- CreateEnum: AcquisitionMethod
CREATE TYPE "AcquisitionMethod" AS ENUM ('BORN_ON_FARM', 'PURCHASED', 'ADOPTED', 'RESCUED', 'GIFTED', 'OTHER');

-- CreateEnum: AnimalStatus
CREATE TYPE "AnimalStatus" AS ENUM ('ACTIVE', 'SOLD', 'DECEASED', 'TRANSFERRED', 'LOST');

-- Rename Table: Pet to Animal
ALTER TABLE "Pet" RENAME TO "Animal";

-- Rename Primary Key & Indexes on Animal
ALTER TABLE "Animal" RENAME CONSTRAINT "Pet_pkey" TO "Animal_pkey";
ALTER INDEX IF EXISTS "Pet_userId_createdAt_idx" RENAME TO "Animal_userId_createdAt_idx";

-- Rename Column: type to species
ALTER TABLE "Animal" RENAME COLUMN "type" TO "species";

-- Add New Columns to Animal
ALTER TABLE "Animal" ADD COLUMN "groupId" TEXT;
ALTER TABLE "Animal" ADD COLUMN "sex" "Sex";
ALTER TABLE "Animal" ADD COLUMN "colour" TEXT;
ALTER TABLE "Animal" ADD COLUMN "microchipId" TEXT;
ALTER TABLE "Animal" ADD COLUMN "earTagNumber" TEXT;
ALTER TABLE "Animal" ADD COLUMN "legBandNumber" TEXT;
ALTER TABLE "Animal" ADD COLUMN "tattooNumber" TEXT;
ALTER TABLE "Animal" ADD COLUMN "registrationNumber" TEXT;
ALTER TABLE "Animal" ADD COLUMN "acquisitionMethod" "AcquisitionMethod";
ALTER TABLE "Animal" ADD COLUMN "acquisitionDate" TIMESTAMP(3);
ALTER TABLE "Animal" ADD COLUMN "acquisitionSource" TEXT;
ALTER TABLE "Animal" ADD COLUMN "status" "AnimalStatus" NOT NULL DEFAULT 'ACTIVE';
ALTER TABLE "Animal" ADD COLUMN "statusDate" TIMESTAMP(3);
ALTER TABLE "Animal" ADD COLUMN "statusNotes" TEXT;

-- CreateTable: AnimalGroup
CREATE TABLE "AnimalGroup" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AnimalGroup_pkey" PRIMARY KEY ("id")
);

-- Indexes for AnimalGroup
CREATE INDEX "AnimalGroup_userId_createdAt_idx" ON "AnimalGroup"("userId", "createdAt");

-- Indexes for Animal
CREATE INDEX "Animal_groupId_idx" ON "Animal"("groupId");
CREATE INDEX "Animal_status_idx" ON "Animal"("status");

-- Update Foreign Key for Animal -> User
ALTER TABLE "Animal" DROP CONSTRAINT IF EXISTS "Pet_userId_fkey";
ALTER TABLE "Animal" ADD CONSTRAINT "Animal_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Foreign Key for Animal -> AnimalGroup
ALTER TABLE "Animal" ADD CONSTRAINT "Animal_groupId_fkey" FOREIGN KEY ("groupId") REFERENCES "AnimalGroup"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Foreign Key for AnimalGroup -> User
ALTER TABLE "AnimalGroup" ADD CONSTRAINT "AnimalGroup_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Update Vaccination table
ALTER TABLE "Vaccination" DROP CONSTRAINT IF EXISTS "Vaccination_petId_fkey";
DROP INDEX IF EXISTS "Vaccination_petId_dateAdministered_idx";
ALTER TABLE "Vaccination" RENAME COLUMN "petId" TO "animalId";
CREATE INDEX "Vaccination_animalId_dateAdministered_idx" ON "Vaccination"("animalId", "dateAdministered");
ALTER TABLE "Vaccination" ADD CONSTRAINT "Vaccination_animalId_fkey" FOREIGN KEY ("animalId") REFERENCES "Animal"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Update Booking table
ALTER TABLE "Booking" DROP CONSTRAINT IF EXISTS "Booking_petId_fkey";
ALTER TABLE "Booking" RENAME COLUMN "petId" TO "animalId";
ALTER TABLE "Booking" ADD CONSTRAINT "Booking_animalId_fkey" FOREIGN KEY ("animalId") REFERENCES "Animal"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
