import jwt from "jsonwebtoken";

// Geração e validação do token JWT. Os dados do token são os mesmos da
// versão em Java (TokenConfig.java): claim "userId", subject = e-mail e
// validade de 7 dias, assinado com HMAC-SHA256 e o segredo da variável SECRET.

export interface DadosUsuarioToken {
  userId: number;
  email: string;
}

function segredo(): string {
  const valor = process.env.SECRET;
  if (!valor) throw new Error("A variável de ambiente SECRET não foi definida");
  return valor;
}

export function gerarToken(usuario: { id: number; email: string }): string {
  return jwt.sign({ userId: usuario.id }, segredo(), {
    subject: usuario.email,
    expiresIn: "7d",
    algorithm: "HS256",
  });
}

export function validarToken(token: string): DadosUsuarioToken | null {
  try {
    const dados = jwt.verify(token, segredo(), { algorithms: ["HS256"] }) as jwt.JwtPayload;
    return { userId: Number(dados.userId), email: String(dados.sub) };
  } catch {
    return null;
  }
}
