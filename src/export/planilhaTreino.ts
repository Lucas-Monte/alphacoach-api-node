import ExcelJS from "exceljs";
import { formatarDataBR } from "../utils/datas";
import type { treinoService } from "../services/treinoService";

// Gera a ficha de treino em .xlsx com o mesmo layout da versão em Java
// (PlanilhaTreinoDownloadController.java, feito com Apache POI).

type TreinoCompleto = Awaited<ReturnType<typeof treinoService.buscarParaPlanilha>>;

const AZUL_ESCURO = "FF1F2A44";
const AZUL_GELO = "FFE8ECF4";
const CINZA_80 = "FF333333";
const CINZA_25 = "FFC0C0C0";

const bordas = (cor: string): Partial<ExcelJS.Borders> => ({
  top: { style: "thin", color: { argb: cor } },
  left: { style: "thin", color: { argb: cor } },
  bottom: { style: "thin", color: { argb: cor } },
  right: { style: "thin", color: { argb: cor } },
});

const preenchimento = (cor: string): ExcelJS.Fill => ({ type: "pattern", pattern: "solid", fgColor: { argb: cor } });

// O Excel não aceita alguns caracteres e mais de 31 letras no nome da aba.
function nomeDaAba(texto: string) {
  return texto.replace(/[\\/?*[\]:]/g, " ").slice(0, 31);
}

export async function gerarPlanilhaTreino(treino: TreinoCompleto): Promise<Buffer> {
  const wb = new ExcelJS.Workbook();
  const sheet = wb.addWorksheet(nomeDaAba(`Treino ${treino.aluno.nome}`));

  // Linha 1: cabeçalho mesclado de A até I
  sheet.mergeCells("A1:I1");
  const cabecalho = sheet.getCell("A1");
  cabecalho.value = "ALPHACOACH - FICHA DE TREINO";
  cabecalho.alignment = { horizontal: "center", vertical: "middle" };
  cabecalho.fill = preenchimento(AZUL_ESCURO);
  cabecalho.font = { name: "Arial", size: 16, bold: true, color: { argb: "FFFFFFFF" } };
  sheet.getRow(1).height = 42 * 0.75;

  // Linhas 3 a 6: dados do aluno e do treino (valor mesclado de B até D)
  const tituloInfo: Partial<ExcelJS.Style> = {
    alignment: { horizontal: "left", vertical: "middle", wrapText: true },
    fill: preenchimento(AZUL_GELO),
    border: bordas(CINZA_80),
    font: { name: "Arial", bold: true, color: { argb: "FF000000" } },
  };
  const valorInfo: Partial<ExcelJS.Style> = {
    alignment: { horizontal: "left", vertical: "middle" },
    border: bordas(CINZA_80),
    font: { name: "Arial", color: { argb: "FF000000" } },
  };
  const informacoes: [string, string | Date | null][] = [
    ["Aluno", treino.aluno.nome],
    ["Objetivo", treino.aluno.objetivo],
    ["Treino", treino.nome],
    ["Data de Criação", treino.dataCriacao],
  ];
  informacoes.forEach(([titulo, valor], i) => {
    const linha = 3 + i;
    sheet.mergeCells(`B${linha}:D${linha}`);
    const celTitulo = sheet.getCell(`A${linha}`);
    celTitulo.value = titulo;
    celTitulo.style = tituloInfo;
    const celValor = sheet.getCell(`B${linha}`);
    celValor.value = valor instanceof Date ? formatarDataBR(valor) : (valor ?? "");
    celValor.style = valorInfo;
  });

  // Linha 9: títulos da tabela de exercícios
  const titulos = [
    "Exercício",
    "Séries",
    "Repetições",
    "Carga",
    "Descanso (em segundos)",
    "Intensidade",
    "Concluído",
    "Link do vídeo",
    "Observações",
  ];
  const linhaTitulos = sheet.getRow(9);
  titulos.forEach((titulo, i) => {
    const cel = linhaTitulos.getCell(i + 1);
    cel.value = titulo;
    cel.style = {
      alignment: { horizontal: "center", vertical: "middle" },
      fill: preenchimento(AZUL_ESCURO),
      border: bordas(CINZA_25),
      font: { name: "Arial", bold: true, color: { argb: "FFFFFFFF" } },
    };
  });

  // A partir da linha 10: um exercício por linha, alternando o fundo
  const exercicios = [...treino.exercicios].sort((a, b) => a.id - b.id);
  exercicios.forEach((item, i) => {
    const indice = 9 + i; // índice começando em 0, como no POI
    const linha = sheet.getRow(indice + 1);
    const valores = [
      item.exercicio.nome,
      item.series,
      item.repeticoes,
      item.carga,
      item.tempoDescanso ?? "",
      item.intensidade ?? "",
      "Não",
      item.exercicio.linkVideo ?? "",
      item.observacao ?? "",
    ];
    valores.forEach((valor, coluna) => {
      const cel = linha.getCell(coluna + 1);
      cel.value = valor;
      cel.style = {
        alignment: { horizontal: "center", vertical: "middle", wrapText: true },
        border: bordas(CINZA_25),
        font: { name: "Arial", color: { argb: "FF000000" } },
        ...(indice % 2 !== 0 && { fill: preenchimento(AZUL_GELO) }),
      };
    });
    // Coluna "Concluído" com lista Sim/Não
    linha.getCell(7).dataValidation = { type: "list", allowBlank: true, formulae: ['"Sim,Não"'] };
  });

  // Largura das colunas: tamanho do maior texto + folga, entre 10 e 50
  sheet.columns.forEach((coluna, i) => {
    let maior = 0;
    coluna.eachCell?.({ includeEmpty: false }, (cel) => {
      // Igual ao autoSizeColumn do POI: células mescladas não contam
      if (cel.isMerged) return;
      maior = Math.max(maior, String(cel.value ?? "").length);
    });
    const largura = Math.max(10, Math.min(maior + 3, 50));
    coluna.width = i === 1 ? Math.max(largura, (170 * 32) / 256) : largura;
  });

  return Buffer.from(await wb.xlsx.writeBuffer());
}
