# Disparo automático por commit na main (1.0.3)

O merge do PR #7 criou o commit `334045f` na `main`. Ninguém clicou em nada no TeamCity: o VCS trigger da 03 · Lançamento detectou a mudança e enfileirou a cadeia inteira.

| Build | Configuração | Disparo (`triggered.type`) | Resultado |
|---|---|---|---|
| 12 | 01 · Etapa de Commit | snapshotDependency | SUCCESS, Tests passed: 75 |
| 13 | 02 · Teste de Aceitação | snapshotDependency | SUCCESS, Tests passed: 11 |
| 14 | 03 · Lançamento | **vcs** | SUCCESS |

Antes disso, o push da branch `docs/evidencia-pipeline` disparou só a etapa de commit (build 11, `1.0.2-docs-evidencia-pipeline`, `vcs`). É o comportamento previsto no PGC: branches validam, só a `main` implanta. Por isso a versão da `main` saltou de 1.0.1 para 1.0.3: o contador de build é compartilhado.

## Lançamento (build 14)

```
[15:29:45] 1.0.3: digest: sha256:93ef5dbb5eb934691813d5ba7ea9fd877e0222d57e6c7f2ee87495ea2dd70ba8
[15:29:48] latest: digest: sha256:93ef5dbb5eb934691813d5ba7ea9fd877e0222d57e6c7f2ee87495ea2dd70ba8
[15:29:48] solicitando deploy de docker.io/joaogabrielmaia/rotacerta:1.0.3 no Render
[15:30:04] {"status":"UP","versao":"1.0.3","commit":"334045fe3bfb2fdc01b1cd0d9b4d71c92838b0ac","ambiente":"production"}
[15:30:05] GET / -> 200
[15:30:05] GET /api/relatorios/resumo -> 200
[15:30:05] GET /api/pedidos -> 200
```

Do merge à versão nova em produção: cerca de 3 minutos.
