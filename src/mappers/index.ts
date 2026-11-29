// Funções que transformam os objetos do Prisma no JSON que a API devolve.
// Os formatos seguem o que o Spring (Jackson) produzia na versão em Java,
// para que o frontend continue funcionando sem mudanças:
// - datas de Aluno e de Treino em "dd/MM/yyyy" (tinham @JsonFormat);
// - datas de Matrícula, Parcela e Pagamento em "yyyy-MM-dd" (padrão do Jackson);
// - valores Decimal viram number.
import type {
  AgendaTreino,
  Aluno,
  Exercicio,
  ExercicioTreino,
  Matricula,
  PagamentoAluno,
  PagamentoParcela,
  Parcela,
  Plano,
  Treino,
} from "../generated/prisma/client";
import type { AgendaTreinoJson, AgendaTreinoResponse } from "../types/agendaTypes";
import type { AlunoJson, AlunoResponse } from "../types/alunoTypes";
import type { ExercicioJson, ExercicioResponse } from "../types/exercicioTypes";
import type { MatriculaJson, MatriculaResponse } from "../types/matriculaTypes";
import type { PagamentoAlunoJson, PagamentoAlunoResponse } from "../types/pagamentoTypes";
import type { ParcelaJson } from "../types/parcelaTypes";
import type { PlanoJson } from "../types/planoTypes";
import type { ExercicioTreinoJson, TreinoJson } from "../types/treinoTypes";
import {
  formatarDataBR,
  formatarDataHoraBR,
  formatarDataHoraISO,
  formatarDataISO,
} from "../utils/datas";

type Decimal = { toNumber(): number } | null;
const numero = (valor: Decimal) => (valor === null ? null : valor.toNumber());

type AlunoComAgenda = Aluno & { agenda?: AgendaTreino[] };

export function alunoJson(aluno: AlunoComAgenda): AlunoJson {
  return {
    id: aluno.id,
    nome: aluno.nome,
    email: aluno.email,
    cpf: aluno.cpf,
    dataNascimento: formatarDataBR(aluno.dataNascimento),
    endereco: aluno.endereco,
    tipoAluno: aluno.tipoAluno,
    ativo: aluno.ativo,
    telefone: aluno.telefone,
    objetivo: aluno.objetivo,
    anamnese: aluno.anamnese,
    ...(aluno.agenda && {
      agenda: aluno.agenda.map((item) => ({
        id: item.id,
        data: formatarDataHoraBR(item.data),
        checkIn: item.checkIn,
      })),
    }),
  };
}

export function alunoResponse(aluno: Aluno): AlunoResponse {
  return {
    id: aluno.id,
    nome: aluno.nome,
    email: aluno.email,
    tipoAluno: aluno.tipoAluno,
    objetivo: aluno.objetivo,
    anamnese: aluno.anamnese,
    ativo: aluno.ativo,
  };
}

export function planoJson(plano: Plano): PlanoJson {
  return {
    id: plano.id,
    descricao: plano.descricao,
    valor: plano.valor.toNumber(),
    duracaoMeses: plano.duracaoMeses,
    tipoPlano: plano.tipoPlano,
    ativo: plano.ativo,
  };
}

export function parcelaJson(parcela: Parcela): ParcelaJson {
  return {
    id: parcela.id,
    statusParcela: parcela.statusParcela,
    competencia: formatarDataISO(parcela.competencia),
    numeroParcela: parcela.numeroParcela,
    vencimentoParcela: formatarDataISO(parcela.vencimentoParcela),
    valorParcela: parcela.valorParcela.toNumber(),
  };
}

type MatriculaCompleta = Matricula & { plano: Plano; aluno: AlunoComAgenda; parcelas: Parcela[] };

