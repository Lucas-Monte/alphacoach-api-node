import bcrypt from "bcryptjs";
import { gerarToken } from "../config/token";
import { BusinessError, UnauthorizedError } from "../errors/AppError";
import { userRepository } from "../repositories/userRepository";
import type { LoginResponse, RegisterUserResponse } from "../types/authTypes";
import { corpo, textoObrigatorio } from "../utils/validacao";

export const authService = {
  async login(body: unknown): Promise<LoginResponse> {
    const dados = corpo(body);
    const email = textoObrigatorio(dados.email, "email é obrigatório");
    const password = textoObrigatorio(dados.password, "senha é obrigatória");
    const usuario = await userRepository.buscarPorEmail(email);
    if (!usuario || !(await bcrypt.compare(password, usuario.password))) {
      throw new UnauthorizedError("E-mail ou senha inválidos");
    }
    return { token: gerarToken(usuario) };
  },

  // Cria um usuário do tipo PROFESSOR (o Tiago), com a senha guardada em hash BCrypt.
  async register(body: unknown): Promise<RegisterUserResponse> {
    const dados = corpo(body);
    const name = textoObrigatorio(dados.name, "Nome é obrigatório");
    const email = textoObrigatorio(dados.email, "email é obrigatório");
    const password = textoObrigatorio(dados.password, "Senha é obrigatória");
    const cpf = textoObrigatorio(dados.cpf, "CPF é obrgatório");
    if (await userRepository.buscarPorEmail(email)) throw new BusinessError("E-mail já cadastrado");
    const usuario = await userRepository.criar({
      name,
      email,
      password: await bcrypt.hash(password, 10),
      cpf,
      type: "PROFESSOR",
    });
    return { nome: usuario.name, email: usuario.email, cpf: usuario.cpf, tipo: usuario.type };
  },
};
