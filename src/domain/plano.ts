import { Prisma } from "../generated/prisma/client";
import { BusinessError } from "../errors/AppError";

// Regras que ficavam na entidade Planos.java.

// Divide o valor total do plano em N parcelas com 2 casas decimais,
// arredondando para baixo, e soma o que sobrar na última parcela.
// Ex.: 100,00 em 3x -> 33,33 + 33,33 + 33,34
export function gerarParcelas(valorTotal: Prisma.Decimal, quantidade: number): Prisma.Decimal[] {
  const valorParcela = valorTotal.dividedBy(quantidade).toDecimalPlaces(2, Prisma.Decimal.ROUND_DOWN);
  const resto = valorTotal.minus(valorParcela.times(quantidade));
  const parcelas = Array.from({ length: quantidade }, () => valorParcela);
  parcelas[quantidade - 1] = parcelas[quantidade - 1].plus(resto);
  return parcelas;
}

export function validarAtivacaoPlano(ativo: boolean) {
  if (ativo) throw new BusinessError("Plano ja está ativo");
}

// Desativar não afeta as matrículas existentes, só impede novas.
export function validarDesativacaoPlano(ativo: boolean) {
  if (!ativo) throw new BusinessError("Plano ja está desativado");
}
