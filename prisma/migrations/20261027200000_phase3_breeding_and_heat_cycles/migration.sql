-- AlterTable: Animal (add sireId, damId)
ALTER TABLE "Animal" ADD COLUMN IF NOT EXISTS "sireId" TEXT;
ALTER TABLE "Animal" ADD COLUMN IF NOT EXISTS "damId" TEXT;

-- CreateEnum: HeatStatus
CREATE TYPE "HeatStatus" AS ENUM ('ACTIVE', 'MATED', 'PASSED');

-- CreateEnum: BreedingMethod
CREATE TYPE "BreedingMethod" AS ENUM ('NATURAL', 'ARTIFICIAL_INSEMINATION');

-- CreateEnum: PregnancyStatus
CREATE TYPE "PregnancyStatus" AS ENUM ('PENDING', 'CONFIRMED_PREGNANT', 'NOT_PREGNANT', 'DELIVERED', 'ABORTED');

-- CreateTable: HeatLog
CREATE TABLE IF NOT EXISTS "HeatLog" (
    "id" TEXT NOT NULL,
    "animalId" TEXT NOT NULL,
    "startDate" TIMESTAMP(3) NOT NULL,
    "endDate" TIMESTAMP(3),
    "signsObserved" TEXT,
    "nextExpectedHeat" TIMESTAMP(3),
    "status" "HeatStatus" NOT NULL DEFAULT 'ACTIVE',
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "HeatLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable: BreedingRecord
CREATE TABLE IF NOT EXISTS "BreedingRecord" (
    "id" TEXT NOT NULL,
    "damId" TEXT NOT NULL,
    "sireId" TEXT,
    "sireName" TEXT,
    "breedingDate" TIMESTAMP(3) NOT NULL,
    "method" "BreedingMethod" NOT NULL DEFAULT 'NATURAL',
    "technicianName" TEXT,
    "pregnancyStatus" "PregnancyStatus" NOT NULL DEFAULT 'PENDING',
    "gestationDays" INTEGER NOT NULL DEFAULT 63,
    "expectedDeliveryDate" TIMESTAMP(3),
    "actualDeliveryDate" TIMESTAMP(3),
    "costNaira" INTEGER,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BreedingRecord_pkey" PRIMARY KEY ("id")
);

-- CreateTable: BirthRecord
CREATE TABLE IF NOT EXISTS "BirthRecord" (
    "id" TEXT NOT NULL,
    "breedingRecordId" TEXT,
    "damId" TEXT NOT NULL,
    "birthDate" TIMESTAMP(3) NOT NULL,
    "totalBorn" INTEGER NOT NULL DEFAULT 1,
    "bornAlive" INTEGER NOT NULL DEFAULT 1,
    "stillborn" INTEGER NOT NULL DEFAULT 0,
    "malesCount" INTEGER NOT NULL DEFAULT 0,
    "femalesCount" INTEGER NOT NULL DEFAULT 0,
    "deliveryNotes" TEXT,
    "veterinarianName" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BirthRecord_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Animal_sireId_idx" ON "Animal"("sireId");
CREATE INDEX IF NOT EXISTS "Animal_damId_idx" ON "Animal"("damId");
CREATE INDEX IF NOT EXISTS "HeatLog_animalId_startDate_idx" ON "HeatLog"("animalId", "startDate");
CREATE INDEX IF NOT EXISTS "HeatLog_nextExpectedHeat_idx" ON "HeatLog"("nextExpectedHeat");
CREATE INDEX IF NOT EXISTS "BreedingRecord_damId_breedingDate_idx" ON "BreedingRecord"("damId", "breedingDate");
CREATE INDEX IF NOT EXISTS "BreedingRecord_expectedDeliveryDate_idx" ON "BreedingRecord"("expectedDeliveryDate");
CREATE INDEX IF NOT EXISTS "BreedingRecord_pregnancyStatus_idx" ON "BreedingRecord"("pregnancyStatus");
CREATE UNIQUE INDEX IF NOT EXISTS "BirthRecord_breedingRecordId_key" ON "BirthRecord"("breedingRecordId");
CREATE INDEX IF NOT EXISTS "BirthRecord_damId_birthDate_idx" ON "BirthRecord"("damId", "birthDate");

-- AddForeignKey
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'Animal_sireId_fkey') THEN
        ALTER TABLE "Animal" ADD CONSTRAINT "Animal_sireId_fkey" FOREIGN KEY ("sireId") REFERENCES "Animal"("id") ON DELETE SET NULL ON UPDATE CASCADE;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'Animal_damId_fkey') THEN
        ALTER TABLE "Animal" ADD CONSTRAINT "Animal_damId_fkey" FOREIGN KEY ("damId") REFERENCES "Animal"("id") ON DELETE SET NULL ON UPDATE CASCADE;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'HeatLog_animalId_fkey') THEN
        ALTER TABLE "HeatLog" ADD CONSTRAINT "HeatLog_animalId_fkey" FOREIGN KEY ("animalId") REFERENCES "Animal"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'BreedingRecord_damId_fkey') THEN
        ALTER TABLE "BreedingRecord" ADD CONSTRAINT "BreedingRecord_damId_fkey" FOREIGN KEY ("damId") REFERENCES "Animal"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'BreedingRecord_sireId_fkey') THEN
        ALTER TABLE "BreedingRecord" ADD CONSTRAINT "BreedingRecord_sireId_fkey" FOREIGN KEY ("sireId") REFERENCES "Animal"("id") ON DELETE SET NULL ON UPDATE CASCADE;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'BirthRecord_breedingRecordId_fkey') THEN
        ALTER TABLE "BirthRecord" ADD CONSTRAINT "BirthRecord_breedingRecordId_fkey" FOREIGN KEY ("breedingRecordId") REFERENCES "BreedingRecord"("id") ON DELETE SET NULL ON UPDATE CASCADE;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'BirthRecord_damId_fkey') THEN
        ALTER TABLE "BirthRecord" ADD CONSTRAINT "BirthRecord_damId_fkey" FOREIGN KEY ("damId") REFERENCES "Animal"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;
