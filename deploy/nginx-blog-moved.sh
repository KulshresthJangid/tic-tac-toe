#!/usr/bin/env bash
# One-time, idempotent: the blog moved to https://blog.buildwithkulshresth.com, so 301 every old /blog URL there.
#   /blog and /blog/        -> https://blog.buildwithkulshresth.com/
#   /blog/<slug>[/]         -> https://blog.buildwithkulshresth.com/<slug>
# Replaces the three /blog locations that deploy/nginx-seo.sh added to services.conf. Run on the server as root, AFTER the
# blog host is live (deploy/nginx-blog-site.sh in tool-admin-blog). Backs up first and restores if `nginx -t` fails.
# Do not re-run nginx-seo.sh afterwards without removing "blog" from its TOP_PAGES and sections: it would re-add the old pages.
set -euo pipefail
CONF=/etc/nginx/conf.d/services.conf
if grep -q 'MOVED: blog' "$CONF"; then echo "already redirected"; exit 0; fi
BAK="$CONF.bak.$(date +%Y%m%d-%H%M%S)"; cp "$CONF" "$BAK"; echo "Backup: $BAK"
python3 - "$CONF" <<'PY'
import re, sys
p = sys.argv[1]; s = open(p).read()
HOST = "https://blog.buildwithkulshresth.com"
# 1. the two exact-match lines
s, n1 = re.subn(r"    location = /blog  \{[^\n]*\}\n", f"    # MOVED: blog -> {HOST}\n    location = /blog {{ return 301 {HOST}/; }}\n", s)
s, n2 = re.subn(r"    location = /blog/ \{ return 301 /blog; \}\n", f"    location = /blog/ {{ return 301 {HOST}/; }}\n", s)
# 2. the section block
s, n3 = re.subn(r"    location \^~ /blog/ \{.*?\n    \}\n",
                f"    location ^~ /blog/ {{ rewrite ^/blog/(.+?)/?$ {HOST}/$1 permanent; }}\n", s, flags=re.S)
if (n1, n2, n3) != (1, 1, 1):
    sys.exit(f"expected to replace 1+1+1 blocks, replaced {n1}+{n2}+{n3}; refusing to guess")
open(p, "w").write(s)
PY
if nginx -t 2>&1; then systemctl reload nginx && echo "nginx reloaded"; else cp "$BAK" "$CONF"; echo "nginx -t failed, restored $BAK"; exit 1; fi
