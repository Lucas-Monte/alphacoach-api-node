import type { Request, Response } from "express";
import { exercicioService } from "../services/exercicioService";
import { exercicioTreinoService } from "../services/exercicioTreinoService";
import { lerId } from "../utils/validacao";
import { criado, listaOuSemConteudo } from "./respostas";

// ExerciciosController.java
export const exercicioController = {
  async criar(req: Request, res: Response) {
    const exercicio = await exercicioService.criar(req.body);
    criado(res, `/exercicios/${exercicio.id}`, exercicio);
  },

  async listar(_req: Request, res: Response) {
    res.json(await exercicioService.listar());
  },

  async listarAtivos(_req: Request, res: Response) {
    listaOuSemConteudo(res, await exercicioService.listarAtivos());
  },

  async encontrarPorId(req: Request, res: Response) {
    res.json(await exercicioService.encontrarPorId(lerId(req.params.id)));
  },

  async alterar(req: Request, res: Response) {
    res.json(await exercicioService.alterar(lerId(req.params.id), req.body));
  },

  async remover(req: Request, res: Response) {
    res.json(await exercicioService.remover(lerId(req.params.id)));
  },

  async recuperarExercicio(req: Request, res: Response) {
    res.json(await exercicioService.recuperarExercicio(lerId(req.params.id)));
  },
};

// ExercicioTreinoController.java
export const exercicioTreinoController = {
  async listar(_req: Request, res: Response) {
    res.json(await exercicioTreinoService.listar());
  },

  async encontrarPorId(req: Request, res: Response) {
    res.json(await exercicioTreinoService.encontrarPorId(lerId(req.params.id)));
  },

  async alterar(req: Request, res: Response) {
    res.json(await exercicioTreinoService.alterar(lerId(req.params.id), req.body));
  },

  async remover(req: Request, res: Response) {
    await exercicioTreinoService.remover(lerId(req.params.id));
    res.status(204).end();
  },
};
