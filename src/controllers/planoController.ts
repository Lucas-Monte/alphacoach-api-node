import type { Request, Response } from "express";
import { planoService } from "../services/planoService";
import { lerId } from "../utils/validacao";
import { criado } from "./respostas";

// PlanosController.java
export const planoController = {
  async criar(req: Request, res: Response) {
    const resposta = await planoService.criar(req.body);
    criado(res, `/planos/${resposta.plano.id}`, resposta);
  },

  // GET /planos sempre responde 200, mesmo com a lista vazia (igual ao Java).
  async listar(_req: Request, res: Response) {
    res.json(await planoService.listar());
  },

  async encontrarPorId(req: Request, res: Response) {
    res.json(await planoService.encontrarPorId(lerId(req.params.id)));
  },

  async alterar(req: Request, res: Response) {
    res.json(await planoService.alterar(lerId(req.params.id), req.body));
  },

  async desativar(req: Request, res: Response) {
    res.json(await planoService.desativar(lerId(req.params.id)));
  },

  async ativar(req: Request, res: Response) {
    res.json(await planoService.ativar(lerId(req.params.id)));
  },
};
