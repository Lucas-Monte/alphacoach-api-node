import { BusinessError, NotFoundError } from "../errors/AppError";
import { alunoJson, alunoResponse } from "../mappers";
import { alunoRepository } from "../repositories/alunoRepository";
import type { AlterAlunoRequest, AlunoRequest } from "../types/alunoTypes";
import { TIPOS_ALUNO } from "../types/enums";
import { lerDataBR } from "../utils/datas";
import {
  corpo,
  enumObrigatorio,
  enumOpcional,
  inteiroOpcional,
  textoObrigatorio,
  textoOpcional,
} from "../utils/validacao";

// Valida o corpo do POST /alunos com as mesmas regras do AlunoRequest.java.
function validarAlunoRequest(body: unknown): AlunoRequest {
  const dados = corpo(body);
  return {
    nome: textoObrigatorio(dados.nome, "Nome é obrigatório"),
    email: textoObrigatorio(dados.email, "E-mail é obrigatório"),
    cpf: textoObrigatorio(dados.cpf, "CPF é obrigatório"),
    dataNascimento: textoObrigatorio(dados.dataNascimento, "Data de nascimento é obrigatório"),
    telefone: textoObrigatorio(dados.telefone, "Telefone é obrigatório"),
    objetivo: textoObrigatorio(dados.objetivo, "Objetivo é obrigatório"),
    anamnese: textoObrigatorio(dados.anamnese, "Anamnese é obrigatório"),
    tipoAluno: enumObrigatorio(dados.tipoAluno, TIPOS_ALUNO, "Tipo de aluno é obrigatório", "tipoAluno"),
    endereco: textoOpcional(dados.endereco, "endereco"),
  };
}

// PATCH: todos os campos são opcionais (AlterAlunoRequest.java).
function validarAlterAlunoRequest(body: unknown): AlterAlunoRequest {
  const dados = corpo(body);
  return {
    nome: textoOpcional(dados.nome, "nome"),
    email: textoOpcional(dados.email, "email"),
    cpf: textoOpcional(dados.cpf, "cpf"),
    dataNascimento: textoOpcional(dados.dataNascimento, "dataNascimento"),
    telefone: textoOpcional(dados.telefone, "telefone"),
    planoId: inteiroOpcional(dados.planoId, "planoId"),
    objetivo: textoOpcional(dados.objetivo, "objetivo"),
    anamnese: textoOpcional(dados.anamnese, "anamnese"),
    tipoAluno: enumOpcional(dados.tipoAluno, TIPOS_ALUNO, "tipoAluno"),
    endereco: textoOpcional(dados.endereco, "endereco"),
  };
}

async function buscarOuFalhar(id: number) {
  const aluno = await alunoRepository.buscarPorId(id);
  if (!aluno) throw new NotFoundError("Aluno não encontrado");
  return aluno;
}

export const alunoService = {
  async salvar(body: unknown) {
    const request = validarAlunoRequest(body);
    const dataNascimento = lerDataBR(request.dataNascimento, "Data de nascimento");
    if (await alunoRepository.existePorCpf(request.cpf)) {
      throw new BusinessError("Aluno já cadastrado!");
    }
    const novo = await alunoRepository.criar({
      nome: request.nome,
      email: request.email,
      cpf: request.cpf,
      telefone: request.telefone,
      dataNascimento,
      objetivo: request.objetivo,
      anamnese: request.anamnese,
      ativo: true,
      tipoAluno: request.tipoAluno,
      endereco: request.endereco,
    });
    return alunoResponse(novo);
  },

  async listar() {
    return (await alunoRepository.listar()).map(alunoJson);
  },

  async listarAtivos() {
    return (await alunoRepository.listarAtivos()).map(alunoJson);
  },

  async buscarPorId(id: number) {
    return alunoResponse(await buscarOuFalhar(id));
  },

  // Só altera os campos que vieram no corpo (os demais ficam como estão).
  async alterarAluno(id: number, body: unknown) {
    const request = validarAlterAlunoRequest(body);
    await buscarOuFalhar(id);
    if (request.cpf !== undefined && (await alunoRepository.existeOutroComCpf(request.cpf, id))) {
      throw new BusinessError("Já existe outro aluno com esse CPF");
    }
    const alterado = await alunoRepository.atualizar(id, {
      nome: request.nome,
      email: request.email,
      cpf: request.cpf,
      dataNascimento:
        request.dataNascimento !== undefined ? lerDataBR(request.dataNascimento, "Data de nascimento") : undefined,
      endereco: request.endereco,
      tipoAluno: request.tipoAluno,
      telefone: request.telefone,
      objetivo: request.objetivo,
      anamnese: request.anamnese,
    });
    return alunoResponse(alterado);
  },

  // A "remoção" de aluno é lógica: só marca como inativo, para não perder
  // o histórico de matrículas, parcelas e treinos.
  async remover(id: number) {
    const aluno = await buscarOuFalhar(id);
    if (!aluno.ativo) return alunoResponse(aluno);
    return alunoResponse(await alunoRepository.atualizar(id, { ativo: false }));
  },

  async recuperarAluno(id: number) {
    const aluno = await buscarOuFalhar(id);
    if (aluno.ativo) return alunoResponse(aluno);
    return alunoResponse(await alunoRepository.atualizar(id, { ativo: true }));
  },
};
