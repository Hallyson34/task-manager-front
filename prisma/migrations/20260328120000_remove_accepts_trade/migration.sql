-- Remove coluna não usada (aceita troca)
ALTER TABLE "cars" DROP COLUMN IF EXISTS "acceptsTrade";
ALTER TABLE "motorcycles" DROP COLUMN IF EXISTS "acceptsTrade";
