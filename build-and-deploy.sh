#!/usr/bin/env bash
set -euo pipefail
ORIG_DIR="$PWD"
TMP_DIR="/tmp/indenture-build"
rm -rf "$TMP_DIR"
mkdir -p "$TMP_DIR"
cp -R "$ORIG_DIR"/ "$TMP_DIR/"
cd "$TMP_DIR"
# Use existing deps if present; otherwise rely on host environment
npm run build
cp -f "$TMP_DIR/main.js" "$ORIG_DIR/main.js"
echo "Built and deployed main.js to $ORIG_DIR/main.js"
