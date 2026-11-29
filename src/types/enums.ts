// Valores aceitos em cada enum (os mesmos dos enums do Java).
export const TIPOS_ALUNO = ["ONLINE", "PRESENCIAL"] as const;
export const TIPOS_PLANO = ["MENSAL", "TRIMESTRAL", "SEMESTRAL", "ANUAL", "PERSONALIZADO"] as const;
export const STATUS_MATRICULA = ["ATIVO", "CANCELADO", "VENCIDO"] as const;
export const STATUS_PARCELA = ["PAGA", "ATRASADA", "EM_DIA", "CANCELADA"] as const;
export const FORMAS_PAGAMENTO = ["DINHEIRO", "CREDITO", "DEBITO", "PIX", "BOLETO"] as const;

export type TipoAluno = (typeof TIPOS_ALUNO)[number];
export type TipoPlano = (typeof TIPOS_PLANO)[number];
export type StatusMatricula = (typeof STATUS_MATRICULA)[number];
export type StatusParcela = (typeof STATUS_PARCELA)[number];
export type FormaPagamento = (typeof FORMAS_PAGAMENTO)[number];
