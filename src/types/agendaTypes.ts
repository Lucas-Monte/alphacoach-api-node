import type { AlunoJson } from "./alunoTypes";

// Corpo do POST e do PATCH /agendatreino (AgendaTreinoRequest.java).
// A data trafega como "dd/MM/yyyy HH:mm".
export interface AgendaTreinoRequest {
  alunoId: number;
  dataEHorario: string;
}

// Resposta (AgendaTreinoResponse.java).
export interface AgendaTreinoResponse {
  id: number;
  alunoId: number;
  dataEHorario: string | null;
  checkin: boolean;
}

export interface AgendaTreinoJson {
  id: number;
  aluno: Omit<AlunoJson, "agenda">;
  data: string | null;
  checkIn: boolean;
}
