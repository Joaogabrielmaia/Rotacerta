# Guia de implantação

Como colocar o pipeline para rodar do zero, usando apenas serviços gratuitos.

## Visão geral

| Peça | Serviço | Custo |
| --- | --- | --- |
| Repositório | GitHub (`Joaogabrielmaia/Rotacerta`) | grátis |
| Servidor de CI/CD | TeamCity On-Premises (Docker) ou TeamCity Cloud | grátis / trial |
| Registro de imagens | Docker Hub (`joaogabrielmaia/rotacerta`) | grátis |
| Hospedagem | Render, Web Service plano Free | grátis |

## 1. GitHub

```bash
git remote add origin https://github.com/Joaogabrielmaia/Rotacerta.git
git push -u origin main --tags
```

Gere um *fine-grained token* com permissão **Contents: read and write** e **Commit statuses: read and write** no repositório. Ele será usado pelo TeamCity para ler o código, publicar o status dos commits e criar as tags de versão.

## 2. Docker Hub

1. Crie o repositório público `rotacerta`.
2. Em *Account settings › Personal access tokens*, gere um token com permissão **Read & Write**.
3. Publique a primeira imagem manualmente (o Render precisa que ela exista para criar o serviço):

```bash
npm ci && npm run build
docker build --build-arg APP_VERSION=1.0.0 --build-arg GIT_COMMIT=$(git rev-parse --short HEAD) \
  -t joaogabrielmaia/rotacerta:1.0.0 -t joaogabrielmaia/rotacerta:latest .
docker login -u joaogabrielmaia
docker push joaogabrielmaia/rotacerta --all-tags
```

A imagem não compila o código: ela copia o `dist/` já gerado. No pipeline, esse `dist/` vem do artefato da etapa de commit.

Sem `--build-arg APP_VERSION`, a imagem sai com a versão `dev`. Esta primeira publicação é a baseline de arranque 1.0.0, feita à mão porque o Render precisa de uma imagem existente para criar o serviço. Por isso o rótulo `dist-sha256` dela fica `local`. Todas as versões seguintes (1.0.N) saem só do pipeline, com o hash preenchido pelo `ci/build-image.sh`. A evidência desta publicação está em `evidencias/teamcity/01-primeira-imagem.txt`.

## 3. Render

1. *New › Web Service › Existing Image*: `docker.io/joaogabrielmaia/rotacerta:latest`.
2. Nome `rotacerta`, plano **Free**, *Health Check Path* `/health`.
3. Depois de criado, copie a URL em *Settings › Deploy Hook*.
4. O nome `rotacerta` já estava em uso no Render, então a URL pública ficou `https://rotacerta-6zii.onrender.com`, que é o valor de `env.PRODUCTION_URL` em `.teamcity/settings.kts`.

O arquivo `render.yaml` descreve o mesmo serviço, caso prefiram criar via *Blueprint*. Nesse caso, deixe o auto-sync do Blueprint desligado: ele aponta para `:latest` e poderia sobrescrever a versão implantada pelo pipeline.

## 4. GitHub: proteção da main e baseline

1. *Settings → Branches → Add branch ruleset* (ou *Add rule*) para `main`: exigir pull request antes do merge, bloquear force-push e exclusão. Para exigir aprovação de um colega, os integrantes precisam ser colaboradores do repositório; sem isso, deixe o número de aprovações em 0, ou ninguém consegue fazer merge.
2. *Releases → Draft a new release*: tag `v1.0.0`, alvo no commit `2b6add8` (linha de base 1.0.0).

## 5. TeamCity

### Opção A — servidor local (Linux)

```bash
sudo mkdir -p /opt/buildagent/{work,temp,tools,plugins,system}
cd infra/teamcity
docker compose up -d
```

Acesse `http://localhost:8111`, conclua o assistente inicial (banco interno HSQLDB serve para o trabalho) e autorize o agente em *Agents › Unauthorized*.

### Opção B — TeamCity Cloud (não testada)

Esta opção não foi testada com este pipeline. As etapas usam a rede do host (`--network host`) e o Docker do agente, então exigem um agente Linux com Docker. Antes de adotá-la, confirme que os agentes da instância atendem a isso.

### Requisitos do agente

Linux com Docker, `bash`, `curl`, `tar`, `gzip` e `sha256sum`. O agente não precisa de Node: os passos que usam Node rodam em containers (`node:22-alpine` e `mcr.microsoft.com/playwright:v1.65.2-noble`).

### Parâmetros seguros

Em *Administration › Root project › Parameters*, crie como **Password**:

| Nome | Valor |
| --- | --- |
| `github.user` | `Joaogabrielmaia` |
| `github.token` | token do GitHub (passo 1) |
| `env.DOCKERHUB_TOKEN` | token do Docker Hub (passo 2) |
| `env.RENDER_DEPLOY_HOOK_URL` | deploy hook do Render (passo 3) |

Eles ficam fora do repositório e são herdados pelo projeto.

### Importar o pipeline

1. *Administration › Projects › Create project › From a repository URL*.
2. URL `https://github.com/Joaogabrielmaia/Rotacerta.git`, usuário e token do GitHub.
3. O TeamCity detecta `.teamcity/settings.kts`: escolha **Import settings from .teamcity/settings.kts and enable synchronization**.
4. As quatro configurações aparecem: **01 · Etapa de Commit**, **02 · Teste de Aceitação**, **03 · Lançamento** e **04 · Rollback**.

A partir daí, qualquer alteração no pipeline é feita no `settings.kts` e entra pela própria `main`.

## 6. Validar

```bash
git commit --allow-empty -m "chore: dispara pipeline"
git push
```

No TeamCity, abra **03 · Lançamento › Build Chains**: as três etapas rodam em sequência. Ao final:

- a imagem `joaogabrielmaia/rotacerta:1.0.N` aparece no Docker Hub;
- o Render implanta essa versão;
- `https://rotacerta-6zii.onrender.com/health` mostra `"versao":"1.0.N"`;
- a tag `v1.0.N` é criada no GitHub.

## 7. Registrar as evidências

Salve em `evidencias/teamcity/` os prints da Build Chain verde, da aba Tests, das abas Cobertura e Aceitação, do log do smoke test, do Docker Hub com a tag `1.0.N`, do `/health` público e da tag `v1.0.N` no GitHub. Esses arquivos fecham o marco M5 do plano.

## 8. Testar o rollback

Rode **04 · Rollback** informando uma versão anterior, confirme no `/health` que ela voltou e depois rode o Lançamento de novo (ou faça um commit) para restaurar a última versão. Salve o log em `evidencias/teamcity/`.

## Observações

- No plano Free o Render hiberna o serviço após 15 minutos sem acesso; a primeira requisição pode levar cerca de 1 minuto. O smoke test espera até 10 minutos.
- Os dados ficam em memória e são recriados (com exemplos) a cada implantação.
- Para rodar só as etapas de commit e aceitação na própria máquina: `ci/pipeline-local.sh`.
