import { BusinessError, NotFoundError } from "../errors/AppError";
import { cancelarMatricula } from "../domain/matricula";
import { gerarParcelas } from "../domain/plano";
import { matriculaJson, matriculaResponse } from "../mappers";
import { alunoRepository } from "../repositories/alunoRepository";
import { matriculaRepository } from "../repositories/matriculaRepository";
import { planoRepository } from "../repositories/planoRepository";
import type { MatriculaRequest } from "../types/matriculaTypes";
import { hoje, lerDataBR, mesmaData, primeiroDiaDoMes, somarMeses } from "../utils/datas";
import { corpo, inteiroObrigatorio, textoOpcional } from "../utils/validacao";

// Valida o corpo do POST e do PATCH /matricula (MatriculaRequest.java).
function validarMatriculaRequest(body: unknown): MatriculaRequest {
  const dados = corpo(body);
  return {
    planoId: inteiroObrigatorio(dados.planoId, "Id do plano é obrigatório", "planoId"),
    alunoId: inteiroObrigatorio(dados.alunoId, "Id do aluno é obrigatório", "alunoId"),
    dataInicio: textoOpcional(dados.dataInicio, "dataInicio"),
  };
}

async function buscarOuFalhar(id: number) {
  const matricula = await matriculaRepository.buscarPorId(id);
  if (!matricula) throw new NotFoundError("Matricula não encontrada");
  return matricula;
}

export const matriculaService = {
  // Matricula um aluno ativo em um plano ativo e gera as parcelas:
  // uma por mês de duração do plano, vencendo a cada mês a partir de hoje.
  async criar(body: unknown) {
    const request = validarMatriculaRequest(body);

    const aluno = await alunoRepository.buscarPorId(request.alunoId);
    if (!aluno) throw new NotFoundError("Aluno não encontrado");
    if (!aluno.ativo) throw new BusinessError("Aluno não está ativo");

    const plano = await planoRepository.buscarPorId(request.planoId);
    if (!plano) throw new NotFoundError("Plano não encontrado");
    if (!plano.ativo) throw new BusinessError("Plano não está ativo");

    if (await matriculaRepository.existeAtiva(aluno.id, plano.id)) {
      throw new BusinessError(`O aluno ${aluno.nome} já possui o plano ${plano.descricao} ativo`);
    }

    const dataInicio = hoje();
    const valores = gerarParcelas(plano.valor, plano.duracaoMeses);
    const parcelas = valores.map((valorParcela, i) => {
      const vencimento = somarMeses(dataInicio, i + 1);
      return {
        statusParcela: "EM_DIA" as const,
        numeroParcela: i + 1,
        vencimentoParcela: vencimento,
        competencia: primeiroDiaDoMes(vencimento),
        valorParcela,
      };
    });

    const matricula = await matriculaRepository.criarComParcelas({
      alunoId: aluno.id,
      planoId: plano.id,
      statusMatricula: "ATIVO",
      dataInicio,
      parcelas: { create: parcelas },
    });
    return matriculaResponse(matricula);
  },

  async listarAtivos() {
    return (await matriculaRepository.listarPorStatus("ATIVO")).map(matriculaJson);
  },

  async listarTodos() {
    return (await matriculaRepository.listarTodas()).map(matriculaJson);
  },

  async procurarPorId(id: number) {
    return matriculaResponse(await buscarOuFalhar(id));
  },

  // Só permite trocar o aluno, e apenas se nenhuma parcela foi paga.
  async alterar(id: number, body: unknown) {
    const request = validarMatriculaRequest(body);
    const matricula = await buscarOuFalhar(id);

    if (request.planoId !== matricula.planoId) {
      throw new BusinessError("Não é possível trocar o plano. Cancele esta matrícula e crie uma nova.");
    }
    if (request.dataInicio !== undefined && !mesmaData(lerDataBR(request.dataInicio, "Data de início"), matricula.dataInicio)) {
      throw new BusinessError("Não é possível alterar a data de início. Cancele esta matrícula e crie uma nova.");
    }
    if (request.alunoId === matricula.alunoId) return matriculaResponse(matricula);

    if (matricula.parcelas.some((parcela) => parcela.statusParcela === "PAGA")) {
      throw new BusinessError("Matrícula com parcelas pagas não pode trocar de aluno");
    }
    const aluno = await alunoRepository.buscarPorId(request.alunoId);
    if (!aluno) throw new BusinessError("Aluno não encontrado");
    if (!aluno.ativo) throw new BusinessError("Aluno não está ativo");
    if (await matriculaRepository.existeAtiva(aluno.id, matricula.planoId)) {
      throw new BusinessError("Aluno já possui matrícula ativa neste plano");
    }
    return matriculaResponse(await matriculaRepository.atualizarAluno(id, aluno.id));
  },

  // Cancela a matrícula e as parcelas que ainda estão em aberto.
  async desativar(id: number) {
    const matricula = await buscarOuFalhar(id);
    const idsParcelas = cancelarMatricula(matricula.statusMatricula, matricula.parcelas);
    return matriculaResponse(await matriculaRepository.cancelar(id, idsParcelas));
  },
};
