import type { NextFunction, Request, Response } from "express";
import { Prisma } from "../generated/prisma/client";
import { AppError } from "../errors/AppError";
import { formatarDataHoraBR, agora } from "../utils/datas";

// Corpo de erro padrão, igual ao ErrorResponse do Java:
// { timestamp, status, message, path }
function enviarErro(res: Response, req: Request, status: number, message: string) {
  res.status(status).json({
    timestamp: formatarDataHoraBR(agora()),
    status,
    message,
    path: req.originalUrl,
  });
}

// Rota que não existe na API -> 404 com mensagem
export function rotaNaoEncontrada(req: Request, res: Response) {
  enviarErro(res, req, 404, `Rota ${req.method} ${req.path} não encontrada`);
}

// Middleware de erros: faz o papel do GlobalExceptionHandler.
export function tratarErros(err: unknown, req: Request, res: Response, _next: NextFunction) {
  if (err instanceof AppError) {
    return enviarErro(res, req, err.statusCode, err.message);
  }

  // JSON mal formado no corpo (por exemplo, o texto "[object Object]")
  if (err instanceof SyntaxError && "body" in err) {
    return enviarErro(res, req, 400, "O corpo da requisição não é um JSON válido");
  }

  // Violação de campo único no banco (CPF, e-mail de usuário)
  if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
    return enviarErro(res, req, 400, "Já existe um registro com esse valor único (CPF ou e-mail)");
  }

  console.error(err);
  return enviarErro(res, req, 500, "Erro interno do servidor");
}
