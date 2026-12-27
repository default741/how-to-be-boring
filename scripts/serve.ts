import { serve } from './lib.ts';

const { url } = await serve(Number(process.env.PORT ?? 4173));
console.log(`Serving out/ at ${url}/`);
