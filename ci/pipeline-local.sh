#!/usr/bin/env bash
# Reproduz localmente as etapas do pipeline do TeamCity.
source "$(dirname "$0")/lib.sh"
cd "$(dirname "$0")/.." || exit 1
export CI=true

log "ETAPA DE COMMIT"
npm ci
npm run lint
npm audit --omit=dev --audit-level=high
npm run build
VITEST_PROJECT=unit npx vitest run --project unit --coverage
VITEST_PROJECT=integration npx vitest run --project integration
tar -czf rotacerta-dist.tgz dist public package.json package-lock.json
sha256sum rotacerta-dist.tgz | tee rotacerta-dist.tgz.sha256

log "ETAPA DE TESTE DE ACEITAÇÃO"
porta=3100
if docker info >/dev/null 2>&1 && [[ "${SEM_DOCKER:-}" != "1" ]]; then
  ci/build-image.sh rotacerta-dist.tgz
  trap 'ci/stop-container.sh rotacerta-aceitacao' EXIT
  ci/start-container.sh rotacerta-aceitacao "$porta"
else
  log "docker indisponível: subindo dist/ direto no Node"
  PORT=$porta SEED_DATA=false APP_VERSION="$(versao)" node dist/server.js &
  trap 'kill $!' EXIT
  ci/wait-for-health.sh "http://localhost:$porta/health" 30 "$(versao)"
fi
if [[ -z "${PLAYWRIGHT_CHANNEL:-}" ]] && command -v google-chrome >/dev/null; then
  export PLAYWRIGHT_CHANNEL=chrome
fi
BASE_URL="http://localhost:$porta" EXPECTED_VERSION="$(versao)" npm run test:acceptance

log "pipeline local concluído (lançamento roda apenas no TeamCity)"
