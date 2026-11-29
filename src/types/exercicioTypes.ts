// Corpo do POST e do PATCH /exercicios (ExercicioRequest.java).
// Atenção: no envio o campo do vídeo se chama "link"; na leitura, "linkVideo".
export interface ExercicioRequest {
  nome: string;
  descricao?: string;
  link?: string;
}

// Resposta do POST, PATCH e GET /exercicios/:id (ExercicioResponse.java).
export interface ExercicioResponse {
  id: number;
  nome: string;
  descricao: string | null;
  link: string | null;
  status: boolean;
}

// Exercício completo, como aparece em GET /exercicios e /exercicios/todos.
export interface ExercicioJson {
  id: number;
  nome: string;
  descricao: string | null;
  ativo: boolean;
  linkVideo: string | null;
}
