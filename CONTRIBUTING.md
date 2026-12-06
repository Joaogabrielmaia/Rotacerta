# Como contribuir

## Branches

| Branch | Uso |
| --- | --- |
| `main` | Linha principal. Todo commit aqui dispara o pipeline completo e vai para produção. Protegida: só recebe merge via pull request aprovado. |
| `feature/<descricao>` | Nova funcionalidade. Sai da `main` e volta por pull request. |
| `fix/<descricao>` | Correção de defeito. |
| `hotfix/<versao>` | Correção urgente em produção, com revisão de um membro do CCB. |

Commits em qualquer branch diferente da `main` rodam apenas a etapa de commit no TeamCity, o que dá retorno rápido antes do merge.

## Commits

Padrão [Conventional Commits](https://www.conventionalcommits.org/pt-br/):

```
<tipo>(<escopo opcional>): <descrição no imperativo>
```

Tipos usados: `feat`, `fix`, `test`, `ci`, `build`, `deploy`, `docs`, `refactor`, `chore`.

O corpo do commit cita a Issue tratada (`Refs #12`) ou, na linha de base 1.0.0, o item da auditoria interna (`Auditoria: A3`).

Exemplos:

```
feat(pedidos): permite desatribuir entregador
fix(deps): atualiza zod para 4.x
ci(teamcity): adiciona smoke test após o deploy
```

## Solicitações de mudança

Abra uma Issue com o modelo **Solicitação de mudança** ou **Defeito** antes de começar. Mudanças de versão MINOR/MAJOR, no pipeline, na infraestrutura ou em dependências principais passam pelo CCB, e a decisão fica registrada na Issue.

## Atualizações de dependências

O Dependabot abre PRs mensais só para versões MINOR e PATCH. Atualizações MAJOR (por exemplo TypeScript 6 → 7, ou trocar a versão LTS do Node) são propostas por Issue e decididas pelo CCB. Para recusar uma sugestão do Dependabot, comente no PR `@dependabot ignore this major version` (ou `ignore this dependency`) explicando o motivo.

## Pull requests

1. Atualize sua branch com a `main`.
2. Rode `npm run lint && npm test` localmente.
3. Abra o PR preenchendo o modelo; a etapa de commit precisa estar verde no TeamCity.
4. Pelo menos um colega revisa e aprova antes do merge.
5. Use merge com commit (`--no-ff`) para manter o histórico da feature.

## Versionamento

[Versionamento semântico](https://semver.org/lang/pt-BR/) `MAJOR.MINOR.PATCH`:

- `MAJOR.MINOR` fica no parâmetro `versao.base` do TeamCity e é alterado por decisão do CCB.
- `PATCH` é o contador de builds do TeamCity. Ele identifica o build da `main` que gerou a release, não se limita a correções e pode pular números, porque o contador é compartilhado com builds de outras branches.
- Builds de outras branches recebem o sufixo da branch (`1.0.28-feature-painel-web`) e nunca viram release.
- O `package.json` do repositório guarda a versão base; o build grava a versão completa no `package.json` do artefato.
- Todo lançamento bem-sucedido cria a tag `vMAJOR.MINOR.PATCH` no repositório e publica a imagem com a mesma tag no Docker Hub.
- Mudanças relevantes entram no [`CHANGELOG.md`](CHANGELOG.md).
