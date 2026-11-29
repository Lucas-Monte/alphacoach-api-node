import { Router } from "express";
import { pagamentoController } from "../controllers/pagamentoController";

export const pagamentoRoutes = Router();

pagamentoRoutes.get("/", pagamentoController.listar);
pagamentoRoutes.post("/", pagamentoController.criar);
pagamentoRoutes.get("/:id", pagamentoController.procurarPorId);
pagamentoRoutes.delete("/:id", pagamentoController.remover);
pagamentoRoutes.patch("/:id", pagamentoController.alterar);
pagamentoRoutes.delete("/:id/remover/:idItem", pagamentoController.removerParcela);
