#!/usr/bin/env bash
# Gera evidencias/ a partir de um clone limpo: execução local das etapas de commit e
# aceitação, relatórios, verificações estáticas e testes de que falhas são detectadas.
source "$(dirname "$0")/lib.sh"

raiz="$(cd "$(dirname "$0")/.." && pwd)"
destino="$raiz/evidencias"
trabalho="$(mktemp -d)"
pids=()
trap 'kill "${pids[@]}" >/dev/null 2>&1 || true; rm -rf "$trabalho"' EXIT

mkdir -p "$destino" && find "$destino" -maxdepth 1 -type f ! -name README.md -delete
git clone -q "$raiz" "$trabalho/repo"
cd "$trabalho/repo" || exit 1
export APP_VERSION="1.0.0-evidencia" SEM_DOCKER=1

log "1. pipeline local completo"
ci/pipeline-local.sh > "$destino/01-pipeline-local.log" 2>&1
cp reports/junit-*.xml "$destino/"
cp reports/aceitacao.html "$destino/02-relatorio-aceitacao.html"
(cd reports/coverage && zip -qr "$destino/03-cobertura-html.zip" .)
VITEST_PROJECT=unit npx vitest run --project unit --coverage --coverage.reporter=text-summary \
  > "$destino/03-cobertura-resumo.txt" 2>&1
npx vitest run --coverage --coverage.include='src/**' --coverage.reporter=text-summary \
  --coverage.thresholds.lines=0 --coverage.thresholds.functions=0 \
  --coverage.thresholds.branches=0 --coverage.thresholds.statements=0 \
  > "$destino/03-cobertura-src-inteiro.txt" 2>&1

log "2. análise estática dos scripts e do Dockerfile"
{ shellcheck -x -e SC1091 ci/*.sh && echo "shellcheck: nenhum alerta"; } > "$destino/04-shellcheck.log" 2>&1
{ hadolint Dockerfile && echo "hadolint: nenhum alerta"; } > "$destino/05-hadolint.log" 2>&1

log "3. integridade do artefato entre commit e aceitação"
mkdir -p "$trabalho/fakebin"
printf '#!/usr/bin/env bash\necho "[docker simulado] $*"\n' > "$trabalho/fakebin/docker"
chmod +x "$trabalho/fakebin/docker"
{
  echo "hash do dist/ na etapa de commit: $(ci/hash-dist.sh dist)"
  rm -rf dist
  PATH="$trabalho/fakebin:$PATH" ci/build-image.sh rotacerta-dist.tgz
  echo "hash do dist/ extraído na aceitação: $(ci/hash-dist.sh dist)"
  echo
  echo "--- pacote adulterado (1 byte a mais) ---"
  cp rotacerta-dist.tgz adulterado.tgz && cp rotacerta-dist.tgz.sha256 adulterado.tgz.sha256
  sed -i 's/rotacerta-dist.tgz/adulterado.tgz/' adulterado.tgz.sha256
  echo x >> adulterado.tgz
  if PATH="$trabalho/fakebin:$PATH" ci/build-image.sh adulterado.tgz; then
    echo "ERRO: adulteração não detectada"
  else
    echo "resultado: build da imagem interrompido (esperado)"
  fi
} > "$destino/06-integridade-artefato.log" 2>&1

log "4. layout de produção a partir do artefato (sem Docker)"
mkdir -p "$trabalho/imagem"
tar -xzf rotacerta-dist.tgz -C "$trabalho/imagem"
{
  (cd "$trabalho/imagem" && npm ci --omit=dev --no-audit --no-fund)
  (cd "$trabalho/imagem" && NODE_ENV=production PORT=3150 SEED_DATA=false APP_VERSION="$APP_VERSION" \
    exec node dist/server.js) &
  pids+=($!)
  ci/wait-for-health.sh http://localhost:3150/health 30 "$APP_VERSION"
  BASE_URL=http://localhost:3150 EXPECTED_VERSION="$APP_VERSION" PLAYWRIGHT_CHANNEL=chrome npx cucumber-js --format progress
  echo
  echo "--- rastreabilidade: só os cenários de @RF05 ---"
  BASE_URL=http://localhost:3150 EXPECTED_VERSION="$APP_VERSION" npx cucumber-js --tags @RF05 --format progress
  kill "${pids[-1]}"
} > "$destino/07-producao-a-partir-do-artefato.log" 2>&1

log "5. falhas introduzidas de propósito precisam ser detectadas"
{
  echo "--- regra de negócio alterada (taxaBase 8 -> 9) ---"
  sed -i 's/taxaBase: 8,/taxaBase: 9,/' src/domain/frete.ts
  if VITEST_PROJECT=unit npx vitest run --project unit >/tmp/rotacerta-mut1.log 2>&1; then
    echo "ERRO: testes de unidade não detectaram a alteração"
  else
    grep -E "Tests |FAIL" /tmp/rotacerta-mut1.log | head -5
    echo "resultado: etapa de commit falharia (esperado)"
  fi
  git checkout -q src/domain/frete.ts
  echo
  echo "--- botão do painel renomeado (Concluir -> Finalizar) ---"
  sed -i 's/>Concluir</>Finalizar</' public/app.js
  (PORT=3151 SEED_DATA=false APP_VERSION="$APP_VERSION" exec node dist/server.js) &
  pids+=($!)
  ci/wait-for-health.sh http://localhost:3151/health 30 "$APP_VERSION" >/dev/null
  if BASE_URL=http://localhost:3151 EXPECTED_VERSION="$APP_VERSION" PLAYWRIGHT_CHANNEL=chrome \
     npx cucumber-js --tags @ui --format summary >/tmp/rotacerta-mut2.log 2>&1; then
    echo "ERRO: teste do painel não detectou a alteração"
  else
    grep -E "scenario|failed|Timeout" /tmp/rotacerta-mut2.log | head -4
    echo "resultado: etapa de aceitação falharia (esperado)"
  fi
  kill "${pids[-1]}"
  git checkout -q public/app.js
} > "$destino/08-deteccao-de-falhas.log" 2>&1

git log --graph --format='%h %ad %an %s' --date=format:'%d/%m/%Y %H:%M' > "$destino/09-historico-git.txt"
log "evidências geradas em $destino"
ls -1 "$destino"
