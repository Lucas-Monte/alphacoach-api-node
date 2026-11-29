import type { Response } from "express";

// Lista vazia -> 204 No Content (como os controllers do Java faziam em
// /alunos, /alunos/todos, /matricula, /matricula/todos e /exercicios).
export function listaOuSemConteudo(res: Response, lista: unknown[]) {
  if (lista.length === 0) return res.status(204).end();
  return res.status(200).json(lista);
}

// 201 Created com o cabeçalho Location apontando para o novo registro.
export function criado(res: Response, local: string, corpo: unknown) {
  return res.status(201).location(local).json(corpo);
}
