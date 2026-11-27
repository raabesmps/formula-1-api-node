# 🏎️ Fórmula 1 API: Node.js + Fastify + TypeScript

[![ci](https://github.com/raabesmps/formula-1-api-node/actions/workflows/ci.yml/badge.svg)](https://github.com/raabesmps/formula-1-api-node/actions/workflows/ci.yml)
![Node.js](https://img.shields.io/badge/Node.js-%3E%3D22-339933?logo=node.js&logoColor=white)
![Fastify](https://img.shields.io/badge/Fastify-5-000000?logo=fastify&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)

Desafio de projeto da **DIO**: uma **API mínima** de Fórmula 1 com **Fastify** e TypeScript, com equipes e pilotos do **grid de 2026**.

Projeto de referência da aula: [digitalinnovationone/node-formula-1](https://github.com/digitalinnovationone/node-formula-1).

![Documentação Swagger da API](docs/swagger.png)

## 🚀 Como rodar

Requisito: **Node.js 22.9 ou superior**.

```bash
git clone https://github.com/raabesmps/formula-1-api-node.git
cd formula-1-api-node
npm install
npm run start:dev
```

Abra **http://localhost:3333/docs** para ver e testar a API no navegador.

| Script | O que faz |
|---|---|
| `npm run start:dev` | roda o TypeScript direto com `tsx` |
| `npm run start:watch` | o mesmo, reiniciando a cada alteração |
| `npm run typecheck` | confere os tipos com `tsc` |
| `npm test` | roda os testes |
| `npm run start:dist` | gera o build com `tsup` e roda o JavaScript final |

Variáveis de ambiente (copie o `.env.example` para `.env`): `PORT` (padrão `3333`), `HOST` (padrão `127.0.0.1`; use `0.0.0.0` em contêiner) e `LOG_LEVEL` (padrão `info`).

## 📡 Endpoints

| Método | Rota | O que devolve |
|---|---|---|
| `GET` | `/teams` | as 11 equipes · filtro `?country=italia` |
| `GET` | `/teams/:id` | uma equipe com a dupla de pilotos |
| `GET` | `/teams/:id/drivers` | os pilotos de uma equipe |
| `GET` | `/drivers` | os 22 pilotos · filtros `?team=ferrari` e `?nationality=brasil` |
| `GET` | `/drivers/:id` | um piloto |
| `GET` | `/health` | status do servidor |
| `GET` | `/docs` | documentação interativa (Swagger UI) |

- **`:id` aceita o número ou o slug**: `/drivers/20` e `/drivers/gabriel-bortoleto` devolvem o mesmo piloto. Isso mantém a rota numérica da aula e deixa a URL legível.
- Os filtros **ignoram acentos e maiúsculas** (`?country=italia` encontra "Itália"), e `?team=` aceita id, slug ou nome.

**Exemplo:** `GET /drivers?nationality=brasil`

```json
{
  "drivers": [
    {
      "id": 20,
      "slug": "gabriel-bortoleto",
      "name": "Gabriel Bortoleto",
      "nationality": "Brasil",
      "teamId": 10,
      "team": "Audi"
    }
  ]
}
```

### Erros

Todos os erros têm o mesmo formato, com a mensagem em português:

| Situação | Status | Exemplo de `message` |
|---|---|---|
| `:id` com caracteres inválidos | `400` | `Parâmetro "id" inválido na URL: use o id numérico ou o slug, como 20 ou gabriel-bortoleto.` |
| filtro vazio (`?team=`) | `400` | `Parâmetro "team" inválido na query: não pode ficar vazio.` |
| piloto ou equipe que não existe | `404` | `Piloto não encontrado.` |
| rota que não existe | `404` | `Rota GET /circuits não encontrada.` |

```json
{ "statusCode": 404, "error": "Not Found", "message": "Piloto não encontrado." }
```

## ✅ O que o projeto pede

- [x] API mínima com **Fastify** e TypeScript
- [x] `GET /teams` lista as equipes
- [x] `GET /drivers` lista os pilotos
- [x] `GET /drivers/:id` busca um piloto, com **404** quando não existe
- [x] **CORS** liberado
- [x] Desenvolvimento com `tsx` e build com `tsup`

## 🔧 Melhorias e correções em relação ao código da aula

| No código da aula | Aqui |
|---|---|
| 🐛 **Dois pilotos com `id: 2`** (Hamilton e Norris): `/drivers/2` nunca encontrava o Norris | Ids e slugs únicos, garantidos por teste |
| 🐛 Porta fixa no código (`3333`): a variável `PORT` do `.env` era ignorada | `PORT` e `HOST` lidos do ambiente, com validação |
| 🐛 `start:dist` rodava `dist/src/index.js`, que não existe | Roda o `dist/server.js` que o `tsup` gera |
| 🐛 `/drivers/abc` virava `parseInt` → `NaN` → 404 | Validação por **JSON Schema**: entrada inválida é **400** com mensagem clara |
| Dados desatualizados, com equipes que nem existem mais (Toro Rosso, AlphaTauri, Alfa Romeo, "Uralkali Haas") e só 3 pilotos | **Grid de 2026**: 11 equipes (com Audi e Cadillac), 22 pilotos e motor de cada equipe |
| Só `/teams`, `/drivers` e `/drivers/:id` | Mais `/teams/:id`, `/teams/:id/drivers`, filtros e `/health` |
| Tudo num arquivo só (`server.ts`) | Camadas: dados → repositório → rotas, com app separado do servidor |
| Resposta montada à mão, sem schema | Schemas de resposta: serialização mais rápida e nenhum campo vaza sem querer |
| README do boilerplate, sem nada sobre a API | README da API, com endpoints, exemplos e erros |
| Sem testes | 22 testes com `app.inject()`, sem abrir porta |
| `.env` commitado | `.env.example` no git e `.env` no `.gitignore` |
| Desligamento abrupto | `SIGINT`/`SIGTERM` fecham o servidor terminando as requisições em andamento |

## ✨ A novidade: documentação interativa (Swagger)

A API se **documenta sozinha**. Os mesmos JSON Schemas que validam a entrada e formatam a saída geram a especificação **OpenAPI 3**, servida em:

- **`/docs`**: Swagger UI, onde dá para ler cada rota e **testar direto no navegador** (botão "Try it out");
- **`/docs/json`**: a especificação em JSON, para importar no Postman, Insomnia ou gerar clientes.

Como a documentação sai do código, ela nunca fica desatualizada: mudou o schema, mudou o `/docs`. E a raiz `/` redireciona para lá.

## 🏁 Sobre os dados

`src/data/grid-2026.ts` traz o **grid de abertura da temporada 2026**: 11 equipes, incluindo as estreantes **Audi** (antiga Sauber) e **Cadillac**, e 22 pilotos, com o brasileiro **Gabriel Bortoleto** na Audi. Trocas de piloto durante a temporada podem não estar refletidas. Os dados servem para o exercício e não são uma fonte oficial.

## 🧱 Arquitetura

```
src/
├── server.ts                  # lê PORT/HOST, sobe o servidor, desliga com calma
├── app.ts                     # monta o Fastify: CORS, Swagger, schemas, erros e rotas
├── routes/
│   ├── teams.ts               # /teams, /teams/:id, /teams/:id/drivers
│   └── drivers.ts             # /drivers, /drivers/:id
├── schemas/f1-schemas.ts      # JSON Schemas: validação, serialização e documentação
├── repositories/f1-repository.ts  # busca e filtros (a única camada que conhece os dados)
├── data/grid-2026.ts          # equipes e pilotos
├── models/f1.ts               # tipos
└── utils/text.ts              # comparação sem acento
test/api.test.ts               # testes com node:test + app.inject()
```

Separar **`app.ts`** (monta a aplicação) de **`server.ts`** (abre a porta) permite testar tudo com `app.inject()`, que simula requisições HTTP sem rede.

## 🧪 Testes

```bash
npm test
```

São 22 testes com o test runner nativo do Node:
- **integridade dos dados:** ids e slugs únicos, duas vagas por equipe;
- **cada rota e cada filtro**, por número e por slug;
- **erros:** 404 e 400 em português, formato padronizado, nenhum campo vazando fora do schema;
- **sistema:** OpenAPI com todas as rotas, redirecionamento da raiz e CORS.

O GitHub Actions roda typecheck, testes, `npm audit`, build e um teste de fumaça do servidor de produção em Node 22 e 24 a cada push.

## 📄 Licença

[MIT](LICENSE)
