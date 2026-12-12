import { build } from 'esbuild';
import path from 'node:path';
const here = path.resolve('.');
await build({ entryPoints:['svc.ts'], bundle:true, platform:'node', format:'esm', outfile:'svc.mjs', logLevel:'warning',
  define:{ 'import.meta.env.VITE_API_BASE_URL':'"http://localhost:8000"' },
  plugins:[{name:'r',setup(b){ b.onResolve({filter:/\/api$/},()=>({path:path.join(here,'api.js')})); }}] });
