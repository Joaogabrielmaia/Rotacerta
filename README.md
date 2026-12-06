# RotaCerta

Sistema de gestão de pedidos e entregas: cadastro de clientes e entregadores, cálculo de frete, controle do ciclo de vida do pedido e painel web de acompanhamento.

Projeto do Trabalho Prático de **Gerência de Configuração e Evolução de Software** (PUC Minas) — **Grupo 5 · TeamCity**.

| Integrante | Papel no plano de GC |
| --- | --- |
| João Gabriel Maia da Costa | Gerente de configuração |
| João Vitor Santana Lopes | Engenheiro de build e integração (TeamCity) |
| João Vitor Tolentino | Responsável por testes de unidade e integração |
| Lucas Alves Resende | Responsável por testes de aceitação |
| Pedro Maia da Costa Silva | Responsável por implantação e infraestrutura |
| Lorran Pedro Avelar Xavier | Desenvolvedor e auditor de configuração |

## Stack

- Node.js 22 + TypeScript + Express 5, validação com Zod
- Vitest + Supertest (unidade e integração), Cucumber (aceitação em português)
- ESLint, `npm audit`
- Docker, TeamCity (Kotlin DSL), Docker Hub e Render (plano gratuito)

## Como rodar

```bash
npm ci
npm run dev          # http://localhost:3000
```

Ou com Docker:

```bash
docker compose up --build
```

## Testes

```bash
npm run test:unit          # 48 testes, cobertura mínima de 90%
npm run test:integration   # 24 testes da API HTTP
npm run build && npm start # em outro terminal:
BASE_URL=http://localhost:3000 npm run test:acceptance   # 10 cenários BDD
```

Para reproduzir o pipeline inteiro na máquina: `ci/pipeline-local.sh`.

## Pipeline de implantação

```
commit na main ──► 01 Commit ──► 02 Aceitação ──► 03 Lançamento ──► Render
                   build          imagem Docker     push Docker Hub
                   lint/audit     container         deploy hook
                   unidade        Cucumber          smoke test
                   integração                       tag vX.Y.Z
```

- Configuração versionada em [`.teamcity/settings.kts`](.teamcity/settings.kts).
- A imagem é construída **uma única vez** na etapa de aceitação e a mesma imagem testada é promovida para produção.
- Cada build da `main` recebe a versão `1.0.<contador>`, que aparece em `/health`, nos rótulos da imagem e na tag Git criada após o lançamento.

Passo a passo para configurar o TeamCity, o Docker Hub e o Render: [`docs/IMPLANTACAO.md`](docs/IMPLANTACAO.md).

## API

| Método | Rota | Descrição |
| --- | --- | --- |
| GET | `/health` | Status, versão e commit implantados |
| GET/POST | `/api/clientes` | Lista (filtro `?cidade=`) e cadastra clientes |
| GET | `/api/clientes/:id/pedidos` | Pedidos de um cliente |
| GET/POST | `/api/entregadores` | Lista (filtro `?ativos=true`) e cadastra entregadores |
| PATCH | `/api/entregadores/:id/ativo` | Ativa ou desativa entregador |
| GET/POST | `/api/pedidos` | Lista (filtros `status`, `clienteId`, `entregadorId`) e cria pedidos |
| POST | `/api/pedidos/simular-frete` | Calcula frete e prazo sem criar pedido |
| POST | `/api/pedidos/:id/atribuir` | Atribui a um entregador (respeita capacidade do veículo) |
| POST | `/api/pedidos/:id/iniciar-rota` · `/concluir` · `/desatribuir` · `/cancelar` | Transições de status |
| GET | `/api/relatorios/resumo` · `/entregadores` | Indicadores operacionais |

Fluxo de status: `PENDENTE → ATRIBUIDO → EM_ROTA → ENTREGUE`, com cancelamento permitido antes de sair para entrega.

## Estrutura

```
src/
  domain/        entidades, máquina de estados e regra de frete
  services/      regras de negócio
  repositories/  repositório em memória
  routes/        rotas HTTP
  validation/    esquemas de entrada
public/          painel web
tests/           unidade e integração
acceptance/      cenários Gherkin e passos do Cucumber
ci/              scripts usados pelo pipeline
.teamcity/       pipeline em Kotlin DSL
infra/teamcity/  servidor e agente TeamCity via Docker Compose
docs/            plano de GC e guia de implantação
```

## Convenções

Fluxo de branches, padrão de commits e versionamento estão em [`CONTRIBUTING.md`](CONTRIBUTING.md).
