# Guia de implantação

Como colocar o pipeline para rodar do zero, usando apenas serviços gratuitos.

## Visão geral

| Peça | Serviço | Custo |
| --- | --- | --- |
| Repositório | GitHub (`Joaogabrielmaia/rotacerta`) | grátis |
| Servidor de CI/CD | TeamCity On-Premises (Docker) ou TeamCity Cloud | grátis / trial |
| Registro de imagens | Docker Hub (`joaogabrielmaia/rotacerta`) | grátis |
| Hospedagem | Render, Web Service plano Free | grátis |

## 1. GitHub

```bash
git remote add origin https://github.com/Joaogabrielmaia/rotacerta.git
git push -u origin main --tags
```

Gere um *fine-grained token* com permissão **Contents: read and write** e **Commit statuses: read and write** no repositório. Ele será usado pelo TeamCity para ler o código, publicar o status dos commits e criar as tags de versão.

## 2. Docker Hub

1. Crie o repositório público `rotacerta`.
2. Em *Account settings › Personal access tokens*, gere um token com permissão **Read & Write**.
3. Publique a primeira imagem manualmente (o Render precisa que ela exista para criar o serviço):

```bash
docker build -t joaogabrielmaia/rotacerta:latest .
docker login -u joaogabrielmaia
docker push joaogabrielmaia/rotacerta:latest
```

## 3. Render

1. *New › Web Service › Existing Image*: `docker.io/joaogabrielmaia/rotacerta:latest`.
2. Nome `rotacerta`, plano **Free**, *Health Check Path* `/health`.
3. Depois de criado, copie a URL em *Settings › Deploy Hook*.
4. Se a URL pública não for `https://rotacerta.onrender.com`, ajuste `env.PRODUCTION_URL` em `.teamcity/settings.kts`.

O arquivo `render.yaml` descreve o mesmo serviço, caso prefiram criar via *Blueprint*.

## 4. TeamCity

### Opção A — servidor local (Linux)

```bash
sudo mkdir -p /opt/buildagent/{work,temp,tools,plugins,system}
cd infra/teamcity
docker compose up -d
```

Acesse `http://localhost:8111`, conclua o assistente inicial (banco interno HSQLDB serve para o trabalho) e autorize o agente em *Agents › Unauthorized*.

### Opção B — TeamCity Cloud

Crie uma instância em jetbrains.com/teamcity/cloud. Os agentes hospedados já têm Docker.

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
2. URL `https://github.com/Joaogabrielmaia/rotacerta.git`, usuário e token do GitHub.
3. O TeamCity detecta `.teamcity/settings.kts`: escolha **Import settings from .teamcity/settings.kts and enable synchronization**.
4. As três configurações aparecem: **01 · Etapa de Commit**, **02 · Teste de Aceitação** e **03 · Lançamento**.

A partir daí, qualquer alteração no pipeline é feita no `settings.kts` e entra pela própria `main`.

## 5. Validar

```bash
git commit --allow-empty -m "chore: dispara pipeline"
git push
```

No TeamCity, abra **03 · Lançamento › Build Chains**: as três etapas rodam em sequência. Ao final:

- a imagem `joaogabrielmaia/rotacerta:1.0.N` aparece no Docker Hub;
- o Render implanta essa versão;
- `https://rotacerta.onrender.com/health` mostra `"versao":"1.0.N"`;
- a tag `v1.0.N` é criada no GitHub.

## Observações

- No plano Free o Render hiberna o serviço após 15 minutos sem acesso; a primeira requisição pode levar cerca de 1 minuto. O smoke test espera até 10 minutos.
- Os dados ficam em memória e são recriados (com exemplos) a cada implantação.
- Para rodar só as etapas de commit e aceitação na própria máquina: `ci/pipeline-local.sh`.
