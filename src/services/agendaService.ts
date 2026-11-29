import { BusinessError, NotFoundError } from "../errors/AppError";
import { realizarCheckIn, validarCancelamentoCheckIn, validarReagendamento } from "../domain/agenda";
import { agendaJson, agendaResponse } from "../mappers";
import { agendaRepository } from "../repositories/agendaRepository";
import { alunoRepository } from "../repositories/alunoRepository";
import { agora, lerDataHoraBR } from "../utils/datas";
import { corpo, inteiroObrigatorio, inteiroOpcional, textoObrigatorio, textoOpcional } from "../utils/validacao";

async function buscarOuFalhar(id: number) {
  const agenda = await agendaRepository.buscarPorId(id);
  if (!agenda) throw new NotFoundError("Aula não encontrada!");
  return agenda;
}

export const agendaService = {
  async criar(body: unknown) {
    const dados = corpo(body);
    const alunoId = inteiroObrigatorio(dados.alunoId, "Aluno é obrigatório", "alunoId");
    const data = lerDataHoraBR(textoObrigatorio(dados.dataEHorario, "Data e horário são obrigatórios"), "Data e horário");
    if (await agendaRepository.existe(alunoId, data)) {
      throw new BusinessError("Agenda já criada para esse aluno");
    }
    if (!(await alunoRepository.buscarPorId(alunoId))) throw new NotFoundError("Aluno não cadastrado");
    return agendaResponse(await agendaRepository.criar({ alunoId, data, checkIn: false }));
  },

  async listar() {
    return (await agendaRepository.listar()).map(agendaJson);
  },

  async encontrarPorId(id: number) {
    return agendaResponse(await buscarOuFalhar(id));
  },

  async alterar(id: number, body: unknown) {
    const dados = corpo(body);
    const alunoId = inteiroOpcional(dados.alunoId, "alunoId");
    const dataTexto = textoOpcional(dados.dataEHorario, "dataEHorario");
    await buscarOuFalhar(id);
    if (alunoId !== undefined && !(await alunoRepository.buscarPorId(alunoId))) {
      throw new NotFoundError("Aluno não encontrado");
    }
    let data: Date | undefined;
    if (dataTexto !== undefined) {
      data = lerDataHoraBR(dataTexto, "Data e horário");
      validarReagendamento(data, agora());
    }
    return agendaResponse(await agendaRepository.atualizar(id, { alunoId, data }));
  },

  async fazerCheckIn(id: number) {
    const agenda = await buscarOuFalhar(id);
    realizarCheckIn(agenda, agora());
    return agendaResponse(await agendaRepository.atualizar(id, { checkIn: true }));
  },

  async cancelarCheckIn(id: number) {
    const agenda = await buscarOuFalhar(id);
    validarCancelamentoCheckIn(agenda.checkIn);
    return agendaResponse(await agendaRepository.atualizar(id, { checkIn: false }));
  },

  async reagendarAula(id: number, body: unknown) {
    const dados = corpo(body);
    const data = lerDataHoraBR(textoObrigatorio(dados.dataEHorario, "Data e horário são obrigatórios"), "Data e horário");
    await buscarOuFalhar(id);
    validarReagendamento(data, agora());
    return agendaResponse(await agendaRepository.atualizar(id, { data }));
  },

  async remover(id: number) {
    await buscarOuFalhar(id);
    await agendaRepository.remover(id);
  },
};
