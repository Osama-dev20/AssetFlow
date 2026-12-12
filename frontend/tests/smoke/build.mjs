import { build } from 'esbuild';
import path from 'node:path';
const here = path.resolve('.');
const redirect = {
  name: 'redirect',
  setup(b) {
    b.onResolve({ filter: /^lucide-react$/ }, () => ({ path: path.join(here, 'lucide.js') }));
    b.onResolve({ filter: /context\/AppContext$/ }, () => ({ path: path.join(here, 'ctx.js') }));
    b.onResolve({ filter: /lib\/soundEffects$/ }, () => ({ path: path.join(here, 'sound.js') }));
  },
};
await build({
  entryPoints: ['run.tsx'], bundle: true, platform: 'node', format: 'esm', outfile: 'out.mjs',
  jsx: 'automatic', plugins: [redirect], logLevel: 'warning',
  external: ['react', 'react-dom', 'react/jsx-runtime', 'react-dom/server'],
  
});
