import { Prisma } from "../generated/prisma/client";
import { AppError, NotFoundError } from "../errors/AppError";
import { validarAtivacaoPlano, validarDesativacaoPlano } from "../domain/plano";
import { planoJson } from "../mappers";
import { planoRepository } from "../repositories/planoRepository";
import { TIPOS_PLANO } from "../types/enums";
import type { PlanoRequest, PlanoResponse } from "../types/planoTypes";
import { corpo, enumObrigatorio, inteiroObrigatorio, numeroObrigatorio, textoObrigatorio } from "../utils/validacao";

// Valida o corpo do POST e do PATCH /planos (PlanosRequest.java).
function validarPlanoRequest(body: unknown): PlanoRequest {
  const dados = corpo(body);
  const request: PlanoRequest = {
    descricao: textoObrigatorio(dados.descricao, "Descrição obrigatória"),
    valor: numeroObrigatorio(dados.valor, "Valor obrigatório", "valor"),
    duracaoMeses: inteiroObrigatorio(dados.duracaoMeses, "Duração obrigatória", "duracaoMeses"),
    tipoPlano: enumObrigatorio(dados.tipoPlano, TIPOS_PLANO, "Tipo de plano obrigatório", "tipoPlano"),
  };
  // As parcelas são geradas dividindo o valor pela duração, então ela
  // precisa ser de pelo menos 1 mês, e o valor não pode ser negativo.
  if (request.duracaoMeses < 1) throw new AppError("A duração deve ser de pelo menos 1 mês", 400);
  if (request.valor < 0) throw new AppError("O valor não pode ser negativo", 400);
  return request;
}

async function buscarOuFalhar(id: number) {
  const plano = await planoRepository.buscarPorId(id);
  if (!plano) throw new NotFoundError("Plano não encontrado");
  return plano;
}

const resposta = (plano: Parameters<typeof planoJson>[0]): PlanoResponse => ({ plano: planoJson(plano) });

export const planoService = {
  async criar(body: unknown) {
    const request = validarPlanoRequest(body);
    const plano = await planoRepository.criar({
      descricao: request.descricao,
      valor: new Prisma.Decimal(request.valor),
      duracaoMeses: request.duracaoMeses,
      tipoPlano: request.tipoPlano,
      ativo: true,
    });
    return resposta(plano);
  },

  async listar() {
    return (await planoRepository.listar()).map(planoJson);
  },

  async encontrarPorId(id: number) {
    return resposta(await buscarOuFalhar(id));
  },

  async alterar(id: number, body: unknown) {
    const request = validarPlanoRequest(body);
    await buscarOuFalhar(id);
    const plano = await planoRepository.atualizar(id, {
      descricao: request.descricao,
      duracaoMeses: request.duracaoMeses,
      tipoPlano: request.tipoPlano,
      valor: new Prisma.Decimal(request.valor),
    });
    return resposta(plano);
  },

  // Desativar não afeta as matrículas existentes, só impede novas.
  async desativar(id: number) {
    const plano = await buscarOuFalhar(id);
    validarDesativacaoPlano(plano.ativo);
    return resposta(await planoRepository.atualizar(id, { ativo: false }));
  },

  async ativar(id: number) {
    const plano = await buscarOuFalhar(id);
    validarAtivacaoPlano(plano.ativo);
    return resposta(await planoRepository.atualizar(id, { ativo: true }));
  },
};
