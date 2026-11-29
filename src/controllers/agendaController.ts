import type { Request, Response } from "express";
import { agendaService } from "../services/agendaService";
import { lerId } from "../utils/validacao";
import { criado } from "./respostas";

// AgendaTreinoController.java
export const agendaController = {
  async criar(req: Request, res: Response) {
    const agenda = await agendaService.criar(req.body);
    criado(res, `/agendatreino/${agenda.id}`, agenda);
  },

  async listar(_req: Request, res: Response) {
    res.json(await agendaService.listar());
  },

  async encontrarPorId(req: Request, res: Response) {
    res.json(await agendaService.encontrarPorId(lerId(req.params.id)));
  },

  async alterar(req: Request, res: Response) {
    res.json(await agendaService.alterar(lerId(req.params.id), req.body));
  },

  async fazerCheckIn(req: Request, res: Response) {
    res.json(await agendaService.fazerCheckIn(lerId(req.params.id)));
  },

  async cancelarCheckIn(req: Request, res: Response) {
    res.json(await agendaService.cancelarCheckIn(lerId(req.params.id)));
  },

  async reagendarAula(req: Request, res: Response) {
    res.json(await agendaService.reagendarAula(lerId(req.params.id), req.body));
  },

  async remover(req: Request, res: Response) {
    await agendaService.remover(lerId(req.params.id));
    res.status(204).end();
  },
};
