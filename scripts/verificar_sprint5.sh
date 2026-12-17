#!/usr/bin/env bash
set -euo pipefail

raiz_do_projeto="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$raiz_do_projeto"

url_banco_teste="${TEST_DATABASE_URL:-}"

python3 scripts/verificar_documentacao.py
TEST_DATABASE_URL= npm test -w backend -- --run
npm test -w frontend -- --run
npm run typecheck
npm run build

if [[ -n "$url_banco_teste" ]]; then
  TEST_DATABASE_URL="$url_banco_teste" npm run test:db -w backend
else
  echo 'Integração PostgreSQL ignorada: defina TEST_DATABASE_URL para executá-la.'
fi

echo 'Sprint 5 verificada com sucesso.'
