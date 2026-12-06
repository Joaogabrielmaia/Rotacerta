# Changelog

Formato baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/) e [SemVer](https://semver.org/lang/pt-BR/).

## [1.0.0] - 2026-12-06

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
