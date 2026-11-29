import { NotFoundError } from "../errors/AppError";
import { validarAtivacaoTreino, validarDesativacaoTreino } from "../domain/treino";
import { treinoJson } from "../mappers";
import { alunoRepository } from "../repositories/alunoRepository";
import { exercicioRepository } from "../repositories/exercicioRepository";
import { treinoRepository } from "../repositories/treinoRepository";
import type { ExercicioTreinoRequest, TreinoRequest, TreinoResponse } from "../types/treinoTypes";
import { hoje } from "../utils/datas";
import {
  corpo,
  inteiroObrigatorio,
  inteiroOpcional,
  numeroOpcional,
  textoObrigatorio,
  textoOpcional,
} from "../utils/validacao";
import { AppError } from "../errors/AppError";

// Valida o corpo do POST e do PATCH /treinos (TreinosRequest.java e
// ExercicioTreinoRequest.java).
function validarTreinoRequest(body: unknown): TreinoRequest {
  const dados = corpo(body);
  const nome = textoObrigatorio(dados.nome, "Nome Obrigatório");
  const alunoId = inteiroObrigatorio(dados.alunoId, "Aluno Id Obrigatório", "alunoId");
  if (!Array.isArray(dados.exercicios)) throw new AppError("Ao menos um exercício é obrigatório", 400);
  const exercicios: ExercicioTreinoRequest[] = dados.exercicios.map((item: unknown) => {
    const ex = corpo(item);
    return {
      exercicioId: inteiroObrigatorio(ex.exercicioId, "Exercicio Id é obrigatório", "exercicioId"),
      potencia: numeroOpcional(ex.potencia, "potencia"),
      intensidade: numeroOpcional(ex.intensidade, "intensidade"),
      series: inteiroObrigatorio(ex.series, "Séries é obrigatório", "series"),
      repeticoes: inteiroObrigatorio(ex.repeticoes, "Repetições é obrigatório", "repeticoes"),
      carga: textoObrigatorio(ex.carga, "Carga Id é obrigatório"),
      tempoDescanso: inteiroOpcional(ex.tempoDescanso, "tempoDescanso"),
      observacao: textoOpcional(ex.observacao, "observacao"),
    };
  });
  return { nome, alunoId, exercicios };
}

// Confere se todos os exercícios existem e monta os registros de exercicio_treino.
async function montarExercicios(exercicios: ExercicioTreinoRequest[]) {
  for (const ex of exercicios) {
    if (!(await exercicioRepository.buscarPorId(ex.exercicioId))) {
      throw new NotFoundError("Exercicio não cadastrado");
    }
  }
  return exercicios.map((ex) => ({
    exercicioId: ex.exercicioId,
    potencia: ex.potencia,
    intensidade: ex.intensidade,
    series: ex.series,
    repeticoes: ex.repeticoes,
    carga: ex.carga,
    tempoDescanso: ex.tempoDescanso,
    observacao: ex.observacao,
  }));
}

async function buscarOuFalhar(id: number) {
  const treino = await treinoRepository.buscarPorId(id);
  if (!treino) throw new NotFoundError("Treino não encontrado");
  return treino;
}

const resposta = (treino: Parameters<typeof treinoJson>[0]): TreinoResponse => ({ treino: treinoJson(treino) });

export const treinoService = {
  async criar(body: unknown) {
    const request = validarTreinoRequest(body);
    if (!(await alunoRepository.buscarPorId(request.alunoId))) throw new NotFoundError("Aluno não cadastrado!");
    const exercicios = await montarExercicios(request.exercicios);
    const treino = await treinoRepository.criar({
      nome: request.nome,
      alunoId: request.alunoId,
      dataCriacao: hoje(),
      status: true,
      exercicios: { create: exercicios },
    });
    return resposta(treino);
  },

  async listar() {
    return (await treinoRepository.listar()).map(treinoJson);
  },

  async encontrarPorId(id: number) {
    return resposta(await buscarOuFalhar(id));
  },

  // Igual ao Java: altera nome e aluno e ACRESCENTA os exercícios enviados.
  async alterar(id: number, body: unknown) {
    const request = validarTreinoRequest(body);
    await buscarOuFalhar(id);
    if (!(await alunoRepository.buscarPorId(request.alunoId))) throw new NotFoundError("Aluno não encontrado!");
    const exercicios = await montarExercicios(request.exercicios);
    const treino = await treinoRepository.atualizar(id, {
      nome: request.nome,
      alunoId: request.alunoId,
      exercicios: { create: exercicios },
    });
    return resposta(treino);
  },

  async desativar(id: number) {
    const treino = await buscarOuFalhar(id);
    validarDesativacaoTreino(treino.status);
    return resposta(await treinoRepository.atualizar(id, { status: false }));
  },

  async ativar(id: number) {
    const treino = await buscarOuFalhar(id);
    validarAtivacaoTreino(treino.status);
    return resposta(await treinoRepository.atualizar(id, { status: true }));
  },

  buscarParaPlanilha: buscarOuFalhar,
};
