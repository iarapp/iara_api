/*
  Alinha o banco ao schema.prisma (a migration init ficou defasada).

  - Member.entryAt é renomeado para entryYear, preservando os dados.
  - Project.category é removido: o campo não existe mais no schema.
  - Project.researchId é obrigatório e não tem valor padrão. Em um banco com
    projetos já cadastrados, esta migration falha: vincule cada projeto a uma
    pesquisa antes (ou ajuste este SQL) e aplique de novo.
*/
-- AlterTable
ALTER TABLE "Member" RENAME COLUMN "entryAt" TO "entryYear";
ALTER TABLE "Member" ALTER COLUMN "role" DROP NOT NULL,
ALTER COLUMN "linkedin" DROP NOT NULL,
ALTER COLUMN "lattes" DROP NOT NULL;

-- AlterTable
ALTER TABLE "Project" DROP COLUMN "category",
ADD COLUMN     "researchId" INTEGER NOT NULL,
ALTER COLUMN "featured" SET DEFAULT false;

-- AddForeignKey
ALTER TABLE "Project" ADD CONSTRAINT "Project_researchId_fkey" FOREIGN KEY ("researchId") REFERENCES "Research"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
