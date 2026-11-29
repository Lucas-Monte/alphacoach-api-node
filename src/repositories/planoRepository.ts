import { prisma } from "../lib/prisma";
import type { Prisma } from "../generated/prisma/client";

// Acesso à tabela "planos" (PlanosRepository.java).
export const planoRepository = {
  listar() {
    return prisma.plano.findMany({ orderBy: { id: "asc" } });
  },

  buscarPorId(id: number) {
    return prisma.plano.findUnique({ where: { id } });
  },

  criar(dados: Prisma.PlanoCreateInput) {
    return prisma.plano.create({ data: dados });
  },

  atualizar(id: number, dados: Prisma.PlanoUpdateInput) {
    return prisma.plano.update({ where: { id }, data: dados });
  },
};
