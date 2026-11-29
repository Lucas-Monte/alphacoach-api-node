import type { Request, Response } from "express";
import { pagamentoService } from "../services/pagamentoService";
import { lerId } from "../utils/validacao";
import { criado } from "./respostas";

// PagamentoAlunoController.java
export const pagamentoController = {
  async listar(_req: Request, res: Response) {
    res.json(await pagamentoService.listar());
  },

  async criar(req: Request, res: Response) {
    const pagamento = await pagamentoService.criar(req.body);
    criado(res, `/pagamento/${pagamento.id}`, pagamento);
  },

  async procurarPorId(req: Request, res: Response) {
    res.json(await pagamentoService.procurarPorId(lerId(req.params.id)));
  },

  async remover(req: Request, res: Response) {
    await pagamentoService.remover(lerId(req.params.id));
    res.status(204).end();
  },

  async alterar(req: Request, res: Response) {
    res.json(await pagamentoService.alterar(lerId(req.params.id), req.body));
  },

  async removerParcela(req: Request, res: Response) {
    res.json(await pagamentoService.removerParcela(lerId(req.params.id), lerId(req.params.idItem, "idItem")));
  },
};
