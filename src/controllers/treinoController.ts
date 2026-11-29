import type { Request, Response } from "express";
import { gerarPlanilhaTreino } from "../export/planilhaTreino";
import { treinoService } from "../services/treinoService";
import { lerId } from "../utils/validacao";
import { criado } from "./respostas";

// TreinosController.java e PlanilhaTreinoDownloadController.java
export const treinoController = {
  async criar(req: Request, res: Response) {
    const resposta = await treinoService.criar(req.body);
    criado(res, `/treinos/${resposta.treino.id}`, resposta);
  },

  async listar(_req: Request, res: Response) {
    res.json(await treinoService.listar());
  },

  async encontrarPorId(req: Request, res: Response) {
    res.json(await treinoService.encontrarPorId(lerId(req.params.id)));
  },

  async alterar(req: Request, res: Response) {
    res.json(await treinoService.alterar(lerId(req.params.id), req.body));
  },

  async desativar(req: Request, res: Response) {
    res.json(await treinoService.desativar(lerId(req.params.id)));
  },

  async ativar(req: Request, res: Response) {
    res.json(await treinoService.ativar(lerId(req.params.id)));
  },

  async baixarPlanilha(req: Request, res: Response) {
    const treino = await treinoService.buscarParaPlanilha(lerId(req.params.id));
    const arquivo = await gerarPlanilhaTreino(treino);
    res
      .status(200)
      .setHeader("Content-Disposition", "attachment; filename=planilha-treino.xlsx")
      .type("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
      .send(arquivo);
  },
};
