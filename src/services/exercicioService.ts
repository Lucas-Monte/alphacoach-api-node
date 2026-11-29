import { BusinessError, NotFoundError } from "../errors/AppError";
import { validarAtivacaoExercicio, validarDesativacaoExercicio, validarLink } from "../domain/exercicio";
import { exercicioJson, exercicioResponse } from "../mappers";
import { exercicioRepository } from "../repositories/exercicioRepository";
import type { ExercicioRequest } from "../types/exercicioTypes";
import { corpo, textoObrigatorio, textoOpcional } from "../utils/validacao";

async function buscarOuFalhar(id: number) {
  const exercicio = await exercicioRepository.buscarPorId(id);
  if (!exercicio) throw new NotFoundError("Exercicio não encontrado");
  return exercicio;
}

export const exercicioService = {
  async criar(body: unknown) {
    const dados = corpo(body);
    const request: ExercicioRequest = {
      nome: textoObrigatorio(dados.nome, "Nome obrigatório"),
      descricao: textoOpcional(dados.descricao, "descricao"),
      link: textoOpcional(dados.link, "link"),
    };
    if (await exercicioRepository.existePorNome(request.nome)) {
      throw new BusinessError("Exercício já cadastrado!");
    }
    const novo = await exercicioRepository.criar({
      nome: request.nome,
      descricao: request.descricao,
      ativo: true,
      linkVideo: validarLink(request.link) ? request.link : null,
    });
    return exercicioResponse(novo);
  },

  async listar() {
    return (await exercicioRepository.listar()).map(exercicioJson);
  },

  async listarAtivos() {
    return (await exercicioRepository.listarAtivos()).map(exercicioJson);
  },

  async encontrarPorId(id: number) {
    return exercicioResponse(await buscarOuFalhar(id));
  },

  async alterar(id: number, body: unknown) {
    const dados = corpo(body);
    const nome = textoOpcional(dados.nome, "nome");
    const descricao = textoOpcional(dados.descricao, "descricao");
    const link = textoOpcional(dados.link, "link");
    await buscarOuFalhar(id);
    const alterado = await exercicioRepository.atualizar(id, {
      nome,
      descricao,
      linkVideo: link !== undefined && validarLink(link) ? link : undefined,
    });
    return exercicioResponse(alterado);
  },

  // Desativa o exercício da biblioteca. Como no Java, não é permitido se ele
  // já estiver vinculado a algum treino.
  async remover(id: number) {
    const exercicio = await buscarOuFalhar(id);
    if (await exercicioRepository.estaEmAlgumTreino(id)) {
      throw new BusinessError("Exercício vinculado a um treino");
    }
    validarDesativacaoExercicio(exercicio.ativo);
    return exercicioResponse(await exercicioRepository.atualizar(id, { ativo: false }));
  },

  async recuperarExercicio(id: number) {
    const exercicio = await buscarOuFalhar(id);
    validarAtivacaoExercicio(exercicio.ativo);
    return exercicioResponse(await exercicioRepository.atualizar(id, { ativo: true }));
  },
};
