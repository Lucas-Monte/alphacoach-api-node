-- CreateEnum
CREATE TYPE "TipoAluno" AS ENUM ('ONLINE', 'PRESENCIAL');

-- CreateEnum
CREATE TYPE "TipoPlano" AS ENUM ('MENSAL', 'TRIMESTRAL', 'SEMESTRAL', 'ANUAL', 'PERSONALIZADO');

-- CreateEnum
CREATE TYPE "StatusMatricula" AS ENUM ('ATIVO', 'CANCELADO', 'VENCIDO');

-- CreateEnum
CREATE TYPE "StatusParcela" AS ENUM ('PAGA', 'ATRASADA', 'EM_DIA', 'CANCELADA');

-- CreateEnum
CREATE TYPE "FormaPagamento" AS ENUM ('DINHEIRO', 'CREDITO', 'DEBITO', 'PIX', 'BOLETO');

-- CreateEnum
CREATE TYPE "TipoUsuario" AS ENUM ('PROFESSOR', 'ALUNO');

-- CreateTable
CREATE TABLE "users" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "cpf" TEXT,
    "type" "TipoUsuario",

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "alunos" (
    "id" SERIAL NOT NULL,
    "nome" VARCHAR(100) NOT NULL,
    "email" VARCHAR(100),
    "cpf" VARCHAR(15),
    "data_nascimento" DATE NOT NULL,
    "endereco" VARCHAR(500),
    "tipo_aluno" "TipoAluno" NOT NULL,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "telefone" TEXT,
    "objetivo" VARCHAR(100),
    "anamnese" VARCHAR(500),

    CONSTRAINT "alunos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "planos" (
    "id" SERIAL NOT NULL,
    "descricao" VARCHAR(100) NOT NULL,
    "valor" DECIMAL(10,2) NOT NULL,
    "duracao_meses" INTEGER NOT NULL,
    "tipo_plano" "TipoPlano",
    "ativo" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "planos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "matricula" (
    "id" SERIAL NOT NULL,
    "plano_id" INTEGER NOT NULL,
    "aluno_id" INTEGER NOT NULL,
    "status_matricula" "StatusMatricula" NOT NULL,
    "data_inicio" DATE NOT NULL,

    CONSTRAINT "matricula_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "parcela" (
    "id" SERIAL NOT NULL,
    "status_parcela" "StatusParcela" NOT NULL,
    "competencia" DATE NOT NULL,
    "matricula_id" INTEGER NOT NULL,
    "numero_parcela" INTEGER NOT NULL,
    "vencimento_parcela" DATE NOT NULL,
    "valor_parcela" DECIMAL(10,2) NOT NULL,

    CONSTRAINT "parcela_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pagamento_aluno" (
    "id" SERIAL NOT NULL,
    "aluno_id" INTEGER NOT NULL,
    "data_pagamento" DATE NOT NULL,
    "valor_pagamento" DECIMAL(10,2),
    "forma_pagamento" "FormaPagamento",

    CONSTRAINT "pagamento_aluno_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pagamento_parcela" (
    "id" SERIAL NOT NULL,
    "parcela_id" INTEGER NOT NULL,
    "pagamento_id" INTEGER NOT NULL,
    "valor_aplicado" DECIMAL(10,2),

    CONSTRAINT "pagamento_parcela_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "exercicios" (
    "id" SERIAL NOT NULL,
    "nome" VARCHAR(50) NOT NULL,
    "descricao" VARCHAR(200),
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "link_video" VARCHAR(500),

    CONSTRAINT "exercicios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "treinos" (
    "id" SERIAL NOT NULL,
    "nome" VARCHAR(100),
    "aluno_id" INTEGER NOT NULL,
    "data_criacao" DATE,
    "status" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "treinos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "exercicio_treino" (
    "id" SERIAL NOT NULL,
    "treino_id" INTEGER NOT NULL,
    "exercicio_id" INTEGER NOT NULL,
    "potencia" REAL,
    "intensidade" REAL,
    "series" INTEGER,
    "repeticoes" INTEGER,
    "carga" VARCHAR(100),
    "tempo_descanso" INTEGER,
    "status" BOOLEAN,
    "observacao" TEXT,

    CONSTRAINT "exercicio_treino_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "agenda_aluno" (
    "id" SERIAL NOT NULL,
    "aluno_id" INTEGER NOT NULL,
    "data" TIMESTAMP(3) NOT NULL,
    "check_in" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "agenda_aluno_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "alunos_cpf_key" ON "alunos"("cpf");

-- AddForeignKey
ALTER TABLE "matricula" ADD CONSTRAINT "matricula_plano_id_fkey" FOREIGN KEY ("plano_id") REFERENCES "planos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "matricula" ADD CONSTRAINT "matricula_aluno_id_fkey" FOREIGN KEY ("aluno_id") REFERENCES "alunos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "parcela" ADD CONSTRAINT "parcela_matricula_id_fkey" FOREIGN KEY ("matricula_id") REFERENCES "matricula"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pagamento_aluno" ADD CONSTRAINT "pagamento_aluno_aluno_id_fkey" FOREIGN KEY ("aluno_id") REFERENCES "alunos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pagamento_parcela" ADD CONSTRAINT "pagamento_parcela_parcela_id_fkey" FOREIGN KEY ("parcela_id") REFERENCES "parcela"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pagamento_parcela" ADD CONSTRAINT "pagamento_parcela_pagamento_id_fkey" FOREIGN KEY ("pagamento_id") REFERENCES "pagamento_aluno"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "treinos" ADD CONSTRAINT "treinos_aluno_id_fkey" FOREIGN KEY ("aluno_id") REFERENCES "alunos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exercicio_treino" ADD CONSTRAINT "exercicio_treino_treino_id_fkey" FOREIGN KEY ("treino_id") REFERENCES "treinos"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exercicio_treino" ADD CONSTRAINT "exercicio_treino_exercicio_id_fkey" FOREIGN KEY ("exercicio_id") REFERENCES "exercicios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "agenda_aluno" ADD CONSTRAINT "agenda_aluno_aluno_id_fkey" FOREIGN KEY ("aluno_id") REFERENCES "alunos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
