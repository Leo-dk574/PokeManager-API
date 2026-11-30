/*
  Warnings:

  - A unique constraint covering the columns `[email]` on the table `Trainer` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `email` to the `Trainer` table without a default value. This is not possible if the table is not empty.
  - Added the required column `senha` to the `Trainer` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "Role" AS ENUM ('TRAINER', 'GYM_LEADER');

-- AlterTable
ALTER TABLE "Trainer" ADD COLUMN     "cidade" TEXT,
ADD COLUMN     "email" TEXT NOT NULL,
ADD COLUMN     "role" "Role" NOT NULL DEFAULT 'TRAINER',
ADD COLUMN     "senha" TEXT NOT NULL;

-- CreateTable
CREATE TABLE "pokemons" (
    "id" UUID NOT NULL,
    "nome" VARCHAR(150) NOT NULL,
    "tipos" TEXT[],
    "nivel" INTEGER NOT NULL,
    "hp" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pokemons_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Trainer_email_key" ON "Trainer"("email");
