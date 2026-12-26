#!/bin/bash
# ./run.sh <test> args...   (bundles test/sim/<test>.ts and runs it with node)
cd "$(dirname "$0")/../.." && npx esbuild test/sim/$1.ts --bundle --format=esm --platform=node --outfile=/tmp/soft_$1.mjs --log-level=error --define:DEV=true --banner:js="import { createRequire as __cr } from 'node:module'; const require = __cr(import.meta.url);" && t=$1 && shift && node /tmp/soft_$t.mjs "$@"
