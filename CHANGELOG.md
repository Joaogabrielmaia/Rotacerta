# Changelog

Formato baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/) e [SemVer](https://semver.org/lang/pt-BR/).

## [Não lançado]

### Demonstração
- Merge feito ao vivo na apresentação de 09/12/2026 para disparar o pipeline.

### Adicionado (PGC v1.4)
- Pipeline executado no TeamCity Cloud: versões 1.0.1, 1.0.3 e 1.0.5 construídas, testadas e implantadas pelo pipeline; 1.0.3 e 1.0.5 disparadas pelo merge na `main`.
- PGC v1.4 no modelo SBC (PDF e fonte LaTeX em `docs/pgc/`).
- Slides da apresentação em `docs/apresentacao/`.
- README reescrito como relatório, com prints em `docs/img/`.

### Corrigido
- Helper dos passos Node do Kotlin DSL em `object`, para o DSL compilar no servidor (PR #6).

### Corrigido (auditoria interna, PGC v1.1)
- O código passa a ser compilado só na etapa de commit; a imagem empacota o mesmo `dist/`, conferido por sha256 e registrado em rótulo.
- Requisito de agente e publicação de status no TeamCity pela forma documentada.
- Número de build com sufixo de branch; versão completa gravada no pacote.
- `deploy-render.sh` sem dependência de Node no agente.
- Passo de versão da aceitação falha sem `EXPECTED_VERSION`.
- Playwright fixado em 1.65.2, igual à imagem de testes do pipeline.
- Guia de implantação com os argumentos de versão no `docker build` manual.
- URL canônica do repositório (`Joaogabrielmaia/Rotacerta`) e servidor TeamCity 2025.07.2.

### Adicionado
- Serviço em produção no Render: https://rotacerta-6zii.onrender.com (imagem 1.0.0).
- Proteção da `main` (PR obrigatório, sem bypass) e release `v1.0.0` no GitHub.
- LICENSE (MIT), `.gitattributes` com fim de linha LF e Dependabot mensal para npm e Docker.
- Configuração 04 · Rollback e regra de limpeza de artefatos no TeamCity.
- Requisitos com IDs, tags nos cenários e matriz requisito × teste.
- Cenário de aceitação do painel web no navegador (Playwright).
- Teste de tempo de resposta com requisições simultâneas e percentil 95.
- Teste de unidade isolado do `PedidoService` com dublês.
- Evidências locais reproduzíveis (`ci/coletar-evidencias.sh`), lições aprendidas e modelos de Issue.

## [1.0.0] - 2026-12-06 (linha de base de arranque)

Imagem `joaogabrielmaia/rotacerta:1.0.0` publicada manualmente no Docker Hub para criar o serviço no Render; ainda não implantada. As versões seguintes saem do pipeline.

### Adicionado
- Cadastro de clientes e entregadores, com capacidade de carga por tipo de veículo.
- Pedidos com cálculo de frete (normal e expressa), máquina de estados e histórico de eventos.
- Relatórios de resumo operacional e desempenho por entregador.
- Painel web para criar pedidos, simular frete e avançar status.
- Endpoint `/health` com versão e commit implantados.
- Testes de unidade, integração e aceitação (Cucumber em português).
- Pipeline TeamCity em Kotlin DSL: commit, aceitação e lançamento.
- Imagem Docker multi-stage e blueprint do Render.

### Segurança
- Zod atualizado para 4.x (GHSA-mrhx-c7xc-m3w5).
