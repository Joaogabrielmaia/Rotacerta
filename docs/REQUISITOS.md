# Requisitos e rastreabilidade

Requisitos levantados a partir do comportamento implementado na linha de base 1.0.0. Cada cenário de aceitação carrega a tag do requisito que verifica, então é possível rodar só os testes de um requisito:

```bash
BASE_URL=http://localhost:3000 EXPECTED_VERSION=<versão> npx cucumber-js --tags @RF05
```

## Requisitos funcionais

| ID | Requisito | Código principal |
| --- | --- | --- |
| RF01 | Cadastrar clientes com e-mail único, normalizado e filtro por cidade | `src/services/clienteService.ts`, `src/routes/clientes.ts` |
| RF02 | Cadastrar entregadores com capacidade padrão por veículo e ativar/desativar | `src/services/entregadorService.ts`, `src/routes/entregadores.ts` |
| RF03 | Registrar pedido com frete calculado automaticamente | `src/services/pedidoService.ts`, `src/domain/frete.ts` |
| RF04 | Simular frete e prazo sem criar pedido | `src/domain/frete.ts`, `src/routes/pedidos.ts` |
| RF05 | Atribuir pedido a entregador ativo respeitando a capacidade do veículo | `src/services/pedidoService.ts`, `src/services/entregadorService.ts` |
| RF06 | Controlar o ciclo de vida do pedido com transições válidas e histórico | `src/domain/status.ts`, `src/services/pedidoService.ts` |
| RF07 | Cancelar pedido com motivo e bloquear alterações em pedido finalizado | `src/services/pedidoService.ts` |
| RF08 | Relatórios de resumo operacional e desempenho por entregador | `src/services/relatorioService.ts`, `src/routes/relatorios.ts` |
| RF09 | Painel web para criar, simular e acompanhar pedidos | `public/` |

## Requisitos não funcionais

| ID | Requisito | Onde é garantido |
| --- | --- | --- |
| RNF01 | Expor em `/health` o status, a versão e o commit implantados | `src/routes/health.ts` |
| RNF02 | Percentil 95 do tempo de resposta da listagem de pedidos abaixo de 500 ms com 6 requisições simultâneas | cenário `@RNF02` |
| RNF03 | Rejeitar entrada inválida com erro 400 e mensagens por campo | `src/validation/schemas.ts`, `src/middleware/errorHandler.ts` |
| RNF04 | Nenhuma vulnerabilidade alta ou crítica nas dependências de produção | passo `npm audit` da Etapa de Commit |

## Matriz requisito × teste

| ID | Unidade | Integração | Aceitação |
| --- | --- | --- | --- |
| RF01 | `clienteService.test.ts` | `clientes.test.ts` | Contexto de `ciclo_entrega.feature` |
| RF02 | `entregadorService.test.ts` | `entregadores.test.ts` | Contexto de `ciclo_entrega.feature` |
| RF03 | `pedidoService.test.ts`, `frete.test.ts` | `pedidos.test.ts` | `@RF03` Pedido entregue do início ao fim |
| RF04 | `frete.test.ts` | `pedidos.test.ts` (simular frete) | `@RF04` Simulação de frete (4 exemplos) |
| RF05 | `entregadorService.test.ts`, `pedidoService.isolado.test.ts` | `pedidos.test.ts` (capacidade) | `@RF05` Carga acima da capacidade |
| RF06 | `status.test.ts`, `pedidoService.test.ts` | `pedidos.test.ts` (ciclo de vida) | `@RF06` Pedido entregue do início ao fim |
| RF07 | `pedidoService.test.ts` | `pedidos.test.ts` (cancelamento) | `@RF07` Pedido cancelado |
| RF08 | `relatorioService.test.ts` | `relatorios.test.ts` | `@RF08` faturamento do resumo |
| RF09 | — | `health.test.ts` (serve o painel) | `@RF09` Painel web acessível |
| RNF01 | `config.test.ts` | `health.test.ts` | `@RNF01` Serviço disponível |
| RNF02 | — | — | `@RNF02` Tempo de resposta |
| RNF03 | `schemas.test.ts` | `clientes.test.ts`, `pedidos.test.ts` (400) | — |
| RNF04 | — | — | passo `npm audit` |

## Lacunas conhecidas

- **RF09:** só é verificado que a página do painel é servida. O comportamento do painel no navegador (formulário, botões) não tem teste automatizado, porque a instalação de navegadores para Playwright não estava disponível no ambiente de desenvolvimento. Fica registrado como melhoria.
- **RNF02:** medido contra o container de aceitação, sem carga de produção. Não substitui um teste de carga.
