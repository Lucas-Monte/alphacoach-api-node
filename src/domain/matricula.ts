import { BusinessError } from "../errors/AppError";
import type { StatusMatricula, StatusParcela } from "../types/enums";
import { cancelar, estaEmAberto } from "./parcela";

// Regra de Matricula.cancelarMatricula(): muda o status para CANCELADO e
// cancela as parcelas que ainda estão em aberto. Devolve os ids das parcelas
// que precisam ser canceladas.
export function cancelarMatricula(
  statusMatricula: StatusMatricula,
  parcelas: { id: number; statusParcela: StatusParcela }[],
): number[] {
  if (statusMatricula === "CANCELADO") throw new BusinessError("Matricula ja cancelada");
  return parcelas
    .filter((parcela) => estaEmAberto(parcela))
    .map((parcela) => {
      cancelar(parcela);
      return parcela.id;
    });
}
