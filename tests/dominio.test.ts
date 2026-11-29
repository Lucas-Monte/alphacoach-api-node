import assert from "node:assert/strict";
import { test } from "node:test";
import { Prisma } from "../src/generated/prisma/client";
import { realizarCheckIn } from "../src/domain/agenda";
import { validarLink } from "../src/domain/exercicio";
import { cancelarMatricula } from "../src/domain/matricula";
import { gerarParcelas } from "../src/domain/plano";
import { cancelar, estornarPagamento, pagar } from "../src/domain/parcela";
import { lerDataBR, somarMeses } from "../src/utils/datas";
import { lerId } from "../src/utils/validacao";

test("gerarParcelas divide o valor e joga o resto na última parcela", () => {
  const parcelas = gerarParcelas(new Prisma.Decimal(100), 3).map((p) => p.toFixed(2));
  assert.deepEqual(parcelas, ["33.33", "33.33", "33.34"]);
});

test("parcela paga não pode ser paga de novo nem cancelada", () => {
  const vencimento = lerDataBR("10/12/2026", "vencimento");
  assert.equal(pagar({ statusParcela: "EM_DIA", vencimentoParcela: vencimento }), "PAGA");
  assert.throws(() => pagar({ statusParcela: "PAGA", vencimentoParcela: vencimento }), /já está paga/);
  assert.throws(() => cancelar({ statusParcela: "PAGA" }), /Estorne/);
});

test("estorno volta para ATRASADA quando o vencimento já passou", () => {
  const hoje = lerDataBR("15/12/2026", "hoje");
  const parcela = { statusParcela: "PAGA" as const, vencimentoParcela: lerDataBR("10/12/2026", "v") };
  assert.equal(estornarPagamento(parcela, hoje), "ATRASADA");
});

test("cancelar matrícula cancela só as parcelas em aberto", () => {
  const ids = cancelarMatricula("ATIVO", [
    { id: 1, statusParcela: "PAGA" },
    { id: 2, statusParcela: "EM_DIA" },
    { id: 3, statusParcela: "ATRASADA" },
  ]);
  assert.deepEqual(ids, [2, 3]);
  assert.throws(() => cancelarMatricula("CANCELADO", []), /ja cancelada/);
});

test("somarMeses usa o último dia do mês quando o dia não existe", () => {
  const data = somarMeses(lerDataBR("31/01/2027", "d"), 1);
  assert.equal(data.toISOString().slice(0, 10), "2027-02-28");
});

test("check-in só na janela de 30 minutos", () => {
  const aula = { checkIn: false, data: new Date(Date.UTC(2026, 10, 29, 10, 0)) };
  assert.doesNotThrow(() => realizarCheckIn(aula, new Date(Date.UTC(2026, 10, 29, 9, 40))));
  assert.throws(() => realizarCheckIn(aula, new Date(Date.UTC(2026, 10, 29, 9, 0))), /antecedencia/);
  assert.throws(() => realizarCheckIn(aula, new Date(Date.UTC(2026, 10, 29, 11, 0))), /atraso/);
});

test("validarLink aceita só http/https e recusa texto com espaço", () => {
  assert.equal(validarLink("https://youtu.be/abc"), true);
  assert.equal(validarLink("nao-e-url"), false);
  assert.throws(() => validarLink("video sem url"), /URL com formato inválido/);
});

test("lerId recusa ids que não são inteiros positivos", () => {
  assert.equal(lerId("7"), 7);
  assert.throws(() => lerId("abc"), /não é válido/);
  assert.throws(() => lerId("0"), /não é válido/);
});
