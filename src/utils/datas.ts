import { AppError } from "../errors/AppError";

// Datas sem fuso (LocalDate e LocalDateTime no Java) são guardadas como Date
// em UTC: 14/03/1998 vira 1998-03-14T00:00:00.000Z. Assim o dia nunca "volta"
// por causa do fuso de Brasília. Para ler a data e a hora atuais usamos o
// fuso configurado em TZ (padrão: America/Sao_Paulo).

const FUSO = process.env.TZ || "America/Sao_Paulo";

function partesAgora() {
  const partes = new Intl.DateTimeFormat("en-CA", {
    timeZone: FUSO,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const valor = (tipo: string) => Number(partes.find((p) => p.type === tipo)!.value);
  return {
    ano: valor("year"),
    mes: valor("month"),
    dia: valor("day"),
    hora: valor("hour"),
    minuto: valor("minute"),
    segundo: valor("second"),
  };
}

// Equivale a LocalDate.now()
export function hoje(): Date {
  const { ano, mes, dia } = partesAgora();
  return new Date(Date.UTC(ano, mes - 1, dia));
}

// Equivale a LocalDateTime.now()
export function agora(): Date {
  const { ano, mes, dia, hora, minuto, segundo } = partesAgora();
  return new Date(Date.UTC(ano, mes - 1, dia, hora, minuto, segundo));
}

const dois = (n: number) => String(n).padStart(2, "0");

// "dd/MM/yyyy" -> Date (o mesmo formato do @JsonFormat do Java)
export function lerDataBR(texto: unknown, campo: string): Date {
  const correspondencia = typeof texto === "string" ? /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(texto.trim()) : null;
  if (!correspondencia) {
    throw new AppError(`${campo} deve estar no formato dd/MM/yyyy`, 400);
  }
  const [, dia, mes, ano] = correspondencia.map(Number);
  const data = new Date(Date.UTC(ano, mes - 1, dia));
  if (data.getUTCDate() !== dia || data.getUTCMonth() !== mes - 1) {
    throw new AppError(`${campo} não é uma data válida`, 400);
  }
  return data;
}

// "dd/MM/yyyy HH:mm" -> Date
export function lerDataHoraBR(texto: unknown, campo: string): Date {
  const correspondencia =
    typeof texto === "string" ? /^(\d{2})\/(\d{2})\/(\d{4}) (\d{2}):(\d{2})$/.exec(texto.trim()) : null;
  if (!correspondencia) {
    throw new AppError(`${campo} deve estar no formato dd/MM/yyyy HH:mm`, 400);
  }
  const [, dia, mes, ano, hora, minuto] = correspondencia.map(Number);
  return new Date(Date.UTC(ano, mes - 1, dia, hora, minuto));
}

// Date -> "dd/MM/yyyy"
export function formatarDataBR(data: Date | null | undefined): string | null {
  if (!data) return null;
  return `${dois(data.getUTCDate())}/${dois(data.getUTCMonth() + 1)}/${data.getUTCFullYear()}`;
}

// Date -> "yyyy-MM-dd" (formato padrão do Jackson para LocalDate sem @JsonFormat)
export function formatarDataISO(data: Date | null | undefined): string | null {
  if (!data) return null;
  return data.toISOString().slice(0, 10);
}

// Date -> "dd/MM/yyyy HH:mm"
export function formatarDataHoraBR(data: Date | null | undefined): string | null {
  if (!data) return null;
  return `${formatarDataBR(data)} ${dois(data.getUTCHours())}:${dois(data.getUTCMinutes())}`;
}

// Date -> "yyyy-MM-ddTHH:mm:ss" (padrão do Jackson para LocalDateTime)
export function formatarDataHoraISO(data: Date | null | undefined): string | null {
  if (!data) return null;
  return data.toISOString().slice(0, 19);
}

// Equivale a LocalDate.plusMonths(n): se o dia não existir no mês de destino,
// usa o último dia do mês (31/01 + 1 mês = 28/02 ou 29/02).
export function somarMeses(data: Date, meses: number): Date {
  const ano = data.getUTCFullYear();
  const mes = data.getUTCMonth() + meses;
  const ultimoDia = new Date(Date.UTC(ano, mes + 1, 0)).getUTCDate();
  return new Date(Date.UTC(ano, mes, Math.min(data.getUTCDate(), ultimoDia)));
}

export function somarMinutos(data: Date, minutos: number): Date {
  return new Date(data.getTime() + minutos * 60_000);
}

export function primeiroDiaDoMes(data: Date): Date {
  return new Date(Date.UTC(data.getUTCFullYear(), data.getUTCMonth(), 1));
}

export function mesmaData(a: Date | null | undefined, b: Date | null | undefined): boolean {
  return !!a && !!b && a.getTime() === b.getTime();
}