export function matriculaJson(matricula: MatriculaCompleta): MatriculaJson {
  return {
    id: matricula.id,
    plano: planoJson(matricula.plano),
    aluno: alunoJson(matricula.aluno),
    statusMatricula: matricula.statusMatricula,
    dataInicio: formatarDataISO(matricula.dataInicio),
    parcelas: [...matricula.parcelas].sort((a, b) => a.numeroParcela - b.numeroParcela).map(parcelaJson),
  };
}

export function matriculaResponse(matricula: Matricula): MatriculaResponse {
  return {
    id: matricula.id,
    planoId: matricula.planoId,
    alunoId: matricula.alunoId,
    statusMatricula: matricula.statusMatricula,
    dataInicio: formatarDataISO(matricula.dataInicio),
  };
}

type PagamentoCompleto = PagamentoAluno & {
  aluno: Aluno;
  pagamentoParcelas: (PagamentoParcela & { parcela: Parcela })[];
};

export function pagamentoJson(pagamento: PagamentoCompleto): PagamentoAlunoJson {
  return {
    id: pagamento.id,
    aluno: alunoJson(pagamento.aluno),
    dataPagamento: formatarDataISO(pagamento.dataPagamento),
    valorPagamento: numero(pagamento.valorPagamento),
    formaPagamento: pagamento.formaPagamento,
    pagamentoParcelas: pagamento.pagamentoParcelas.map((item) => ({
      id: item.id,
      parcela: parcelaJson(item.parcela),
      valorAplicado: numero(item.valorAplicado),
    })),
  };
}

export function pagamentoResponse(pagamento: PagamentoAluno): PagamentoAlunoResponse {
  return {
    id: pagamento.id,
    alunoId: pagamento.alunoId,
    dataPagamento: formatarDataISO(pagamento.dataPagamento),
    valorPago: numero(pagamento.valorPagamento),
  };
}

export function exercicioJson(exercicio: Exercicio): ExercicioJson {
  return {
    id: exercicio.id,
    nome: exercicio.nome,
    descricao: exercicio.descricao,
    ativo: exercicio.ativo,
    linkVideo: exercicio.linkVideo,
  };
}

export function exercicioResponse(exercicio: Exercicio): ExercicioResponse {
  return {
    id: exercicio.id,
    nome: exercicio.nome,
    descricao: exercicio.descricao,
    link: exercicio.linkVideo,
    status: exercicio.ativo,
  };
}

type ExercicioTreinoCompleto = ExercicioTreino & { exercicio: Exercicio };

export function exercicioTreinoJson(item: ExercicioTreinoCompleto): ExercicioTreinoJson {
  return {
    id: item.id,
    exercicio: exercicioJson(item.exercicio),
    potencia: item.potencia,
    intensidade: item.intensidade,
    series: item.series,
    repeticoes: item.repeticoes,
    carga: item.carga,
    tempoDescanso: item.tempoDescanso,
    status: item.status,
    observacao: item.observacao,
  };
}

type TreinoCompleto = Treino & { aluno: AlunoComAgenda; exercicios: ExercicioTreinoCompleto[] };

export function treinoJson(treino: TreinoCompleto): TreinoJson {
  return {
    id: treino.id,
    nome: treino.nome,
    aluno: alunoJson(treino.aluno),
    dataCriacao: formatarDataBR(treino.dataCriacao),
    status: treino.status,
    exercicios: [...treino.exercicios].sort((a, b) => a.id - b.id).map(exercicioTreinoJson),
  };
}

export function agendaJson(agenda: AgendaTreino & { aluno: Aluno }): AgendaTreinoJson {
  return {
    id: agenda.id,
    aluno: alunoJson(agenda.aluno),
    data: formatarDataHoraBR(agenda.data),
    checkIn: agenda.checkIn,
  };
}

export function agendaResponse(agenda: AgendaTreino): AgendaTreinoResponse {
  return {
    id: agenda.id,
    alunoId: agenda.alunoId,
    dataEHorario: formatarDataHoraISO(agenda.data),
    checkin: agenda.checkIn,
  };
}
