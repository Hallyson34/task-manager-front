-- AlterTable
ALTER TABLE "cars" ADD COLUMN "name" VARCHAR(255);

UPDATE "cars"
SET "name" = TRIM(
  REGEXP_REPLACE(
    CONCAT_WS(' ', "brand", "model", NULLIF(TRIM("version"), '')),
    '\s+',
    ' ',
    'g'
  )
)
WHERE "name" IS NULL;

ALTER TABLE "cars" ALTER COLUMN "name" SET NOT NULL;
