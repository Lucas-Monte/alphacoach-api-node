import type { AlunoJson } from "./alunoTypes";
import type { ExercicioJson } from "./exercicioTypes";

// Um exercício dentro do treino (ExercicioTreinoRequest.java).
export interface ExercicioTreinoRequest {
  exercicioId: number;
  potencia?: number;
  intensidade?: number;
  series: number;
  repeticoes: number;
  carga: string;
  tempoDescanso?: number;
  observacao?: string;
}

// Corpo do POST e do PATCH /treinos (TreinosRequest.java).
export interface TreinoRequest {
  nome: string;
  alunoId: number;
  exercicios: ExercicioTreinoRequest[];
}

export interface ExercicioTreinoJson {
  id: number;
  exercicio: ExercicioJson;
  potencia: number | null;
  intensidade: number | null;
  series: number | null;
  repeticoes: number | null;
  carga: string | null;
  tempoDescanso: number | null;
  status: boolean | null;
  observacao: string | null;
}

export interface TreinoJson {
  id: number;
  nome: string | null;
  aluno: AlunoJson;
  dataCriacao: string | null;
  status: boolean;
  exercicios: ExercicioTreinoJson[];
}

// TreinosResponse.java embrulha o treino: { "treino": { ... } }
export interface TreinoResponse {
  treino: TreinoJson;
}
