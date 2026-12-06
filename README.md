# RotaCerta

Sistema web de gestão de pedidos e entregas, com pipeline de implantação contínua no TeamCity.

Trabalho Prático 1 de **Gerência de Configuração e Evolução de Software**, PUC Minas, Prof. Diego Barros. **Grupo 5 · TeamCity**.

| | |
| --- | --- |
| Sistema em produção | https://rotacerta-6zii.onrender.com ([`/health`](https://rotacerta-6zii.onrender.com/health) mostra a versão e o commit no ar) |
| Imagens Docker | https://hub.docker.com/r/joaogabrielmaia/rotacerta |
| Versões (tags) | https://github.com/Joaogabrielmaia/Rotacerta/tags |
| Servidor de CI/CD | TeamCity Cloud, `rotacerta-g5.teamcity.com` (acesso restrito ao grupo; prints abaixo) |
| Plano de GC (PDF) | [`docs/pgc/PGC-RC-001_Plano_de_Gerenciamento_de_Configuracao_v1.4.pdf`](docs/pgc/PGC-RC-001_Plano_de_Gerenciamento_de_Configuracao_v1.4.pdf) |
| Slides | [`docs/apresentacao/`](docs/apresentacao/) |

O plano gratuito do Render hiberna depois de 15 minutos sem uso. A primeira requisição pode levar cerca de 1 minuto.

## Sumário

