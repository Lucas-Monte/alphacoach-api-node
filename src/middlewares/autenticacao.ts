import type { NextFunction, Request, Response } from "express";
import { validarToken } from "../config/token";
import { UnauthorizedError } from "../errors/AppError";

// Protege as rotas da API: só passa quem envia
// Authorization: Bearer <token válido>.
// Faz o papel do SecurityFilter + SecurityConfig da versão em Java.
export function autenticacao(req: Request, res: Response, next: NextFunction) {
  const cabecalho = req.headers.authorization;
  if (!cabecalho || !cabecalho.startsWith("Bearer ")) {
    throw new UnauthorizedError("Token de acesso ausente. Faça login novamente.");
  }
  const usuario = validarToken(cabecalho.slice("Bearer ".length));
  if (!usuario) {
    throw new UnauthorizedError("Token de acesso inválido ou expirado. Faça login novamente.");
  }
  // Disponível para os controllers em res.locals.usuario
  res.locals.usuario = usuario;
  next();
}
