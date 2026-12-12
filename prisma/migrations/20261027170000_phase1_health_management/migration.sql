-- CreateEnum: TreatmentType
CREATE TYPE "TreatmentType" AS ENUM ('DEWORMING', 'SURGERY', 'INJURY', 'ILLNESS', 'CHECKUP', 'OTHER');

-- AlterTable: Vaccination (add templateId, batchNumber, costNaira, reminderSent)
ALTER TABLE "Vaccination" ADD COLUMN IF NOT EXISTS "templateId" TEXT;
ALTER TABLE "Vaccination" ADD COLUMN IF NOT EXISTS "batchNumber" TEXT;
ALTER TABLE "Vaccination" ADD COLUMN IF NOT EXISTS "costNaira" INTEGER;
ALTER TABLE "Vaccination" ADD COLUMN IF NOT EXISTS "reminderSent" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable: VaccinationTemplate
CREATE TABLE IF NOT EXISTS "VaccinationTemplate" (
    "id" TEXT NOT NULL,
    "species" "Species" NOT NULL,
    "vaccineName" TEXT NOT NULL,
    "description" TEXT,
    "targetDisease" TEXT,
    "recommendedAgeWeeks" INTEGER,
    "intervalMonths" INTEGER,
    "isCore" BOOLEAN NOT NULL DEFAULT true,
    "source" TEXT DEFAULT 'NVRI / Standard Vet Guidelines',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "VaccinationTemplate_pkey" PRIMARY KEY ("id")
);

-- CreateTable: Treatment
CREATE TABLE IF NOT EXISTS "Treatment" (
    "id" TEXT NOT NULL,
    "animalId" TEXT NOT NULL,
    "type" "TreatmentType" NOT NULL,
    "title" TEXT NOT NULL,
    "diagnosis" TEXT,
    "treatmentGiven" TEXT,
    "veterinarianName" TEXT,
    "clinicName" TEXT,
    "costNaira" INTEGER,
    "outcome" TEXT,
    "datePerformed" TIMESTAMP(3) NOT NULL,
    "followUpDate" TIMESTAMP(3),
    "followUpNotes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Treatment_pkey" PRIMARY KEY ("id")
);

-- CreateTable: WeightLog
CREATE TABLE IF NOT EXISTS "WeightLog" (
    "id" TEXT NOT NULL,
    "animalId" TEXT NOT NULL,
    "weightKg" DOUBLE PRECISION NOT NULL,
    "recordedAt" TIMESTAMP(3) NOT NULL,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WeightLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Vaccination_templateId_idx" ON "Vaccination"("templateId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "VaccinationTemplate_species_idx" ON "VaccinationTemplate"("species");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Treatment_animalId_datePerformed_idx" ON "Treatment"("animalId", "datePerformed");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Treatment_followUpDate_idx" ON "Treatment"("followUpDate");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "WeightLog_animalId_recordedAt_idx" ON "WeightLog"("animalId", "recordedAt");

-- AddForeignKey
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'Vaccination_templateId_fkey'
    ) THEN
        ALTER TABLE "Vaccination" ADD CONSTRAINT "Vaccination_templateId_fkey" FOREIGN KEY ("templateId") REFERENCES "VaccinationTemplate"("id") ON DELETE SET NULL ON UPDATE CASCADE;
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'Treatment_animalId_fkey'
    ) THEN
        ALTER TABLE "Treatment" ADD CONSTRAINT "Treatment_animalId_fkey" FOREIGN KEY ("animalId") REFERENCES "Animal"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'WeightLog_animalId_fkey'
    ) THEN
        ALTER TABLE "WeightLog" ADD CONSTRAINT "WeightLog_animalId_fkey" FOREIGN KEY ("animalId") REFERENCES "Animal"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;
