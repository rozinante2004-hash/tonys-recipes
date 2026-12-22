#!/bin/bash
# What the built app says about itself, held to what it should: bash android/check/package.sh <file.apk> <test|beta>
set -euo pipefail
apk=$1 copy=$2 here=$(cd "$(dirname "$0")/../.." && pwd)
bt=$(ls -d "$ANDROID_HOME"/build-tools/* | sort -V | tail -1)
want() { node -p "const c=require('$here/tools/environments.json')['$copy']; $1"; }
badging=$("$bt/aapt2" dump badging "$apk")
strings=$("$bt/aapt2" dump strings "$apk")
bad=0; check() { if grep -qF -- "$2" <<<"$3"; then echo "ok   $1"; else echo "FAIL $1 — no: $2"; bad=1; fi; }
check "its package name"        "package: name='$(want 'c.android.package')'" "$badging"
check "its name"                "application-label:'$(want 'c.manifest.name')'" "$badging"
check "targets Android 16"      "targetSdkVersion:'36'" "$badging"
check "opens this copy"         "$(want 'c.siteOrigin')/" "$strings"
perms=$(grep "^uses-permission" <<<"$badging" | sed "s/.*name='\([^']*\)'.*/\1/" | sort)
echo "rights it asks for:"; sed 's/^/  /' <<<"$perms"
extra=$(grep -vE '^(android\.permission\.POST_NOTIFICATIONS|.*\.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION)$' <<<"$perms" || true)
[ -z "$extra" ] && echo "ok   asks for notifications only" || { echo "FAIL asks for more than notifications: $extra"; bad=1; }
grep -q "debuggable" <<<"$badging" && { echo "FAIL it is a debug build"; bad=1; } || echo "ok   not a debug build"
print=$("$bt/apksigner" verify --print-certs "$apk" | sed -n 's/.*certificate SHA-256 digest: //p' | head -1 | tr a-f A-F | sed 's/../&:/g; s/:$//')
echo "FINGERPRINT $print"
[ -n "${GITHUB_STEP_SUMMARY:-}" ] && printf '**%s** — signed with\n\n`%s`\n' "$(basename "$apk")" "$print" >> "$GITHUB_STEP_SUMMARY"
exit $bad
