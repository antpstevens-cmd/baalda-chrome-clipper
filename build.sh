#!/usr/bin/env sh
set -e
cd "$(dirname "$0")"
v=$(sed -n 's/.*"version": *"\([^"]*\)".*/\1/p' extension/manifest.json)
mkdir -p dist
rm -f "dist/clipper-for-baalda-$v.zip"
(cd extension && zip -qr "../dist/clipper-for-baalda-$v.zip" . -x '.*')
echo "dist/clipper-for-baalda-$v.zip"
