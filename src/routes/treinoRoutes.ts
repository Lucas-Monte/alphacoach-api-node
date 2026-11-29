import { Router } from "express";
import { treinoController } from "../controllers/treinoController";

export const treinoRoutes = Router();

treinoRoutes.post("/", treinoController.criar);
treinoRoutes.get("/", treinoController.listar);
treinoRoutes.get("/:id", treinoController.encontrarPorId);
treinoRoutes.get("/:id/relatorio/download", treinoController.baixarPlanilha);
treinoRoutes.patch("/:id", treinoController.alterar);
treinoRoutes.patch("/:id/desativar", treinoController.desativar);
treinoRoutes.patch("/:id/ativar", treinoController.ativar);
