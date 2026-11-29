# AlphaCoach – API em Node.js

API REST do AlphaCoach reescrita em **Node.js + Express + Prisma + PostgreSQL**, a partir da versão em Java/Spring Boot (repositório `AlphaCoach-TIC`). As rotas, os formatos de JSON e as regras de negócio são os mesmos, então o frontend em React consome esta API sem mudar os serviços.

Ela cobre o ciclo completo do aluno do personal trainer Tiago: cadastro, matrícula em um plano com geração automática das parcelas, pagamento e estorno, agenda com check-in, biblioteca de exercícios, montagem de treinos e download da ficha de treino em `.xlsx`.

## Tecnologias

| Item | Uso |
|---|---|
| Node.js 20+ e TypeScript | linguagem e tipagem |
| Express 5 | rotas e middlewares HTTP |
| Prisma 7 (`prisma-client` + `@prisma/adapter-pg`) | acesso ao PostgreSQL e migrations |
| PostgreSQL | banco de dados |
| jsonwebtoken + bcryptjs | login com JWT e senha em hash |
| ExcelJS | ficha de treino em `.xlsx` |
| tsx | executa o TypeScript em desenvolvimento |

## Como rodar

```bash
# 1) PostgreSQL rodando na porta 5432, com o banco "alphacoach" criado

# 2) Dependências e variáveis de ambiente
npm install
cp .env.example .env          # ajuste a senha do banco e o SECRET

# 3) Banco: cria as tabelas e gera o Prisma Client em src/generated/prisma
npx prisma migrate dev
npx prisma generate

# 4) API em http://localhost:3000
npm run dev                   # tsx watch src/server.ts

# (opcional) ver os dados: npx prisma studio -> http://localhost:5555
```

Para entrar no sistema é preciso um usuário:

```bash
curl -X POST http://localhost:3000/auth/register -H "Content-Type: application/json" \
  -d '{"name":"Tiago Pereira Taveira","email":"tiago@alphacoach.com","password":"senha123","cpf":"111.222.333-44"}'
```

Testes das regras de negócio: `npm test`. Checagem de tipos: `npm run typecheck`.

## Estrutura

```
prisma/
  schema.prisma            modelos e enums (mesmos nomes de tabelas da versão Java)
  migrations/              SQL de criação das tabelas
src/
  server.ts                sobe o servidor
  app.ts                   CORS, express.json(), rotas e tratamento de erros
  routes/                  uma rota por entidade; index.ts aplica a autenticação
  controllers/             recebem a requisição e devolvem o status HTTP
  services/                validação do corpo e regras de negócio
  domain/                  regras que ficavam nas entidades Java (gerarParcelas, pagar, cancelar...)
  repositories/            acesso ao banco com o Prisma
  mappers/                 transformam o registro do banco no JSON da resposta
  types/                   DTOs de entrada e saída (equivalentes aos records de dto/ do Java)
  middlewares/             autenticação JWT e tratamento de erros
  errors/                  AppError, BusinessError, NotFoundError, CheckInError, UnauthorizedError
  export/                  geração da planilha de treino
  utils/                   datas (dd/MM/yyyy) e validações
tests/                     testes das regras de domínio (node:test)
```

## Rotas

Todas exigem `Authorization: Bearer <token>`, exceto `/auth/login` e `/auth/register`.

| Recurso | Rotas |
|---|---|
| Autenticação | `POST /auth/register`, `POST /auth/login` |
| Alunos | `GET /alunos` (ativos), `GET /alunos/todos`, `GET /alunos/:id`, `POST /alunos`, `PATCH /alunos/:id`, `PATCH /alunos/:id/remover`, `PATCH /alunos/:id/recuperar` |
| Planos | `GET /planos`, `GET /planos/:id`, `POST /planos`, `PATCH /planos/:id`, `PATCH /planos/:id/ativar`, `PATCH /planos/:id/desativar` |
| Matrículas | `GET /matricula` (ativas), `GET /matricula/todos`, `GET /matricula/:id`, `POST /matricula`, `PATCH /matricula/:id`, `PATCH /matricula/:id/desativar` |
| Parcelas | `POST /parcela/:id` (vencimento), `PATCH /parcela/:id/estornar`, `PATCH /parcela/:id/cancelar`, `PATCH /parcela/:id/atualizar/status` |
| Pagamentos | `GET /pagamento`, `GET /pagamento/:id`, `POST /pagamento`, `PATCH /pagamento/:id`, `DELETE /pagamento/:id`, `DELETE /pagamento/:id/remover/:idItem` |
| Exercícios | `GET /exercicios` (ativos), `GET /exercicios/todos`, `GET /exercicios/:id`, `POST /exercicios`, `PATCH /exercicios/:id`, `PATCH /exercicios/:id/remover`, `PATCH /exercicios/:id/recuperarExercicio` |
| Exercícios do treino | `GET /exerciciotreino`, `GET /exerciciotreino/:id`, `PATCH /exerciciotreino/:id`, `DELETE /exerciciotreino/:id` |
| Treinos | `GET /treinos`, `GET /treinos/:id`, `POST /treinos`, `PATCH /treinos/:id`, `PATCH /treinos/:id/ativar`, `PATCH /treinos/:id/desativar`, `GET /treinos/:id/relatorio/download` |
| Agenda | `GET /agendatreino`, `GET /agendatreino/:id`, `POST /agendatreino`, `PATCH /agendatreino/:id`, `PATCH /agendatreino/:id/realiza/checkin`, `PATCH /agendatreino/:id/cancelar/checkin`, `PATCH /agendatreino/:id/reagendar/data`, `DELETE /agendatreino/:id` |

Listas vazias em `/alunos`, `/alunos/todos`, `/matricula`, `/matricula/todos` e `/exercicios` respondem **204 No Content**, como na versão Java.

## Erros

Todo erro volta no mesmo formato do `ErrorResponse` do Java:

```json
{ "timestamp": "29/11/2026 10:26", "status": 400, "message": "Nome é obrigatório", "path": "/alunos" }
```

| Status | Quando |
|---|---|
| 400 | campo obrigatório vazio, formato inválido, id que não é número, regra de negócio |
| 401 | sem token, token inválido/expirado, e-mail ou senha errados |
| 404 | registro ou rota inexistente |
| 422 | check-in fora da janela de 30 minutos ou repetido |
| 500 | erro inesperado |

## Diferenças em relação à versão Java

As regras de negócio foram mantidas. As mudanças abaixo corrigem respostas que, no Java, caíam em erro 500 ou não traziam mensagem:

- **Validação:** campos obrigatórios vazios respondem 400 com a mensagem do DTO (no Java, o corpo padrão do Spring não trazia `message`).
- **Registro inexistente:** 404 com mensagem em todas as rotas (no Java, várias rotas lançavam `RuntimeException` e respondiam 500).
- **CPF repetido, exercício repetido e agenda repetida:** 400 com mensagem (no Java, `IllegalArgumentException` virava 500).
- **Desativar exercício:** funciona e recusa com 400 quando o exercício está em algum treino (no Java, o `ExercicioTreinoRepository` não era injetado no `ExerciciosService` e a rota sempre dava 500).
- **Token ausente ou inválido:** 401 (no Java, o Spring Security respondia 403, e o frontend não voltava para o login).
- **Check-in antes ou depois da janela:** 422 (no Java, só o check-in repetido era 422; os outros dois davam 500).
- **Plano:** duração mínima de 1 mês e valor não negativo (no Java, duração 0 causava divisão por zero ao gerar parcelas).
- **JSON:** nas listagens, a parcela não repete o objeto matrícula dentro dela.
- **Swagger:** não foi portado.
