#!/usr/bin/env sh
# Publish the website to the Hostinger VPS (lyricswellness.com).
# Builds dist/, then copies it into /root/lyricswellness/site, which the
# lyricswellness-web nginx container serves. No restart is needed.
set -e
cd "$(dirname "$0")/.."
KEY="$HOME/.ssh/hk_vps_ed25519"
HOST="root@72.61.226.179"

node scripts/build.mjs
ssh -i "$KEY" "$HOST" 'rm -rf /root/lyricswellness/site.new && mkdir -p /root/lyricswellness/site.new'
scp -i "$KEY" -q -r dist/* "$HOST:/root/lyricswellness/site.new/"
ssh -i "$KEY" "$HOST" 'cd /root/lyricswellness && rm -rf site.old && mv site site.old && mv site.new site && docker restart lyricswellness-web >/dev/null && rm -rf site.old'
echo "Published. Check https://lyricswellness.com/"
