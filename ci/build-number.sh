#!/usr/bin/env bash
# Mantém 1.0.N na main e acrescenta o nome da branch nos demais builds.
source "$(dirname "$0")/lib.sh"

padrao="${1:?uso: build-number.sh <branch_is_default> <build.number> <branch>}"
numero="${2:?}"
branch="${3:-}"

if [[ "$padrao" != "true" ]]; then
  sufixo=$(printf '%s' "$branch" | tr -c 'A-Za-z0-9' '-' | sed 's/--*/-/g; s/^-//; s/-$//')
  numero="$numero-${sufixo:-branch}"
  echo "##teamcity[buildNumber '$numero']"
fi
echo "$numero" > build-number.txt
echo "versão deste build: $numero"
