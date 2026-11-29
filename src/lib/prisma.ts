import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

// Uma única instância do Prisma Client para toda a aplicação.
// No Prisma 7 a conexão com o PostgreSQL é feita pelo adaptador "pg".
const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });

export const prisma = new PrismaClient({ adapter });
