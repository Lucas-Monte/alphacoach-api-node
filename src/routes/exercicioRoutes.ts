import { Router } from "express";
import { exercicioController, exercicioTreinoController } from "../controllers/exercicioController";

export const exercicioRoutes = Router();

exercicioRoutes.post("/", exercicioController.criar);
exercicioRoutes.get("/todos", exercicioController.listar);
exercicioRoutes.get("/", exercicioController.listarAtivos);
exercicioRoutes.get("/:id", exercicioController.encontrarPorId);
exercicioRoutes.patch("/:id", exercicioController.alterar);
exercicioRoutes.patch("/:id/remover", exercicioController.remover);
exercicioRoutes.patch("/:id/recuperarExercicio", exercicioController.recuperarExercicio);

export const exercicioTreinoRoutes = Router();

exercicioTreinoRoutes.get("/", exercicioTreinoController.listar);
exercicioTreinoRoutes.get("/:id", exercicioTreinoController.encontrarPorId);
exercicioTreinoRoutes.patch("/:id", exercicioTreinoController.alterar);
exercicioTreinoRoutes.delete("/:id", exercicioTreinoController.remover);
