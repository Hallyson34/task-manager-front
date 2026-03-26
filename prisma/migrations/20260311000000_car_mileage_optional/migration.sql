-- AlterTable
-- Quilometragem passa a ser opcional para carros
ALTER TABLE "cars" ALTER COLUMN "mileage" DROP NOT NULL;
