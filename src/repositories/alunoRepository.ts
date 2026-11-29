import { prisma } from "../lib/prisma";
import type { Prisma } from "../generated/prisma/client";

// Acesso à tabela "alunos" (AlunoRepository.java).
export const alunoRepository = {
  listar() {
    return prisma.aluno.findMany({ include: { agenda: true }, orderBy: { id: "asc" } });
  },

  listarAtivos() {
    return prisma.aluno.findMany({ where: { ativo: true }, include: { agenda: true }, orderBy: { id: "asc" } });
  },

  buscarPorId(id: number) {
    return prisma.aluno.findUnique({ where: { id } });
  },

  existePorCpf(cpf: string) {
    return prisma.aluno.count({ where: { cpf } }).then((total) => total > 0);
  },

  existeOutroComCpf(cpf: string, idIgnorado: number) {
    return prisma.aluno.count({ where: { cpf, NOT: { id: idIgnorado } } }).then((total) => total > 0);
  },

  criar(dados: Prisma.AlunoCreateInput) {
    return prisma.aluno.create({ data: dados });
  },

  atualizar(id: number, dados: Prisma.AlunoUpdateInput) {
    return prisma.aluno.update({ where: { id }, data: dados });
  },
};
