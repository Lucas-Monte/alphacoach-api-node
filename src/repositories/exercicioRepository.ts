import { prisma } from "../lib/prisma";
import type { Prisma } from "../generated/prisma/client";

// Acesso às tabelas "exercicios" e "exercicio_treino"
// (ExerciciosRepository.java e ExercicioTreinoRepository.java).
export const exercicioRepository = {
  listar() {
    return prisma.exercicio.findMany({ orderBy: { id: "asc" } });
  },

  listarAtivos() {
    return prisma.exercicio.findMany({ where: { ativo: true }, orderBy: { id: "asc" } });
  },

  buscarPorId(id: number) {
    return prisma.exercicio.findUnique({ where: { id } });
  },

  existePorNome(nome: string) {
    return prisma.exercicio.count({ where: { nome } }).then((total) => total > 0);
  },

  estaEmAlgumTreino(exercicioId: number) {
    return prisma.exercicioTreino.count({ where: { exercicioId } }).then((total) => total > 0);
  },

  criar(dados: Prisma.ExercicioCreateInput) {
    return prisma.exercicio.create({ data: dados });
  },

  atualizar(id: number, dados: Prisma.ExercicioUpdateInput) {
    return prisma.exercicio.update({ where: { id }, data: dados });
  },
};

export const exercicioTreinoRepository = {
  listar() {
    return prisma.exercicioTreino.findMany({ include: { exercicio: true }, orderBy: { id: "asc" } });
  },

  buscarPorId(id: number) {
    return prisma.exercicioTreino.findUnique({ where: { id }, include: { exercicio: true } });
  },

  atualizar(id: number, dados: Prisma.ExercicioTreinoUpdateInput) {
    return prisma.exercicioTreino.update({ where: { id }, data: dados, include: { exercicio: true } });
  },

  remover(id: number) {
    return prisma.exercicioTreino.delete({ where: { id } });
  },
};
