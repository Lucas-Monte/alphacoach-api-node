import type { StatusMatricula } from "./enums";
import type { AlunoJson } from "./alunoTypes";
import type { PlanoJson } from "./planoTypes";
import type { ParcelaJson } from "./parcelaTypes";

// Corpo do POST e do PATCH /matricula (MatriculaRequest.java).
export interface MatriculaRequest {
  planoId: number;
  alunoId: number;
  dataInicio?: string;
}

// Resposta do POST, PATCH e GET /matricula/:id (MatriculaResponse.java).
export interface MatriculaResponse {
  id: number;
  planoId: number;
  alunoId: number;
  statusMatricula: StatusMatricula;
  dataInicio: string | null;
}

// Matrícula completa, como aparece em GET /matricula e /matricula/todos.
export interface MatriculaJson {
  id: number;
  plano: PlanoJson;
  aluno: AlunoJson;
  statusMatricula: StatusMatricula;
  dataInicio: string | null;
  parcelas: ParcelaJson[];
}
