#!/bin/sh
# Build the five robot programs in hex/ into .hex files with the PXT CLI.
# Usage: tools/build_hex.sh <dir where `npm install pxt && npx pxt target microbit` was run>
set -e
PXT_DIR="$1"
APP_DIR="$(cd "$(dirname "$0")/.." && pwd)"
WORK="$PXT_DIR/proj"
for k in A B C D E; do
  name=$(sed -n 's/.*"name": "\(.*\)-Bluetooth-tichy-servo".*/\1/p' "$APP_DIR/hex/$k/pxt.json")
  rm -rf "$WORK/$k" && mkdir -p "$WORK" && cp -r "$APP_DIR/hex/$k" "$WORK/$k"
  (cd "$WORK/$k" && npx --prefix "$PXT_DIR" pxt install >/dev/null && npx --prefix "$PXT_DIR" pxt build >/dev/null)
  cp "$WORK/$k/built/binary.hex" "$APP_DIR/hex/$k/$name.hex"
  echo "$k -> hex/$k/$name.hex"
done
