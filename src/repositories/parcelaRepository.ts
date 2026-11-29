import { prisma } from "../lib/prisma";
import type { Prisma } from "../generated/prisma/client";

// Acesso à tabela "parcela" (ParcelaRepository.java).
export const parcelaRepository = {
  buscarPorId(id: number) {
    return prisma.parcela.findUnique({ where: { id } });
  },

  atualizar(id: number, dados: Prisma.ParcelaUpdateInput) {
    return prisma.parcela.update({ where: { id }, data: dados });
  },
};
