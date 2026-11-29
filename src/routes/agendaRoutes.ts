import { Router } from "express";
import { agendaController } from "../controllers/agendaController";

export const agendaRoutes = Router();

agendaRoutes.post("/", agendaController.criar);
agendaRoutes.get("/", agendaController.listar);
agendaRoutes.get("/:id", agendaController.encontrarPorId);
agendaRoutes.patch("/:id", agendaController.alterar);
agendaRoutes.patch("/:id/realiza/checkin", agendaController.fazerCheckIn);
agendaRoutes.patch("/:id/cancelar/checkin", agendaController.cancelarCheckIn);
agendaRoutes.patch("/:id/reagendar/data", agendaController.reagendarAula);
agendaRoutes.delete("/:id", agendaController.remover);
