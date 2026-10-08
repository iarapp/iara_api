/*
  Remove Member.role: ser coordenador passa a ser definido apenas pela
  existência de um registro em Coordinator. Os valores atuais da coluna
  são descartados.
*/
-- AlterTable
ALTER TABLE "Member" DROP COLUMN "role";
