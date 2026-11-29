import type { StatusParcela } from "./enums";

// Corpo do POST /parcela/:id (ParcelaRequest.java).
export interface ParcelaRequest {
  id: number;
  matriculaId: number;
  statusParcela: StatusParcela;
  vencimentoParcela: string;
}

export interface ParcelaJson {
  id: number;
  statusParcela: StatusParcela;
  competencia: string | null;
  numeroParcela: number;
  vencimentoParcela: string | null;
  valorParcela: number;
}

// ParcelaResponse.java embrulha a parcela: { "parcela": { ... } }
export interface ParcelaResponse {
  parcela: ParcelaJson;
}
