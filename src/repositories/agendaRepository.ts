import { prisma } from "../lib/prisma";
import type { Prisma } from "../generated/prisma/client";

// Acesso à tabela "agenda_aluno" (AgendaTreinoRepository.java).
export const agendaRepository = {
  listar() {
    return prisma.agendaTreino.findMany({ include: { aluno: true }, orderBy: { id: "asc" } });
  },

  buscarPorId(id: number) {
    return prisma.agendaTreino.findUnique({ where: { id } });
  },

  existe(alunoId: number, data: Date) {
    return prisma.agendaTreino.count({ where: { alunoId, data } }).then((total) => total > 0);
  },

  criar(dados: Prisma.AgendaTreinoUncheckedCreateInput) {
    return prisma.agendaTreino.create({ data: dados });
  },

  atualizar(id: number, dados: Prisma.AgendaTreinoUncheckedUpdateInput) {
    return prisma.agendaTreino.update({ where: { id }, data: dados });
  },

  remover(id: number) {
    return prisma.agendaTreino.delete({ where: { id } });
  },
};
