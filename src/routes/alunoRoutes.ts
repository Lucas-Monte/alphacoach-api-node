import { Router } from "express";
import { alunoController } from "../controllers/alunoController";

export const alunoRoutes = Router();

// "/todos" vem antes de "/:id" para não ser lido como um id.
alunoRoutes.get("/todos", alunoController.listar);
alunoRoutes.get("/", alunoController.listarAtivos);
alunoRoutes.get("/:id", alunoController.buscarPorId);
alunoRoutes.post("/", alunoController.adicionar);
alunoRoutes.patch("/:id", alunoController.alterarAluno);
alunoRoutes.patch("/:id/remover", alunoController.removerAluno);
alunoRoutes.patch("/:id/recuperar", alunoController.recuperarAluno);
