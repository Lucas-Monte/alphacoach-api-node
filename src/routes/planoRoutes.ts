import { Router } from "express";
import { planoController } from "../controllers/planoController";

export const planoRoutes = Router();

planoRoutes.post("/", planoController.criar);
planoRoutes.get("/", planoController.listar);
planoRoutes.get("/:id", planoController.encontrarPorId);
planoRoutes.patch("/:id", planoController.alterar);
planoRoutes.patch("/:id/desativar", planoController.desativar);
planoRoutes.patch("/:id/ativar", planoController.ativar);
