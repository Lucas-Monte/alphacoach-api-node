import { BusinessError } from "../errors/AppError";
import type { StatusParcela } from "../types/enums";

// Regras que ficavam na entidade Parcela.java. Cada função recebe o estado
// atual e devolve o novo status (ou lança BusinessError).

interface EstadoParcela {
  statusParcela: StatusParcela;
  vencimentoParcela: Date;
}

export function estaEmAberto(parcela: { statusParcela: StatusParcela }): boolean {
  return parcela.statusParcela !== "PAGA" && parcela.statusParcela !== "CANCELADA";
}

export function estaVencida(parcela: EstadoParcela, hoje: Date): boolean {
  return estaEmAberto(parcela) && parcela.vencimentoParcela < hoje;
}

export function pagar(parcela: EstadoParcela): StatusParcela {
  if (parcela.statusParcela === "PAGA") throw new BusinessError("Parcela já está paga");
  if (!estaEmAberto(parcela)) throw new BusinessError("Parcela cancelada não pode ser paga");
  return "PAGA";
}

export function estornarPagamento(parcela: EstadoParcela, hoje: Date): StatusParcela {
  if (parcela.statusParcela !== "PAGA") {
    throw new BusinessError("Apenas parcelas pagas podem ser estornadas");
  }
  return parcela.vencimentoParcela < hoje ? "ATRASADA" : "EM_DIA";
}

export function alterarVencimento(parcela: EstadoParcela, novoVencimento: Date | undefined, hoje: Date) {
  if (!novoVencimento) throw new BusinessError("O novo vencimento é obrigatório");
  if (!estaEmAberto(parcela)) {
    throw new BusinessError("Só é possível alterar o vencimento de parcela em aberto");
  }
  const statusParcela: StatusParcela = novoVencimento < hoje ? "ATRASADA" : "EM_DIA";
  return { vencimentoParcela: novoVencimento, statusParcela };
}

export function atualizarStatusPorVencimento(parcela: EstadoParcela, hoje: Date): StatusParcela {
  if (parcela.statusParcela === "EM_DIA" && estaVencida(parcela, hoje)) return "ATRASADA";
  return parcela.statusParcela;
}

export function cancelar(parcela: { statusParcela: StatusParcela }): StatusParcela {
  if (parcela.statusParcela === "CANCELADA") throw new BusinessError("Parcela ja cancelada.");
  if (parcela.statusParcela === "PAGA") {
    throw new BusinessError("Parcela com pagamento não pode ser cancelada. Estorne os pagamentos antes.");
  }
  return "CANCELADA";
}
