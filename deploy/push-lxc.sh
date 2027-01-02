#!/usr/bin/env bash
# Builds here and sends it to a container on a Proxmox host, which has Node 24 at /opt/node-24 and no compilers.
# Which one is in deploy/.env, see example.env. Everything is plain JS except sharp, so its x64 binary is
# installed here, also when this is an ARM machine.
# First run also creates the user, systemd unit and .env. Data (data/) is never overwritten: it starts with the
# projects in this repo, and after that the ones on the server are the real ones.
set -euo pipefail
cd "$(dirname "$0")/.."
export PATH="$HOME/.local/node24/bin:$PATH"
# shellcheck source=example.env
. deploy/.env
CT=$SERVER_CT; APP=rossi-nz; HOMEDIR=/home/$APP/$APP; PORT=43130; ADMIN_PORT=43131

npm run build
STAGE=$(mktemp -d); trap 'rm -rf "$STAGE"' EXIT
mkdir -p "$STAGE/$APP/server" "$STAGE/$APP/scripts"
cp package.json package-lock.json "$STAGE/$APP/"
cp -r build archive projects "$STAGE/$APP/"
cp scripts/pages.mjs scripts/project-picture.mjs scripts/setup-code.ts "$STAGE/$APP/scripts/"
find server -maxdepth 1 -name '*.ts' ! -name '*.test.ts' -exec cp {} "$STAGE/$APP/server/" \;
cp server/owner-page.js "$STAGE/$APP/server/"
# The only parts of the pages that the server runs too. What else it imports from src is types.
mkdir "$STAGE/$APP/src"; cp src/downloads.ts src/usual.ts "$STAGE/$APP/src/"
(cd "$STAGE/$APP" && node --input-type=module -e 'await import("./server/downloads.ts"); await import("./server/check.ts"); await import("./server/visits.ts")')
(cd "$STAGE/$APP" && npm ci --omit=dev --os=linux --cpu=x64 --ignore-scripts --prefer-offline --no-audit --no-fund >/dev/null)
[ -d "$STAGE/$APP/node_modules/@img/sharp-linux-x64" ] || { echo "sharp's x64 binary is missing, nothing was sent"; exit 1; }
tar -C "$STAGE" -czf "$STAGE/$APP.tgz" "$APP"
scp -q "$STAGE/$APP.tgz" "$SERVER_HOST":/tmp/$APP.tgz

# shellcheck disable=SC2029  # the names are filled in here on purpose
ssh "$SERVER_HOST" "set -e
sudo pct push $CT /tmp/$APP.tgz /tmp/$APP.tgz && rm /tmp/$APP.tgz
sudo pct exec $CT -- bash -c '
set -e
id $APP >/dev/null 2>&1 || useradd -m -s /usr/sbin/nologin $APP
mkdir -p $HOMEDIR/data
cd $HOMEDIR
rm -rf server src scripts build archive projects node_modules
tar -C /home/$APP -xzf /tmp/$APP.tgz && rm /tmp/$APP.tgz
[ -f $HOMEDIR/.env ] || printf \"NODE_ENV=production\nHOST=0.0.0.0\nPORT=$PORT\nADMIN_PORT=$ADMIN_PORT\nADMIN_HOSTS=$ADMIN_HOSTS\nPROXY_ADDRESSES=$PROXY_ADDRESSES\nDATA_DIR=$HOMEDIR/data\n\" > $HOMEDIR/.env
chown -R $APP:$APP /home/$APP
/opt/node-24/bin/node -e \"require(\\\"sharp\\\")({create:{width:9,height:9,channels:3,background:\\\"red\\\"}}).webp().toBuffer().then(()=>console.log(\\\"sharp works\\\"))\"
if [ ! -f /etc/systemd/system/$APP.service ]; then cat > /etc/systemd/system/$APP.service <<UNIT
[Unit]
Description=rossi.nz (site on $PORT, MCP for its projects on $ADMIN_PORT, LAN/Tailscale only)
After=network-online.target
Wants=network-online.target

[Service]
User=$APP
WorkingDirectory=$HOMEDIR
EnvironmentFile=$HOMEDIR/.env
ExecStart=/opt/node-24/bin/node server/index.ts
Restart=on-failure
RestartSec=5
MemoryMax=600M
NoNewPrivileges=true
ProtectSystem=strict
ProtectHome=read-only
ReadWritePaths=$HOMEDIR/data
PrivateTmp=true

[Install]
WantedBy=multi-user.target
UNIT
systemctl daemon-reload; systemctl enable $APP; fi
systemctl restart $APP; sleep 3; systemctl is-active $APP'"

curl -fsS -o /dev/null "http://$SERVER_IP:$PORT/projects"
curl -fsS "http://$SERVER_IP:$ADMIN_PORT/"; echo
echo "rossi-nz: http://$SERVER_IP:$PORT, MCP: http://$SERVER_IP:$ADMIN_PORT/mcp"
