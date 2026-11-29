import { BusinessError } from "../errors/AppError";

// Regras que ficavam na entidade Treinos.java (mensagens mantidas como no original).
export function validarAtivacaoTreino(status: boolean) {
  if (status) throw new BusinessError("Treino ja etá ativo");
}

export function validarDesativacaoTreino(status: boolean) {
  if (!status) throw new BusinessError("Treino ja etá desativado");
}