1. [O que o trabalho pedia e onde está cada item](#1-o-que-o-trabalho-pedia-e-onde-está-cada-item)
2. [Equipe](#2-equipe)
3. [O sistema](#3-o-sistema)
4. [Plano de Gerenciamento de Configuração](#4-plano-de-gerenciamento-de-configuração)
5. [Pipeline de implantação](#5-pipeline-de-implantação)
6. [Provas da execução](#6-provas-da-execução)
7. [Testes](#7-testes)
8. [Como rodar](#8-como-rodar)
9. [API](#9-api)
10. [Estrutura do repositório](#10-estrutura-do-repositório)
11. [Lições aprendidas](#11-lições-aprendidas)

## 1. O que o trabalho pedia e onde está cada item

| Pedido da especificação | Como foi atendido | Prova |
| --- | --- | --- |
| Projeto com pelo menos 10 classes ou arquivos | 21 arquivos de código-fonte em `src/`, 9 classes | [`src/`](src/) |
| Pelo menos 20 métodos ou funções | Mais de 40 | [`src/`](src/) |
| Projeto testável | 86 testes automatizados: 51 de unidade, 24 de integração e 11 de aceitação | [seção 7](#7-testes) |
| PGC no modelo RUP, em PDF | PGC-RC-001 v1.4, seções do RUP, formatado no modelo SBC | [PDF](docs/pgc/PGC-RC-001_Plano_de_Gerenciamento_de_Configuracao_v1.4.pdf) · [fonte LaTeX](docs/pgc/fonte/) |
| Pipeline disparado por commit na `main` | VCS trigger do TeamCity na etapa 03, que puxa a cadeia inteira | [seção 6.2](#62-disparo-automático-pelo-merge-na-main) |
| Etapa de commit: build e testes de unidade e integração | `01 · Etapa de Commit` | [seção 5](#5-pipeline-de-implantação) |
| Etapa de aceitação com pelo menos um teste automatizado | `02 · Teste de Aceitação`: 11 cenários Cucumber contra o container | [seção 5](#5-pipeline-de-implantação) |
| Etapa de lançamento: deploy em servidor gratuito ou Docker | `03 · Lançamento`: imagem no Docker Hub e deploy no Render | [seção 6](#6-provas-da-execução) |
| Script de deploy | [`ci/deploy-render.sh`](ci/deploy-render.sh), [`ci/publish-image.sh`](ci/publish-image.sh), [`ci/smoke-test.sh`](ci/smoke-test.sh) | [`docs/IMPLANTACAO.md`](docs/IMPLANTACAO.md) |
| Apresentação de 10 minutos com lições aprendidas | 9 slides com roteiro de fala | [`docs/apresentacao/`](docs/apresentacao/) |

## 2. Equipe

| Integrante | Papel no plano de GC |
| --- | --- |
| João Gabriel Maia da Costa | Gerente de Configuração |
| João Vitor Santana Lopes | Build e Integração (TeamCity) |
| João Vitor Tolentino | Testes de Unidade e Integração |
| Lucas Alves Resende | Testes de Aceitação |
| Pedro Maia da Costa Silva | Implantação e Infraestrutura |
| Lorran Pedro Avelar Xavier | Auditor de Configuração |

## 3. O sistema

O RotaCerta cadastra clientes e entregadores, calcula o frete pelo peso, pela distância e pela prioridade, controla o ciclo de vida do pedido e mostra indicadores operacionais num painel web.

Ciclo do pedido: `PENDENTE → ATRIBUIDO → EM_ROTA → ENTREGUE`. O cancelamento só é permitido antes de o pedido sair para entrega, e a atribuição respeita a capacidade do veículo.

![Painel do RotaCerta em produção](docs/img/04-producao-painel.jpg)

*Painel em produção no Render, com a versão implantada pelo pipeline no canto superior.*

**Tecnologias:** Node.js 22, TypeScript, Express 5 e Zod; Vitest e Supertest; Cucumber e Playwright; ESLint e `npm audit`; Docker, TeamCity Cloud (Kotlin DSL), Docker Hub e Render.

## 4. Plano de Gerenciamento de Configuração

O PGC define como o grupo controla cada mudança. Resumo:

- **Itens de configuração:** código, testes, pipeline, scripts, Dockerfile e documentos. Tudo fica versionado no Git.
- **Mudanças:** branch (`feature/`, `fix/`, `docs/`, `chore/`), pull request, build verde e merge. A `main` é protegida: exige PR, não permite bypass e bloqueia force-push. Todas as mudanças desde o PR #1 entraram por pull request.
- **Versões:** o TeamCity gera `1.0.N`. A mesma versão aparece em `/health`, nos rótulos da imagem, na tag Docker e na tag Git `v1.0.N`.
- **Baselines:** `v1.0.0` (arranque manual) e uma `v1.0.N` a cada lançamento verde.
- **Papéis e CCB:** seis papéis e um comitê para mudanças de MINOR/MAJOR, pipeline e infraestrutura.
- **Auditorias:** funcional, física e de processo. A auditoria interna da 1.0.0 achou 33 problemas, tratados nas mudanças do [CHANGELOG](CHANGELOG.md).

Documento completo: [PGC v1.4 (PDF)](docs/pgc/PGC-RC-001_Plano_de_Gerenciamento_de_Configuracao_v1.4.pdf).

## 5. Pipeline de implantação

![Pipeline de implantação](docs/img/pipeline.png)

O pipeline é código: está em [`.teamcity/settings.kts`](.teamcity/settings.kts) (Kotlin DSL) e o TeamCity monta as configurações a partir dele.

| Etapa | Disparo | O que faz |
| --- | --- | --- |
| 01 · Etapa de Commit | Push em qualquer branch; na `main`, como parte da cadeia | `npm ci`, ESLint, `npm audit`, compilação, 51 testes de unidade, 24 de integração e pacote `rotacerta-dist.tgz` com sha256. Publica o status no commit do GitHub. |
| 02 · Teste de Aceitação | Sucesso da 01, mesma revisão | Confere o sha256, monta a imagem Docker com esse `dist/`, sobe o container e roda 11 cenários Cucumber, incluindo o painel no navegador e o tempo de resposta. |
| 03 · Lançamento | Commit na `main` (VCS trigger) | Publica a imagem aprovada no Docker Hub (`1.0.N` e `latest`), aciona o deploy do Render, roda o smoke test em `/health` e cria a tag Git. |
| 04 · Rollback | Manual | Reimplanta uma versão já publicada e roda o smoke test. |

**Compilação única.** O TypeScript é compilado só na etapa 01. A imagem usa esse mesmo `dist/`, conferido por sha256, e é promovida da aceitação para a produção sem ser reconstruída. Assim, o que vai para o ar é exatamente o que foi testado.

**Branches.** Fora da `main` só roda a etapa 01, e o número do build leva o nome da branch (`1.0.2-docs-evidencia-pipeline`). Só a `main` implanta.

Passo a passo de configuração do TeamCity, Docker Hub e Render: [`docs/IMPLANTACAO.md`](docs/IMPLANTACAO.md).

## 6. Provas da execução

### 6.1 Primeira execução completa (1.0.1)

Em 06/12/2026, a primeira cadeia rodou no TeamCity Cloud sobre o commit `ff080f3`:

- 01 · Commit: 75 testes passaram, sem nenhuma vulnerabilidade.
- 02 · Aceitação: 11 cenários passaram. O hash do `dist/` foi `88eb60ba…`, igual ao da execução local.
- 03 · Lançamento: a imagem foi publicada com o digest `sha256:074a68e0…`, o mesmo da imagem testada, e o smoke test recebeu `"versao":"1.0.1"`.

Logs e detalhes: [`evidencias/teamcity/02-primeira-cadeia-1.0.1.md`](evidencias/teamcity/02-primeira-cadeia-1.0.1.md).

### 6.2 Disparo automático pelo merge na main

O merge do PR #7 criou o commit `334045f` na `main`. Ninguém clicou em nada: o VCS trigger enfileirou a cadeia sozinho, e a versão **1.0.3** estava no ar cerca de 3 minutos depois. O merge do PR #8 repetiu o processo e gerou a **1.0.5**. Detalhes: [`evidencias/teamcity/03-disparo-automatico-1.0.3.md`](evidencias/teamcity/03-disparo-automatico-1.0.3.md).

![Projeto no TeamCity com as quatro configurações](docs/img/01-teamcity-projeto.jpg)

*TeamCity: etapa 01 verde nas branches e na `main`, cadeia 1.0.5 completa (75 testes no commit, 11 na aceitação, lançamento verde).*

![Log da etapa de lançamento](docs/img/03-teamcity-log-lancamento.jpg)

*Log da 03 · Lançamento da 1.0.5: publicação no Docker Hub, deploy no Render e smoke test.*

![Cadeia de dependências](docs/img/02-teamcity-cadeia.jpg)

*Build chain: Commit → Aceitação → Lançamento sobre a mesma revisão.*

### 6.3 GitHub e Docker Hub

![Tags criadas pelo TeamCity](docs/img/05-github-tags.jpg)

*Tags criadas pelo pipeline após cada lançamento: v1.0.1, v1.0.3 e v1.0.5. A v1.0.0 é a baseline de arranque.*

![Commits com status do TeamCity](docs/img/06-github-commits-status.jpg)

*Histórico da `main`: toda mudança entra por pull request, e o TeamCity publica o resultado (✓) em cada commit.*

![Tags no Docker Hub](docs/img/07-dockerhub-tags.jpg)

*Docker Hub: `latest` e `1.0.5` apontam para o mesmo digest.*

### 6.4 Outras evidências

A pasta [`evidencias/`](evidencias/) guarda também as execuções locais: relatório de aceitação, cobertura, JUnit, shellcheck, hadolint, integridade do artefato e falhas introduzidas de propósito para provar que os testes detectam erros. O índice está em [`evidencias/README.md`](evidencias/README.md).

## 7. Testes

| Nível | Quantidade | Ferramenta | O que cobre |
| --- | --- | --- | --- |
| Unidade | 51 | Vitest | Frete, máquina de estados, serviços, repositório, validação e configuração |
| Integração | 24 | Vitest + Supertest | A API HTTP inteira dentro do processo |
| Aceitação | 11 | Cucumber + Playwright | Cenários em português contra o container, incluindo o painel no navegador e p95 abaixo de 500 ms |

Cobertura: 100% das linhas do núcleo (`domain`, `services`, `repositories` e `validation`) nos testes de unidade, e 91,66% das linhas de todo o `src/` somando unidade e integração.

Exemplo de cenário ([`acceptance/features/ciclo_entrega.feature`](acceptance/features/ciclo_entrega.feature)):

```gherkin
Cenário: Pedido entregue do início ao fim
  Quando eu registro um pedido de 3 kg para 12 km com prioridade "NORMAL"
  E atribuo o pedido ao entregador
  E o entregador inicia a rota
  E o entregador conclui a entrega
  Então o pedido deve estar com status "ENTREGUE"
```

Cada cenário tem a tag do requisito que verifica (`@RF05`, `@RNF02`…). A matriz requisito × teste está em [`docs/REQUISITOS.md`](docs/REQUISITOS.md).

## 8. Como rodar

```bash
npm ci
npm run dev          # http://localhost:3000
```

Com Docker (a imagem empacota o `dist/` já compilado):

```bash
npm run build
docker compose up --build
```

Ou a versão publicada:

```bash
docker run -p 3000:3000 joaogabrielmaia/rotacerta:latest
```

Testes:

```bash
npm run test:unit
npm run test:integration
npm run build && npm start   # em outro terminal:
BASE_URL=http://localhost:3000 EXPECTED_VERSION=1.0.0 PLAYWRIGHT_CHANNEL=chrome npm run test:acceptance
```

`EXPECTED_VERSION` é obrigatória: o cenário `@RNF01` confere se a versão no ar é a esperada. Para reproduzir as etapas 01 e 02 na máquina: `ci/pipeline-local.sh`.

## 9. API

| Método | Rota | Descrição |
| --- | --- | --- |
| GET | `/health` | Status, versão e commit implantados |
| GET/POST | `/api/clientes` | Lista (filtro `?cidade=`) e cadastra clientes |
| GET | `/api/clientes/:id/pedidos` | Pedidos de um cliente |
| GET/POST | `/api/entregadores` | Lista (filtro `?ativos=true`) e cadastra entregadores |
| PATCH | `/api/entregadores/:id/ativo` | Ativa ou desativa entregador |
| GET/POST | `/api/pedidos` | Lista (filtros `status`, `clienteId`, `entregadorId`) e cria pedidos |
| POST | `/api/pedidos/simular-frete` | Calcula frete e prazo sem criar pedido |
| POST | `/api/pedidos/:id/atribuir` | Atribui a um entregador, respeitando a capacidade do veículo |
| POST | `/api/pedidos/:id/iniciar-rota` · `/concluir` · `/desatribuir` · `/cancelar` | Transições de status |
| GET | `/api/relatorios/resumo` · `/entregadores` | Indicadores operacionais |

## 10. Estrutura do repositório

```
src/             código-fonte (domain, services, repositories, routes, validation)
public/          painel web
tests/           unidade e integração
acceptance/      cenários Gherkin e passos do Cucumber
ci/              scripts das etapas do pipeline e de deploy
.teamcity/       pipeline em Kotlin DSL
infra/teamcity/  servidor e agente TeamCity locais (alternativa ao Cloud)
docs/            PGC, slides, requisitos, implantação, lições e imagens
evidencias/      registros das execuções locais e no TeamCity
```

Convenções de branches, commits e versões: [`CONTRIBUTING.md`](CONTRIBUTING.md).

## 11. Lições aprendidas

1. **Configurar não é executar.** O Kotlin DSL falhou na primeira importação no servidor real e foi corrigido no PR #6.
2. **Construir uma vez.** O Dockerfile recompilava o código; agora usa o pacote testado, conferido por hash.
3. **Um teste precisa poder falhar.** Um passo passava sem a variável de versão; falhas introduzidas de propósito provam que os testes pegam erros.
4. **Segurança desde o primeiro dia.** O `npm audit` achou uma vulnerabilidade no Zod antes do primeiro merge.
5. **Versionamento considera branches.** O contador do TeamCity é compartilhado, por isso as versões da `main` pulam números.
6. **O histórico Git é a prova do processo.** Merges locais sem PR contradiziam o plano; a proteção da `main` resolveu.

Lista completa: [`docs/LICOES_APRENDIDAS.md`](docs/LICOES_APRENDIDAS.md).

## Licença

[MIT](LICENSE).
