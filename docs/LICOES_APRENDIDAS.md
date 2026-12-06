# Lições aprendidas

Registro do que aconteceu durante o desenvolvimento e a auditoria interna da linha de base 1.0.0. Cada lição aponta o fato que a originou.

| # | Lição | O que aconteceu |
| --- | --- | --- |
| 1 | Configuração de pipeline não é evidência de pipeline | A auditoria interna classificou o pipeline como não comprovado: o `settings.kts` existia, mas nunca tinha rodado. |
| 2 | "Construir uma vez" quebra sem ninguém perceber | O Dockerfile recompilava o TypeScript, então o binário testado no commit não era o entregue. A correção passou o `dist/` como artefato, conferido por sha256. |
| 3 | Auditoria automática de dependências paga o custo no primeiro dia | O `npm audit` encontrou uma vulnerabilidade alta no Zod (GHSA-mrhx-c7xc-m3w5) logo na montagem do projeto; ela foi corrigida numa branch `fix/` antes do merge. |
| 4 | Validar cedo no ambiente onde o pipeline vai rodar | Sem acesso ao repositório Maven e ao Docker Hub, não foi possível compilar o Kotlin DSL nem construir a imagem. Dois erros do DSL só foram achados numa revisão contra a documentação. |
| 5 | Versionamento precisa considerar branches | O contador de build do TeamCity é único por configuração, e builds de feature consumiam números de release. A correção acrescenta o nome da branch ao número. |
| 6 | Um teste verde precisa ser capaz de ficar vermelho | O passo de versão passava sem a variável `EXPECTED_VERSION`. Depois da correção, falhas introduzidas de propósito provam que os testes detectam erros. |
| 7 | O plano deve separar o implementado do planejado | O PGC 1.0 descrevia branch protegida, CCB e backup como se existissem. A versão 1.1 marca o status de cada prática. |
| 8 | Rastreabilidade custa pouco quando nasce junto com o teste | Tags `@RFxx` nos cenários permitem rodar os testes de um requisito e montar a matriz requisito × teste. |
| 9 | O histórico Git é a prova do processo | Merges locais sem pull request contradiziam o processo de mudança descrito no plano. |
