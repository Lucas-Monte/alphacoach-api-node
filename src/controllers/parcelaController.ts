import type { Request, Response } from "express";
import { parcelaService } from "../services/parcelaService";
import { lerId } from "../utils/validacao";

// ParcelaController.java
export const parcelaController = {
  async alterar(req: Request, res: Response) {
    res.json(await parcelaService.alterar(lerId(req.params.id), req.body));
  },

  async estornar(req: Request, res: Response) {
    res.json(await parcelaService.estornar(lerId(req.params.id)));
  },

  async cancelar(req: Request, res: Response) {
    res.json(await parcelaService.cancelar(lerId(req.params.id)));
  },

  async atualizarStatus(req: Request, res: Response) {
    res.json(await parcelaService.atualizarStatus(lerId(req.params.id)));
  },
};
