// node build.mjs [dev]   -> public/game.js, public/host.js, server.mjs
import { build } from 'esbuild'; const dev = process.argv.includes('dev');
const o = { bundle: true, format: 'esm', target: 'es2022', minify: !dev, sourcemap: false, logLevel: 'warning', legalComments: 'none', define: { 'process.env.NODE_ENV': '"production"', DEV: String(dev) } };
await build({ ...o, entryPoints: ['src/client/main.ts'], outfile: 'public/game.js' }); await build({ ...o, entryPoints: ['src/client/net/host.worker.ts'], outfile: 'public/host.js' });
await build({ ...o, minify: false, platform: 'node', target: 'node20', entryPoints: ['src/server/node.ts'], outfile: 'server.mjs', banner: { js: "import { createRequire as __cr } from 'node:module'; const require = __cr(import.meta.url);" } }); await build({ ...o, minify: false, entryPoints: ['src/server/cloudflare.ts'], outfile: 'cloudflare/worker.js', external: ['cloudflare:workers'] }); console.log('built');
