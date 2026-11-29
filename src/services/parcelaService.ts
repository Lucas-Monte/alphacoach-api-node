import { NotFoundError } from "../errors/AppError";
import { alterarVencimento, atualizarStatusPorVencimento, cancelar } from "../domain/parcela";
import { parcelaJson } from "../mappers";
import { pagamentoRepository } from "../repositories/pagamentoRepository";
import { parcelaRepository } from "../repositories/parcelaRepository";
import { STATUS_PARCELA } from "../types/enums";
import type { ParcelaRequest, ParcelaResponse } from "../types/parcelaTypes";
import { hoje, lerDataBR } from "../utils/datas";
import { corpo, enumObrigatorio, inteiroObrigatorio, textoObrigatorio } from "../utils/validacao";
import { pagamentoService } from "./pagamentoService";

// Valida o corpo do POST /parcela/:id (ParcelaRequest.java).
function validarParcelaRequest(body: unknown): ParcelaRequest {
  const dados = corpo(body);
  return {
    id: inteiroObrigatorio(dados.id, "Id da parcela é obrigatório", "id"),
    matriculaId: inteiroObrigatorio(dados.matriculaId, "Id da matriula é obrigatória", "matriculaId"),
    statusParcela: enumObrigatorio(dados.statusParcela, STATUS_PARCELA, "Status da parcela é obrigatório", "statusParcela"),
    vencimentoParcela: textoObrigatorio(dados.vencimentoParcela, "Vencimento da parcela é obrigatório"),
  };
}

async function buscarOuFalhar(id: number) {
  const parcela = await parcelaRepository.buscarPorId(id);
  if (!parcela) throw new NotFoundError("Parcela não encontrada");
  return parcela;
}

const resposta = (parcela: Parameters<typeof parcelaJson>[0]): ParcelaResponse => ({ parcela: parcelaJson(parcela) });

export const parcelaService = {
  // Altera o vencimento de uma parcela em aberto.
  async alterar(id: number, body: unknown) {
    const request = validarParcelaRequest(body);
    const parcela = await buscarOuFalhar(id);
    const novo = alterarVencimento(parcela, lerDataBR(request.vencimentoParcela, "Vencimento da parcela"), hoje());
    return resposta(await parcelaRepository.atualizar(id, novo));
  },

  // Desfaz o pagamento da parcela.
  async estornar(id: number) {
    await buscarOuFalhar(id);
    const item = await pagamentoRepository.buscarItemPorParcela(id);
    if (!item) throw new NotFoundError("A parcela não possui pagamento para estornar");
    await pagamentoService.removerParcela(item.pagamentoId, item.id);
    return resposta(await buscarOuFalhar(id));
  },

  async cancelar(id: number) {
    const parcela = await buscarOuFalhar(id);
    return resposta(await parcelaRepository.atualizar(id, { statusParcela: cancelar(parcela) }));
  },

  // Marca como ATRASADA a parcela em dia cujo vencimento já passou.
  async atualizarStatus(id: number) {
    const parcela = await buscarOuFalhar(id);
    const statusParcela = atualizarStatusPorVencimento(parcela, hoje());
    return resposta(await parcelaRepository.atualizar(id, { statusParcela }));
  },
};
