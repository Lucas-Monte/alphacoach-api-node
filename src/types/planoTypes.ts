import type { TipoPlano } from "./enums";

// Corpo do POST e do PATCH /planos (PlanosRequest.java).
export interface PlanoRequest {
  descricao: string;
  valor: number;
  duracaoMeses: number;
  tipoPlano: TipoPlano;
}

export interface PlanoJson {
  id: number;
  descricao: string;
  valor: number;
  duracaoMeses: number;
  tipoPlano: TipoPlano | null;
  ativo: boolean;
}

// PlanosResponse.java embrulha o plano: { "plano": { ... } }
export interface PlanoResponse {
  plano: PlanoJson;
}
