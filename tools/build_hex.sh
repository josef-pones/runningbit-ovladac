#!/bin/sh
# Build the five robot programs in hex/ into .hex files with the PXT CLI.
#
# Uses MakeCode for micro:bit 3.0.63, the version Yahboom built the original
# programs with. Newer versions (v9) crash on micro:bit V2 with panic 070
# (Bluetooth SoftDevice) when a tone plays while Bluetooth is connected.
#
# One-time setup of the toolchain folder:
#   npm install pxt pxt-microbit@3.0.63 pxt-core@6.0.35 pxt-common-packages@7.0.5
#
# Usage: tools/build_hex.sh <toolchain folder>
set -e
PXT_DIR="$1"
APP_DIR="$(cd "$(dirname "$0")/.." && pwd)"
WORK="$PXT_DIR/proj"
# Tells the pxt wrapper which target to use; npm deletes this file on every install.
echo '{ "targetdir": "pxt-microbit" }' > "$PXT_DIR/node_modules/pxtcli.json"
# Download extensions through the MakeCode proxy; the anonymous GitHub API limit
# (60 requests an hour) runs out after a few builds.
export PXT_FORCE_GITHUB_PROXY=1
PXT="node $PXT_DIR/node_modules/pxt/cli.js"
for k in A B C D E; do
  name=$(sed -n 's/.*"name": "\(.*\)-Bluetooth-tichy-servo".*/\1/p' "$APP_DIR/hex/$k/pxt.json")
  rm -rf "$WORK/$k" && mkdir -p "$WORK" && cp -r "$APP_DIR/hex/$k" "$WORK/$k"
  rm -f "$WORK/$k"/*.hex
  (cd "$WORK/$k" && $PXT install >/dev/null && $PXT build >/dev/null)
  cp "$WORK/$k/built/binary.hex" "$APP_DIR/hex/$k/$name.hex"
  echo "$k -> hex/$k/$name.hex"
done
