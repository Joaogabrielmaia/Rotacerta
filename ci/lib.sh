#!/usr/bin/env bash
set -euo pipefail

log() { printf '\n==> %s\n' "$*"; }

falhar() { printf 'ERRO: %s\n' "$*" >&2; exit 1; }

exigir() {
  for var in "$@"; do
    [[ -n "${!var:-}" ]] || falhar "variável $var não definida"
  done
}

versao() { echo "${APP_VERSION:-$(node -p "require('./package.json').version")-local}"; }

imagem_local() { echo "rotacerta:$(versao)"; }
