import { prisma } from "../lib/prisma";
import type { Prisma, StatusMatricula } from "../generated/prisma/client";

// A listagem traz o plano, o aluno e as parcelas de cada matrícula,
// como o Spring fazia ao serializar a entidade Matricula.
const completa = { plano: true, aluno: { include: { agenda: true } }, parcelas: true } as const;

// Acesso à tabela "matricula" (MatriculaRepository.java).
export const matriculaRepository = {
  listarTodas() {
    return prisma.matricula.findMany({ include: completa, orderBy: { id: "asc" } });
  },

  listarPorStatus(statusMatricula: StatusMatricula) {
    return prisma.matricula.findMany({ where: { statusMatricula }, include: completa, orderBy: { id: "asc" } });
  },

  buscarPorId(id: number) {
    return prisma.matricula.findUnique({ where: { id }, include: { parcelas: true } });
  },

  existeAtiva(alunoId: number, planoId: number) {
    return prisma.matricula
      .count({ where: { alunoId, planoId, statusMatricula: "ATIVO" } })
      .then((total) => total > 0);
  },

  // Cria a matrícula e as parcelas em uma única operação (nested write).
  criarComParcelas(dados: Prisma.MatriculaUncheckedCreateInput) {
    return prisma.matricula.create({ data: dados });
  },

  atualizarAluno(id: number, alunoId: number) {
    return prisma.matricula.update({ where: { id }, data: { alunoId } });
  },

  // Cancela a matrícula e as parcelas em aberto na mesma transação.
  cancelar(id: number, idsParcelas: number[]) {
    return prisma.$transaction(async (tx) => {
      await tx.parcela.updateMany({ where: { id: { in: idsParcelas } }, data: { statusParcela: "CANCELADA" } });
      return tx.matricula.update({ where: { id }, data: { statusMatricula: "CANCELADO" } });
    });
  },
};
