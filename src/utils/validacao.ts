import { AppError } from "../errors/AppError";

// Funções de validação usadas pelos services. Elas fazem o papel das
// anotações @NotEmpty e @NotNull dos DTOs do Java e respondem 400 com a
// mesma mensagem definida lá.

export function textoObrigatorio(valor: unknown, mensagem: string): string {
  if (typeof valor !== "string" || valor.trim() === "") {
    throw new AppError(mensagem, 400);
  }
  return valor;
}

export function textoOpcional(valor: unknown, campo: string): string | undefined {
  if (valor === undefined || valor === null) return undefined;
  if (typeof valor !== "string") throw new AppError(`${campo} deve ser um texto`, 400);
  return valor;
}

export function numeroObrigatorio(valor: unknown, mensagem: string, campo: string): number {
  if (valor === undefined || valor === null || valor === "") {
    throw new AppError(mensagem, 400);
  }
  if (typeof valor !== "number" || !Number.isFinite(valor)) {
    throw new AppError(`${campo} deve ser um número`, 400);
  }
  return valor;
}

export function numeroOpcional(valor: unknown, campo: string): number | undefined {
  if (valor === undefined || valor === null) return undefined;
  if (typeof valor !== "number" || !Number.isFinite(valor)) {
    throw new AppError(`${campo} deve ser um número`, 400);
  }
  return valor;
}

export function inteiroObrigatorio(valor: unknown, mensagem: string, campo: string): number {
  const numero = numeroObrigatorio(valor, mensagem, campo);
  if (!Number.isInteger(numero)) throw new AppError(`${campo} deve ser um número inteiro`, 400);
  return numero;
}

export function inteiroOpcional(valor: unknown, campo: string): number | undefined {
  const numero = numeroOpcional(valor, campo);
  if (numero !== undefined && !Number.isInteger(numero)) {
    throw new AppError(`${campo} deve ser um número inteiro`, 400);
  }
  return numero;
}

export function enumObrigatorio<T extends string>(valor: unknown, opcoes: readonly T[], mensagem: string, campo: string): T {
  if (valor === undefined || valor === null || valor === "") throw new AppError(mensagem, 400);
  return enumOpcional(valor, opcoes, campo)!;
}

export function enumOpcional<T extends string>(valor: unknown, opcoes: readonly T[], campo: string): T | undefined {
  if (valor === undefined || valor === null) return undefined;
  if (typeof valor !== "string" || !opcoes.includes(valor as T)) {
    throw new AppError(`${campo} deve ser um destes valores: ${opcoes.join(", ")}`, 400);
  }
  return valor as T;
}

export function booleanoOpcional(valor: unknown, campo: string): boolean | undefined {
  if (valor === undefined || valor === null) return undefined;
  if (typeof valor !== "boolean") throw new AppError(`${campo} deve ser true ou false`, 400);
  return valor;
}

// O corpo da requisição precisa ser um objeto JSON. Se o cliente esquecer
// o Content-Type: application/json, o express.json() não lê o corpo e ele
// chega como undefined; nesse caso as validações acusam os campos vazios.
export function corpo(valor: unknown): Record<string, unknown> {
  if (valor === undefined || valor === null) return {};
  if (typeof valor !== "object" || Array.isArray(valor)) {
    throw new AppError("O corpo da requisição deve ser um objeto JSON", 400);
  }
  return valor as Record<string, unknown>;
}

// Lê o :id da rota. Em Java, um id que não é número gera 400; aqui também.
export function lerId(valor: unknown, nome = "id"): number {
  const texto = String(valor ?? "");
  const id = Number(texto);
  if (!/^\d+$/.test(texto) || !Number.isSafeInteger(id) || id <= 0) {
    throw new AppError(`O ${nome} "${texto}" não é válido: use um número inteiro positivo`, 400);
  }
  return id;
}
