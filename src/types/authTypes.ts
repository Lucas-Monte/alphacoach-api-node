// Corpo do POST /auth/login (LoginRequest.java).
export interface LoginRequest {
  email: string;
  password: string;
}

// Resposta do login (LoginResponse.java).
export interface LoginResponse {
  token: string;
}

// Corpo do POST /auth/register (RegisterUserRequest.java).
export interface RegisterUserRequest {
  name: string;
  email: string;
  password: string;
  cpf: string;
}

// Resposta do cadastro (RegisterUserResponse.java).
export interface RegisterUserResponse {
  nome: string;
  email: string;
  cpf: string | null;
  tipo: "PROFESSOR" | "ALUNO" | null;
}
