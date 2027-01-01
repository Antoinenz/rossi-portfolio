#!/usr/bin/env bash
# Puts the page for when no server answers next to Caddy, on every machine in PROXIES (deploy/.env). Caddy reads it
# from disk each time, so nothing restarts. The part of the Caddyfile that sends it is in docs/development/server.md.
set -euo pipefail
cd "$(dirname "$0")/.."
# shellcheck source=example.env
. deploy/.env
PAGE=$(mktemp); trap 'rm -f "$PAGE"' EXIT
node scripts/down.mjs "$PAGE"
for at in $PROXIES; do
  # shellcheck disable=SC2029  # the number is filled in here on purpose
  ssh "${at%%:*}" "sudo -n pct exec ${at##*:} -- sh -c 'cat > /etc/caddy/rossi-nz-down.html'" < "$PAGE"
  echo "sent to $at"
done
