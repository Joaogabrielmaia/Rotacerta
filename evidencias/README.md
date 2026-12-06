# Evidências de execução

Arquivos gerados por `ci/coletar-evidencias.sh` a partir de um clone limpo do repositório.

**Escopo:** execução **local** das etapas de commit e aceitação. Estes arquivos não substituem a execução no TeamCity nem a implantação no Render. As evidências de execução real ficam em `evidencias/teamcity/`:

| Arquivo | O que comprova |
| --- | --- |
| `teamcity/01-primeira-imagem.txt` | Baseline de arranque 1.0.0: imagem construída e testada (`/health` UP, versão 1.0.0) e publicada no Docker Hub com as tags `1.0.0` e `latest`. Feita manualmente, fora do pipeline; por isso o rótulo `dist-sha256` é `local` |
| `teamcity/02-primeira-cadeia-1.0.1.md` e `.jpg` | Primeira execução completa no TeamCity Cloud: 75 testes no commit, 11 cenários na aceitação, a mesma imagem (digest `074a68…`) publicada no Docker Hub, implantada no Render e verificada pelo smoke test; tag `v1.0.1` criada |
| `teamcity/03-disparo-automatico-1.0.3.md` | Merge na `main` disparou sozinho a cadeia Commit → Aceitação → Lançamento (VCS trigger); 1.0.3 em produção em ~3 min |

| Arquivo | O que comprova |
| --- | --- |
| `01-pipeline-local.log` | Etapas de commit e aceitação executadas em sequência: auditoria sem vulnerabilidades, build, 51 testes de unidade, 24 de integração e 11 cenários de aceitação aprovados |
| `junit-unit.xml`, `junit-integration.xml`, `junit-acceptance.xml` | Resultados no formato JUnit, o mesmo que o TeamCity importa na aba Tests |
| `02-relatorio-aceitacao.html` | Relatório do Cucumber com cada cenário e passo |
| `03-cobertura-resumo.txt` | Cobertura do núcleo (domain, services, repositories, validation), que é o recorte com meta mínima de 90% |
| `03-cobertura-src-inteiro.txt` | Cobertura de todo o `src/` somando unidade e integração, apenas informativa |
| `03-cobertura-html.zip` | Relatório HTML de cobertura, linha a linha |
| `04-shellcheck.log`, `05-hadolint.log` | Scripts do pipeline e Dockerfile sem alertas de análise estática |
| `06-integridade-artefato.log` | O `dist/` empacotado na aceitação tem o mesmo sha256 do gerado no commit; um pacote adulterado interrompe o build da imagem. O comando `docker` foi simulado, porque o ambiente não tinha acesso ao Docker Hub |
| `07-producao-a-partir-do-artefato.log` | O artefato da etapa de commit, instalado só com dependências de produção (como no Dockerfile), passa nos 11 cenários; inclui a execução dos testes só do requisito RF05 |
| `08-deteccao-de-falhas.log` | Falhas introduzidas de propósito (regra de frete alterada e botão do painel renomeado) são detectadas pelos testes de unidade e de aceitação |
| `09-historico-git.txt` | Histórico de commits e merges com datas e autores |

Ambiente: Linux, Node.js 22, Google Chrome para o cenário `@ui`, sem acesso ao Docker Hub nem ao repositório Maven.
