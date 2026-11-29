import type { TipoAluno } from "./enums";

// Corpo do POST /alunos (AlunoRequest.java). Datas trafegam como "dd/MM/yyyy".
export interface AlunoRequest {
  nome: string;
  email: string;
  cpf: string;
  dataNascimento: string;
  telefone: string;
  objetivo: string;
  anamnese: string;
  tipoAluno: TipoAluno;
  endereco?: string;
}

// Corpo do PATCH /alunos/:id (AlterAlunoRequest.java): todos os campos são opcionais.
export interface AlterAlunoRequest {
  nome?: string;
  email?: string;
  cpf?: string;
  dataNascimento?: string;
  telefone?: string;
  planoId?: number;
  objetivo?: string;
  anamnese?: string;
  tipoAluno?: TipoAluno;
  endereco?: string;
}

// Resposta do POST, PATCH e GET /alunos/:id (AlunoResponse.java).
export interface AlunoResponse {
  id: number;
  nome: string;
  email: string | null;
  tipoAluno: TipoAluno;
  objetivo: string | null;
  anamnese: string | null;
  ativo: boolean;
}

// Aluno completo, como aparece em GET /alunos e /alunos/todos.
export interface AlunoJson extends AlunoResponse {
  cpf: string | null;
  dataNascimento: string | null;
  endereco: string | null;
  telefone: string | null;
  agenda?: { id: number; data: string | null; checkIn: boolean }[];
}
