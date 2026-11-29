import { prisma } from "../lib/prisma";
import type { Prisma } from "../generated/prisma/client";

const completo = { aluno: { include: { agenda: true } }, exercicios: { include: { exercicio: true } } } as const;

// Acesso à tabela "treinos" (TreinosRepository.java).
export const treinoRepository = {
  listar() {
    return prisma.treino.findMany({ include: completo, orderBy: { id: "asc" } });
  },

  buscarPorId(id: number) {
    return prisma.treino.findUnique({ where: { id }, include: completo });
  },

  criar(dados: Prisma.TreinoUncheckedCreateInput) {
    return prisma.treino.create({ data: dados, include: completo });
  },

  atualizar(id: number, dados: Prisma.TreinoUncheckedUpdateInput) {
    return prisma.treino.update({ where: { id }, data: dados, include: completo });
  },
};
