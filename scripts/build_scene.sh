#!/bin/sh
# Builds ui/scene3d.js from ui3d/ with three.js bundled in (needs Node and npm; only when the scene changes).
set -e
cd "$(dirname "$0")/.."
T=$(mktemp -d)
SHA=$(cat ui3d/scene.js ui3d/jonny.js ui3d/lot.js ui3d/holiday.js | sha256sum | cut -c1-16)
npm install --prefix "$T" --no-audit --no-fund --silent three@0.188.0 esbuild@0.28.2
NODE_PATH="$T/node_modules" "$T/node_modules/.bin/esbuild" ui3d/scene.js --bundle --minify --format=esm --target=es2022 --legal-comments=none \
  --banner:js="/* Built from ui3d/ ($SHA) by scripts/build_scene.sh. Includes three.js 0.188.0, MIT, (c) three.js authors: ui/vendor/LICENSE-three.txt */" --outfile=ui/scene3d.js
cp "$T/node_modules/three/LICENSE" ui/vendor/LICENSE-three.txt
rm -rf "$T"
ls -l ui/scene3d.js
