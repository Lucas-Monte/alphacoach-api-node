import { Prisma } from "../generated/prisma/client";
import { BusinessError, NotFoundError } from "../errors/AppError";
import { validarAlteracaoPagamento, validarValorDoPagamento } from "../domain/pagamento";
import { estornarPagamento, pagar } from "../domain/parcela";
import { pagamentoJson, pagamentoResponse } from "../mappers";
import { alunoRepository } from "../repositories/alunoRepository";
import { pagamentoRepository } from "../repositories/pagamentoRepository";
import { parcelaRepository } from "../repositories/parcelaRepository";
import { FORMAS_PAGAMENTO } from "../types/enums";
import type { PagamentoAlunoRequest } from "../types/pagamentoTypes";
import { hoje, lerDataBR } from "../utils/datas";
import {
  corpo,
  enumObrigatorio,
  enumOpcional,
  inteiroObrigatorio,
  inteiroOpcional,
  numeroObrigatorio,
  numeroOpcional,
  textoObrigatorio,
  textoOpcional,
} from "../utils/validacao";

// Valida o corpo do POST /pagamento (PagamentoAlunoRequest.java).
function validarPagamentoRequest(body: unknown): PagamentoAlunoRequest {
  const dados = corpo(body);
  return {
    alunoId: inteiroObrigatorio(dados.alunoId, "Id do aluno é obrigatório", "alunoId"),
    dataPagamento: textoObrigatorio(dados.dataPagamento, "Data de pagamento é obrigatória"),
    valorPago: numeroObrigatorio(dados.valorPago, "Valor pago é obrigatório", "valorPago"),
    formaPagamento: enumObrigatorio(dados.formaPagamento, FORMAS_PAGAMENTO, "Forma de pagamento é obrigatória", "formaPagamento"),
    parcelaId: inteiroObrigatorio(dados.parcelaId, "Id da parcela é obrigatório", "parcelaId"),
  };
}

async function buscarOuFalhar(id: number) {
  const pagamento = await pagamentoRepository.buscarPorId(id);
  if (!pagamento) throw new NotFoundError("Pagamento não encontrado");
  return pagamento;
}

export const pagamentoService = {
  // Registra o pagamento de uma parcela: o valor pago precisa ser igual
  // ao valor da parcela, e a parcela passa para PAGA.
  async criar(body: unknown) {
    const request = validarPagamentoRequest(body);
    const dataPagamento = lerDataBR(request.dataPagamento, "Data de pagamento");
    const valorPagamento = new Prisma.Decimal(request.valorPago);

    const aluno = await alunoRepository.buscarPorId(request.alunoId);
    if (!aluno) throw new NotFoundError("Aluno não encontrado");
    const parcela = await parcelaRepository.buscarPorId(request.parcelaId);
    if (!parcela) throw new NotFoundError("Parcela não encontrada");

    validarValorDoPagamento(parcela.valorParcela, valorPagamento);
    pagar(parcela);

    const pagamento = await pagamentoRepository.criarComParcela(
      { alunoId: aluno.id, dataPagamento, valorPagamento, formaPagamento: request.formaPagamento },
      parcela.id,
      parcela.valorParcela,
    );
    return pagamentoResponse(pagamento);
  },

  async alterar(id: number, body: unknown) {
    const dados = corpo(body);
    const alunoId = inteiroOpcional(dados.alunoId, "alunoId");
    const dataTexto = textoOpcional(dados.dataPagamento, "dataPagamento");
    const formaPagamento = enumOpcional(dados.formaPagamento, FORMAS_PAGAMENTO, "formaPagamento");
    const valorPago = numeroOpcional(dados.valorPago, "valorPago");

    const pagamento = await buscarOuFalhar(id);
    if (alunoId !== undefined && !(await alunoRepository.buscarPorId(alunoId))) {
      throw new NotFoundError("Aluno não encontrado");
    }
    const novoValor = valorPago !== undefined ? new Prisma.Decimal(valorPago) : undefined;
    const mudaAluno = alunoId !== undefined && alunoId !== pagamento.alunoId;
    const mudaValor =
      novoValor !== undefined && (pagamento.valorPagamento === null || !novoValor.equals(pagamento.valorPagamento));
    validarAlteracaoPagamento(mudaAluno, mudaValor, pagamento.pagamentoParcelas.length > 0);

    const alterado = await pagamentoRepository.atualizar(id, {
      alunoId: mudaAluno ? alunoId : undefined,
      valorPagamento: mudaValor ? novoValor : undefined,
      dataPagamento: dataTexto !== undefined ? lerDataBR(dataTexto, "Data de pagamento") : undefined,
      formaPagamento,
    });
    return pagamentoResponse(alterado);
  },

  async listar() {
    return (await pagamentoRepository.listar()).map(pagamentoJson);
  },

  async procurarPorId(id: number) {
    return pagamentoResponse(await buscarOuFalhar(id));
  },

  // Apaga o pagamento e estorna todas as parcelas que ele pagou.
  async remover(id: number) {
    const pagamento = await buscarOuFalhar(id);
    const estornos = pagamento.pagamentoParcelas.map((item) => ({
      parcelaId: item.parcelaId,
      status: estornarPagamento(item.parcela, hoje()) as "EM_DIA" | "ATRASADA",
    }));
    await pagamentoRepository.removerComEstorno(id, estornos);
  },

  // Tira uma parcela do pagamento (estorno). Se não sobrar nenhuma, apaga o pagamento.
  async removerParcela(idPagamento: number, idItem: number) {
    const pagamento = await buscarOuFalhar(idPagamento);
    const item = pagamento.pagamentoParcelas.find((p) => p.id === idItem);
    if (!item) throw new BusinessError("O item informado não pertence a este pagamento");
    const status = estornarPagamento(item.parcela, hoje()) as "EM_DIA" | "ATRASADA";
    const apagarPagamento = pagamento.pagamentoParcelas.length === 1;
    await pagamentoRepository.removerItem(idPagamento, item.id, item.parcelaId, status, apagarPagamento);
    return pagamentoResponse(pagamento);
  },
};
