import { prisma } from "../lib/prisma";
import type { Prisma } from "../generated/prisma/client";

const completo = { aluno: true, pagamentoParcelas: { include: { parcela: true } } } as const;

// Acesso às tabelas "pagamento_aluno" e "pagamento_parcela"
// (PagamentoAlunoRepository.java e PagamentoParcelaRepository.java).
export const pagamentoRepository = {
  listar() {
    return prisma.pagamentoAluno.findMany({ include: completo, orderBy: { id: "asc" } });
  },

  buscarPorId(id: number) {
    return prisma.pagamentoAluno.findUnique({ where: { id }, include: completo });
  },

  buscarItemPorParcela(parcelaId: number) {
    return prisma.pagamentoParcela.findFirst({ where: { parcelaId } });
  },

  // Grava o pagamento, o vínculo com a parcela e marca a parcela como PAGA,
  // tudo na mesma transação.
  criarComParcela(
    dados: { alunoId: number; dataPagamento: Date; valorPagamento: Prisma.Decimal; formaPagamento: Prisma.PagamentoAlunoCreateInput["formaPagamento"] },
    parcelaId: number,
    valorAplicado: Prisma.Decimal,
  ) {
    return prisma.$transaction(async (tx) => {
      const pagamento = await tx.pagamentoAluno.create({
        data: { ...dados, pagamentoParcelas: { create: { parcelaId, valorAplicado } } },
      });
      await tx.parcela.update({ where: { id: parcelaId }, data: { statusParcela: "PAGA" } });
      return pagamento;
    });
  },

  atualizar(id: number, dados: Prisma.PagamentoAlunoUncheckedUpdateInput) {
    return prisma.pagamentoAluno.update({ where: { id }, data: dados });
  },

  // Estorna as parcelas (novo status calculado no service) e apaga o pagamento.
  removerComEstorno(id: number, estornos: { parcelaId: number; status: "EM_DIA" | "ATRASADA" }[]) {
    return prisma.$transaction(async (tx) => {
      for (const item of estornos) {
        await tx.parcela.update({ where: { id: item.parcelaId }, data: { statusParcela: item.status } });
      }
      await tx.pagamentoAluno.delete({ where: { id } });
    });
  },

  // Remove um item do pagamento, estorna a parcela e, se o pagamento ficar
  // sem itens, apaga o pagamento.
  removerItem(pagamentoId: number, itemId: number, parcelaId: number, status: "EM_DIA" | "ATRASADA", apagarPagamento: boolean) {
    return prisma.$transaction(async (tx) => {
      await tx.parcela.update({ where: { id: parcelaId }, data: { statusParcela: status } });
      await tx.pagamentoParcela.delete({ where: { id: itemId } });
      if (apagarPagamento) await tx.pagamentoAluno.delete({ where: { id: pagamentoId } });
    });
  },
};
