import { Router } from "express";
import { matriculaController } from "../controllers/matriculaController";

export const matriculaRoutes = Router();

matriculaRoutes.post("/", matriculaController.criar);
matriculaRoutes.get("/", matriculaController.listar);
matriculaRoutes.get("/todos", matriculaController.listarTodos);
matriculaRoutes.get("/:id", matriculaController.procurarPorId);
matriculaRoutes.patch("/:id", matriculaController.alterar);
matriculaRoutes.patch("/:id/desativar", matriculaController.desativar);
