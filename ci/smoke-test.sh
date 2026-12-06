#!/usr/bin/env bash
source "$(dirname "$0")/lib.sh"
exigir PRODUCTION_URL

base="${PRODUCTION_URL%/}"
"$(dirname "$0")/wait-for-health.sh" "$base/health" "${SMOKE_TIMEOUT:-600}" "$(versao)"

for rota in / /api/relatorios/resumo /api/pedidos; do
  codigo=$(curl -s -o /dev/null -w '%{http_code}' --max-time 10 "$base$rota")
  echo "GET $rota -> $codigo"
  [[ "$codigo" == "200" ]] || falhar "smoke test falhou em $rota"
done
log "versão $(versao) no ar em $base"
