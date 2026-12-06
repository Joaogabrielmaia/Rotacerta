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

Exemplos:

```
feat(pedidos): permite desatribuir entregador
fix(deps): atualiza zod para 4.x
ci(teamcity): adiciona smoke test após o deploy
```

## Pull requests

1. Atualize sua branch com a `main`.
2. Rode `npm run lint && npm test` localmente.
3. Abra o PR preenchendo o modelo; a etapa de commit precisa estar verde no TeamCity.
4. Pelo menos um colega revisa e aprova antes do merge.
5. Use merge com commit (`--no-ff`) para manter o histórico da feature.

## Versionamento

[Versionamento semântico](https://semver.org/lang/pt-BR/) `MAJOR.MINOR.PATCH`:

- `MAJOR.MINOR` fica no parâmetro `versao.base` do TeamCity e é alterado por decisão do CCB.
- `PATCH` é o contador de builds do TeamCity.
- Todo lançamento bem-sucedido cria a tag `vMAJOR.MINOR.PATCH` no repositório e publica a imagem com a mesma tag no Docker Hub.
- Mudanças relevantes entram no [`CHANGELOG.md`](CHANGELOG.md).
