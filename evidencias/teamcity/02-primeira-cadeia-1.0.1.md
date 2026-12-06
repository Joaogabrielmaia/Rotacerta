# Primeira execução completa do pipeline no TeamCity (1.0.1)

- Servidor: TeamCity Cloud (`rotacerta-g5.teamcity.com`), agentes Linux hospedados pela JetBrains (Ubuntu 24.04).
- Disparo: manual, pelo botão Deploy da configuração 03 · Lançamento, logo após a importação do `settings.kts` (o merge do PR #6 aconteceu antes de o VCS trigger existir). O disparo automático por commit está na evidência 03.
- Revisão: `ff080f372cc6c8b2c4a409f9214f323a60e08089` (merge do PR #6).
- Print da cadeia: `02-build-chain-1.0.1.jpg`.

## Importação do Kotlin DSL

A primeira importação falhou com `Object Commit captures the script class instance` (settings.kts linhas 71 e 148). A correção foi o PR #6; a segunda importação aplicou as configurações às 15:18:38.

## 01 · Etapa de Commit (build 8, 55 s) — SUCCESS, Tests passed: 75

```
Step 1/8: Número do build            versão deste build: 1.0.1
Step 2/8: Instalar dependências
Step 3/8: Análise estática (ESLint)
Step 4/8: Auditoria de dependências  found 0 vulnerabilities
Step 5/8: Compilação (build)
Step 6/8: Testes de unidade          Tests 51 passed (51)
Step 7/8: Testes de integração       Tests 24 passed (24)
Step 8/8: Empacotar artefato         rotacerta-dist.tgz + sha256
```

## 02 · Teste de Aceitação (build 9, 1 min 24 s) — SUCCESS, Tests passed: 11

```
Step 1/5  rotacerta-dist.tgz: OK
          construindo rotacerta:1.0.1 (dist sha256 88eb60bad2917d663919c283c79b399b4d62f6721bd4b79002500b5e71b53e83)
          imagem sha256:074a68e0b9f7618c1f22418f75a76fd58e65146490c500db1433a9c2313931b0
Step 2/5  Subir container de aceitação
Step 3/5  Testes de aceitação (Cucumber + navegador)   11 scenarios (11 passed)
Step 4/5  Remover container
Step 5/5  exportando rotacerta:1.0.1 para rotacerta-image.tar.gz
```

O hash do `dist/` é o mesmo da execução local em `evidencias/06-integridade-artefato.log`.

## 03 · Lançamento (build 10, 42 s) — SUCCESS

```
Step 1/3  publicando docker.io/joaogabrielmaia/rotacerta:1.0.1
          1.0.1: digest: sha256:074a68e0b9f7618c1f22418f75a76fd58e65146490c500db1433a9c2313931b0
          latest: digest: sha256:074a68e0b9f7618c1f22418f75a76fd58e65146490c500db1433a9c2313931b0
Step 2/3  solicitando deploy de docker.io/joaogabrielmaia/rotacerta:1.0.1 no Render
Step 3/3  {"status":"UP","versao":"1.0.1","commit":"ff080f372cc6c8b2c4a409f9214f323a60e08089","ambiente":"production"}
          GET / -> 200
          GET /api/relatorios/resumo -> 200
```

O digest publicado é o mesmo da imagem testada na etapa 02: a imagem foi promovida sem ser reconstruída.

## Resultado no GitHub e em produção

- Tag `v1.0.1` criada pelo TeamCity no commit `ff080f3`.
- Status do commit publicado: `01 · Etapa de Commit (Rotacerta)` = success.
- `https://rotacerta-6zii.onrender.com/health` → `{"status":"UP","versao":"1.0.1","commit":"ff080f3…","ambiente":"production"}`.
