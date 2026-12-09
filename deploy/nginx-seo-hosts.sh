#!/usr/bin/env bash
# Idempotent nginx patch: one URL form per page (host + scheme), noindex on app UIs, favicon, /webhook-proxy.
# Run ON THE SERVER as root. Complements deploy/nginx-seo.sh (run that one first; it must already be applied).
#
#   ./nginx-seo-hosts.sh --inspect   read-only: show what this patch touches
#   ./nginx-seo-hosts.sh             apply. Backs up, runs a before/after smoke test, rolls back on any change
#
# What it adds
#   1. www.buildwithkulshresth.com        -> 301 https://buildwithkulshresth.com<same path>   (own server block)
#   2. http:// (seen via Cloudflare's X-Forwarded-Proto) -> 301 https://, GET/HEAD only so POST webhooks never break
#   3. X-Robots-Tag: noindex on app UIs: /sso /sso-server /session-logger /drip /drip-api /grafana /jenkins
#      /smat-server /twitter-review /webhook /ai   (the apps keep working; only search indexing is affected)
#   4. /favicon.ico (serves favicon-32.png) and 301 /webhook-proxy -> /projects/webhook-proxy
#
# Deliberately NOT done here (needs your decision): 301/410 for /services/*, /hire, /productivity/transcriptor/,
# and anything under /kaizex/ or /sso/ (live products).
set -euo pipefail

CONF=/etc/nginx/conf.d/services.conf
HOSTS=/etc/nginx/conf.d/seo-hosts.conf
DEST=/var/www/tic-tac-toe
MARK_BEGIN='# ===== HOST CANONICALIZATION (managed by deploy/nginx-seo-hosts.sh) ====='
MARK_END='# ===== END HOST CANONICALIZATION ====='
SMOKE="/ /projects /blog /about /kaizex/z/ /sso/ /drip/ /session-logger/ /grafana/ /jenkins/"

