import { NotFoundError } from "../errors/AppError";
import { exercicioTreinoJson } from "../mappers";
import { exercicioTreinoRepository } from "../repositories/exercicioRepository";
import { booleanoOpcional, corpo, inteiroOpcional, numeroOpcional, textoOpcional } from "../utils/validacao";

export const exercicioTreinoService = {
  async listar() {
    return (await exercicioTreinoRepository.listar()).map(exercicioTreinoJson);
  },

  async encontrarPorId(id: number) {
    const item = await exercicioTreinoRepository.buscarPorId(id);
    if (!item) throw new NotFoundError("Exercicio não adicionado ao treino!");
    return exercicioTreinoJson(item);
  },

  // Altera a prescrição de um exercício dentro do treino (só os campos enviados).
  async alterar(id: number, body: unknown) {
    const dados = corpo(body);
    const alteracoes = {
      carga: textoOpcional(dados.carga, "carga"),
      intensidade: numeroOpcional(dados.intensidade, "intensidade"),
      potencia: numeroOpcional(dados.potencia, "potencia"),
      repeticoes: inteiroOpcional(dados.repeticoes, "repeticoes"),
      series: inteiroOpcional(dados.series, "series"),
      status: booleanoOpcional(dados.status, "status"),
      tempoDescanso: inteiroOpcional(dados.tempoDescanso, "tempoDescanso"),
      observacao: textoOpcional(dados.observacao, "observacao"),
    };
    if (!(await exercicioTreinoRepository.buscarPorId(id))) {
      throw new NotFoundError("Exercicio não adicionado ao treino!");
    }
    return exercicioTreinoJson(await exercicioTreinoRepository.atualizar(id, alteracoes));
  },

  async remover(id: number) {
    if (!(await exercicioTreinoRepository.buscarPorId(id))) {
      throw new NotFoundError("Exercicio não adicionado ao treino!");
    }
    await exercicioTreinoRepository.remover(id);
  },
};
