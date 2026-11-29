import type { FormaPagamento } from "./enums";
import type { AlunoJson } from "./alunoTypes";
import type { ParcelaJson } from "./parcelaTypes";

// Corpo do POST e do PATCH /pagamento (PagamentoAlunoRequest.java).
export interface PagamentoAlunoRequest {
  alunoId: number;
  dataPagamento: string;
  valorPago: number;
  formaPagamento: FormaPagamento;
  parcelaId: number;
}

// Resposta do POST, PATCH e GET /pagamento/:id (PagamentoAlunoResponse.java).
export interface PagamentoAlunoResponse {
  id: number;
  alunoId: number;
  dataPagamento: string | null;
  valorPago: number | null;
}

export interface PagamentoAlunoJson {
  id: number;
  aluno: AlunoJson;
  dataPagamento: string | null;
  valorPagamento: number | null;
  formaPagamento: FormaPagamento | null;
  pagamentoParcelas: { id: number; parcela: ParcelaJson; valorAplicado: number | null }[];
}
