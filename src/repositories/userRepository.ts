import { prisma } from "../lib/prisma";
import type { Prisma } from "../generated/prisma/client";

// Acesso à tabela "users" (UserRepository.java).
export const userRepository = {
  buscarPorEmail(email: string) {
    return prisma.user.findUnique({ where: { email } });
  },

  criar(dados: Prisma.UserCreateInput) {
    return prisma.user.create({ data: dados });
  },
};
