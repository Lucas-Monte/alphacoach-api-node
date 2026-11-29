// Erros da aplicação. O middleware errorHandler transforma cada um deles
// na resposta { timestamp, status, message, path }, o mesmo formato do
// ErrorResponse da versão em Java.

export class AppError extends Error {
  constructor(message: string, public readonly statusCode = 400) {
    super(message);
    this.name = "AppError";
  }
}

// Regra de negócio violada (equivale à BusinessException do Java) -> 400
export class BusinessError extends AppError {
  constructor(message: string) {
    super(message, 400);
    this.name = "BusinessError";
  }
}

// Registro não encontrado -> 404
export class NotFoundError extends AppError {
  constructor(message: string) {
    super(message, 404);
    this.name = "NotFoundError";
  }
}

// Erros de check-in da agenda (equivale à CheckInException do Java) -> 422
export class CheckInError extends AppError {
  constructor(message: string) {
    super(message, 422);
    this.name = "CheckInError";
  }
}

// Falta de token, token inválido ou login incorreto -> 401
export class UnauthorizedError extends AppError {
  constructor(message: string) {
    super(message, 401);
    this.name = "UnauthorizedError";
  }
}