codes() { for p in $SMOKE; do printf '%s %s\n' "$p" "$(curl -s -o /dev/null -m 10 -w '%{http_code}' -H 'Host: buildwithkulshresth.com' "http://127.0.0.1$p")"; done; }

if [[ "${1:-}" == "--inspect" ]]; then
  grep -n -E '^\s*(listen|server_name)' "$CONF" | head
  grep -n -E 'add_header' "$CONF" | head || true
  ls -l "$HOSTS" 2>&1 || true
  grep -n "$MARK_BEGIN" "$CONF" || echo "block not applied yet"
  codes; exit 0
fi

grep -q 'SEO ROUTES (managed by deploy/nginx-seo.sh)' "$CONF" || { echo "run deploy/nginx-seo.sh first"; exit 1; }
[ -f "$DEST/favicon-32.png" ] || { echo "missing $DEST/favicon-32.png (deploy the site first)"; exit 1; }
[ "$(grep -c '^\s*server_name _;' "$CONF")" = 1 ] || { echo "expected exactly one 'server_name _;' in $CONF"; exit 1; }

STAMP=$(date +%Y%m%d-%H%M%S)
cp "$CONF" "$CONF.bak.${STAMP}_pre-seo-hosts"
[ -f "$HOSTS" ] && cp "$HOSTS" "$HOSTS.bak.$STAMP" || true
echo "Backup: $CONF.bak.${STAMP}_pre-seo-hosts"
codes > /tmp/seo-hosts.before

cat > "$HOSTS" <<'EOF'
# managed by deploy/nginx-seo-hosts.sh (http-level maps + the www redirect server)

# Cloudflare Flexible SSL: origin always sees plain HTTP, the visitor's scheme arrives in X-Forwarded-Proto.
# GET/HEAD only, so POSTed webhooks that hit http:// are never turned into a 301.
map "$http_x_forwarded_proto:$request_method" $seo_force_https {
    default 0;
    "~^http:(GET|HEAD)$" 1;
}

# Private app UIs: served normally, never indexed. Empty value = header not sent.
map $uri $seo_robots {
    default "";
    "~^/(sso|sso-server|session-logger|drip|drip-api|grafana|jenkins|smat-server|twitter-review|webhook|ai|productivity)(/|$)" "noindex, nofollow";
}

server {
    listen 80;
    listen [::]:80;
    server_name www.buildwithkulshresth.com;
    return 301 https://buildwithkulshresth.com$request_uri;
}
EOF

python3 - "$CONF" "$DEST" "$MARK_BEGIN" "$MARK_END" <<'PY'
import re, sys
conf, dest, b, e = sys.argv[1:5]
s = open(conf).read()
if b in s:
    s = re.sub(r'[ \t]*' + re.escape(b) + r'.*?' + re.escape(e) + r'\n?', '', s, flags=re.S)
block = f"""    {b}
    if ($seo_force_https) {{ return 301 https://$host$request_uri; }}
    add_header X-Robots-Tag $seo_robots always;
    location = /favicon.ico {{ alias {dest}/favicon-32.png; default_type image/png; }}
    location = /webhook-proxy  {{ return 301 /projects/webhook-proxy; }}
    location = /webhook-proxy/ {{ return 301 /projects/webhook-proxy; }}
    {e}
"""
s, n = re.subn(r'([ \t]*server_name _;\n)', lambda m: m.group(1) + block, s, count=1)
assert n == 1, "server_name _; anchor not found"
open(conf, 'w').write(s)
PY

rollback() { echo "ROLLING BACK: $1"; cp "$CONF.bak.${STAMP}_pre-seo-hosts" "$CONF"
  if [ -f "$HOSTS.bak.$STAMP" ]; then cp "$HOSTS.bak.$STAMP" "$HOSTS"; else rm -f "$HOSTS"; fi
  nginx -t && systemctl reload nginx; exit 1; }

nginx -t || rollback "nginx -t failed"
systemctl reload nginx
sleep 1
codes > /tmp/seo-hosts.after
diff -u /tmp/seo-hosts.before /tmp/seo-hosts.after >/dev/null || { diff -u /tmp/seo-hosts.before /tmp/seo-hosts.after; rollback "smoke test status codes changed"; }
echo "smoke test: all $(wc -l < /tmp/seo-hosts.after) existing routes unchanged"

echo "== expectations (simulating Cloudflare)"
chk() { printf '%-58s %s\n' "$1" "$(eval "$2")"; }
chk "www host -> 301 apex"               "curl -s -o /dev/null -w '%{http_code} %{redirect_url}' -H 'Host: www.buildwithkulshresth.com' 'http://127.0.0.1/projects/cicd-automation'"
chk "http visitor -> 301 https"          "curl -s -o /dev/null -w '%{http_code} %{redirect_url}' -H 'Host: buildwithkulshresth.com' -H 'X-Forwarded-Proto: http' 'http://127.0.0.1/projects/slo-observability'"
chk "https visitor -> 200 (no redirect)" "curl -s -o /dev/null -w '%{http_code}' -H 'Host: buildwithkulshresth.com' -H 'X-Forwarded-Proto: https' 'http://127.0.0.1/projects/slo-observability'"
chk "http POST not redirected"           "curl -s -o /dev/null -w '%{http_code}' -X POST -H 'Host: buildwithkulshresth.com' -H 'X-Forwarded-Proto: http' 'http://127.0.0.1/webhook/test'"
chk "/favicon.ico"                       "curl -s -o /dev/null -w '%{http_code} %{content_type}' -H 'Host: buildwithkulshresth.com' 'http://127.0.0.1/favicon.ico'"
chk "/webhook-proxy"                     "curl -s -o /dev/null -w '%{http_code} %{redirect_url}' -H 'Host: buildwithkulshresth.com' 'http://127.0.0.1/webhook-proxy'"
chk "/sso/login X-Robots-Tag"            "curl -sI -H 'Host: buildwithkulshresth.com' 'http://127.0.0.1/sso/login' | grep -i x-robots | tr -d '\r'"
chk "/projects/leadgen-pro has NO noindex" "curl -sI -H 'Host: buildwithkulshresth.com' 'http://127.0.0.1/projects/leadgen-pro' | grep -ci x-robots"
