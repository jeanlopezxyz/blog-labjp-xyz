#!/usr/bin/env bash
# Comprueba un despliegue ya publicado: que la página responda, que el
# middleware esté vivo (cabecera CSP) y que la API conteste. El 4 de septiembre
# de 2026 las Functions dejaron de desplegarse y el workflow siguió en verde.
#
# Uso: scripts/check-deployment.sh <url>
set -euo pipefail

base=${1:?Uso: scripts/check-deployment.sh <url>}
echo "Comprobando $base"

pagina() { [ "$(curl -s -o /dev/null -w '%{http_code}' -L "$base/es/")" = 200 ]; }
csp()    { curl -sI -L "$base/es/" | grep -i '^content-security-policy:' >/dev/null; }
api()    { curl -s "$base/api/stats?slugs=helm-charts-complete-guide" | grep 'likes' >/dev/null; }

# Las tres reintentan: cada ruta puede tardar unos segundos en propagar.
comprobar() {
  for _ in 1 2 3 4 5 6; do
    "$1" && return 0
    echo "  propagando… ($1)"
    sleep "${RETRY_SECONDS:-10}"
  done
  echo "::error::$2"
  exit 1
}

comprobar pagina "/es/ no devolvió 200"
comprobar csp "sin cabecera CSP: _middleware.ts no se desplegó"
comprobar api "/api/stats no responde: las Functions no se desplegaron"
echo "Todo correcto."
