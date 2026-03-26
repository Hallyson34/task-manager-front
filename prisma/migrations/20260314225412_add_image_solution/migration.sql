-- AlterTable
ALTER TABLE "cars" ADD COLUMN     "imagePaths" TEXT[],
ADD COLUMN     "imageThumbnailPaths" TEXT[];

-- AlterTable
ALTER TABLE "motorcycles" ADD COLUMN     "imagePaths" TEXT[],
ADD COLUMN     "imageThumbnailPaths" TEXT[];
