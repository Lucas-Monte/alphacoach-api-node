import { Router } from "express";
import { parcelaController } from "../controllers/parcelaController";

export const parcelaRoutes = Router();

parcelaRoutes.post("/:id", parcelaController.alterar);
parcelaRoutes.patch("/:id/estornar", parcelaController.estornar);
parcelaRoutes.patch("/:id/cancelar", parcelaController.cancelar);
parcelaRoutes.patch("/:id/atualizar/status", parcelaController.atualizarStatus);
