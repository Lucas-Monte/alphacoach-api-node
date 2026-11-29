import { BusinessError } from "../errors/AppError";

// Regras que ficavam na entidade Exercicios.java.

export function validarDesativacaoExercicio(ativo: boolean) {
  if (!ativo) throw new BusinessError("Exercício já está desativado!");
}

export function validarAtivacaoExercicio(ativo: boolean) {
  if (ativo) throw new BusinessError("Exercício já está ativo!");
}

// Igual ao validarLink() do Java: link vazio ou sem http/https e domínio
// não é gravado (devolve false); texto com caracteres que não podem existir
// em uma URL gera erro 400 "URL com formato inválido".
export function validarLink(url: string | undefined | null): boolean {
  if (!url || url.trim() === "") return false;
  if (/[\s<>"{}|\\^`]/.test(url)) throw new BusinessError("URL com formato inválido");
  try {
    const endereco = new URL(url);
    return (endereco.protocol === "http:" || endereco.protocol === "https:") && endereco.hostname !== "";
  } catch {
    return false;
  }
}
