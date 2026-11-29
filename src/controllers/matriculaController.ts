import type { Request, Response } from "express";
import { matriculaService } from "../services/matriculaService";
import { lerId } from "../utils/validacao";
import { criado, listaOuSemConteudo } from "./respostas";

// MatriculaController.java
export const matriculaController = {
  async criar(req: Request, res: Response) {
    const matricula = await matriculaService.criar(req.body);
    criado(res, `/matricula/${matricula.id}`, matricula);
  },

  async listar(_req: Request, res: Response) {
    listaOuSemConteudo(res, await matriculaService.listarAtivos());
  },

  async listarTodos(_req: Request, res: Response) {
    listaOuSemConteudo(res, await matriculaService.listarTodos());
  },

  async procurarPorId(req: Request, res: Response) {
    res.json(await matriculaService.procurarPorId(lerId(req.params.id)));
  },

  async alterar(req: Request, res: Response) {
    res.json(await matriculaService.alterar(lerId(req.params.id), req.body));
  },

  async desativar(req: Request, res: Response) {
    res.json(await matriculaService.desativar(lerId(req.params.id)));
  },
};
