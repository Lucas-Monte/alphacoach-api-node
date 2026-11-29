import type { Request, Response } from "express";
import { alunoService } from "../services/alunoService";
import { lerId } from "../utils/validacao";
import { criado, listaOuSemConteudo } from "./respostas";

// Recebe a requisição, chama o service e devolve o status HTTP
// (AlunoController.java).
export const alunoController = {
  async listar(_req: Request, res: Response) {
    listaOuSemConteudo(res, await alunoService.listar());
  },

  async listarAtivos(_req: Request, res: Response) {
    listaOuSemConteudo(res, await alunoService.listarAtivos());
  },

  async buscarPorId(req: Request, res: Response) {
    res.json(await alunoService.buscarPorId(lerId(req.params.id)));
  },

  async adicionar(req: Request, res: Response) {
    const aluno = await alunoService.salvar(req.body);
    criado(res, `/alunos/${aluno.id}`, aluno);
  },

  async alterarAluno(req: Request, res: Response) {
    res.json(await alunoService.alterarAluno(lerId(req.params.id), req.body));
  },

  async removerAluno(req: Request, res: Response) {
    res.json(await alunoService.remover(lerId(req.params.id)));
  },

  async recuperarAluno(req: Request, res: Response) {
    res.json(await alunoService.recuperarAluno(lerId(req.params.id)));
  },
};
