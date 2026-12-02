/*
  Warnings:

  - You are about to drop the `advance_reasons` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `financialCategoryId` to the `employee_advances` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "employee_advances" DROP CONSTRAINT "employee_advances_reasonId_fkey";

-- AlterTable
ALTER TABLE "employee_advances" ADD COLUMN     "financialCategoryId" TEXT NOT NULL;

-- DropTable
DROP TABLE "advance_reasons";

-- AddForeignKey
ALTER TABLE "employee_advances" ADD CONSTRAINT "employee_advances_financialCategoryId_fkey" FOREIGN KEY ("financialCategoryId") REFERENCES "financial_categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
