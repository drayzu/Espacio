// Prints numbers worked out inside the worlds that the script needs to know.
import { build } from 'vite';
await build({ logLevel: 'error', configFile: false, build: { write: true, outDir: 'capturas/mia', lib: { entry: 'src/' + (process.argv[2] ?? 'mundos/vivo.ts') + '', formats: ['es'], fileName: 'v' }, minify: false } });
const v = await import('../capturas/mia/v.js'); console.log(process.argv[3] ? v[process.argv[3]] : Object.keys(v));
