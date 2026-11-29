import { Router } from "express";
import { autenticacao } from "../middlewares/autenticacao";
import { agendaRoutes } from "./agendaRoutes";
import { alunoRoutes } from "./alunoRoutes";
import { authRoutes } from "./authRoutes";
import { exercicioRoutes, exercicioTreinoRoutes } from "./exercicioRoutes";
import { matriculaRoutes } from "./matriculaRoutes";
import { pagamentoRoutes } from "./pagamentoRoutes";
import { parcelaRoutes } from "./parcelaRoutes";
import { planoRoutes } from "./planoRoutes";
import { treinoRoutes } from "./treinoRoutes";

export const routes = Router();

// Rotas públicas: login e cadastro de usuário
routes.use("/auth", authRoutes);

// Todas as demais exigem o token JWT
routes.use("/alunos", autenticacao, alunoRoutes);
routes.use("/planos", autenticacao, planoRoutes);
routes.use("/matricula", autenticacao, matriculaRoutes);
routes.use("/parcela", autenticacao, parcelaRoutes);
routes.use("/pagamento", autenticacao, pagamentoRoutes);
routes.use("/exercicios", autenticacao, exercicioRoutes);
routes.use("/exerciciotreino", autenticacao, exercicioTreinoRoutes);
routes.use("/treinos", autenticacao, treinoRoutes);
routes.use("/agendatreino", autenticacao, agendaRoutes);
