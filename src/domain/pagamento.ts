import type { Prisma } from "../generated/prisma/client";
import { BusinessError } from "../errors/AppError";

// Regra de PagamentoAluno.adicionarPagamentoParcela(): o valor pago precisa
// ser exatamente o valor da parcela.
export function validarValorDoPagamento(valorParcela: Prisma.Decimal, valorPagamento: Prisma.Decimal) {
  if (!valorParcela.equals(valorPagamento)) {
    throw new BusinessError(
      `O valor da parcela (${valorParcela.toFixed(2)}) é diferente do valor disponível do pagamento (${valorPagamento.toFixed(2)}).`,
    );
  }
}

// Regra de PagamentoAluno.alterarDados(): com parcelas vinculadas não pode
// trocar o aluno nem o valor.
export function validarAlteracaoPagamento(mudaAluno: boolean, mudaValor: boolean, possuiParcelas: boolean) {
  if ((mudaAluno || mudaValor) && possuiParcelas) {
    throw new BusinessError(
      "Pagamento com parcelas vinculadas não pode mudar de aluno ou valor. Estorne e lance novamente.",
    );
  }
}
