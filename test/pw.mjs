// chromium for the tests: it draws without a graphics card, so the notice about that is marked as seen (SOFT=1 shows it)
import { chromium as C } from '/home/claude/.npm-global/lib/node_modules/playwright/index.mjs';
export const chromium = { launch: async o => { const b = await C.launch(o), nc = b.newContext.bind(b); b.newContext = async q => { const c = await nc(q); if (!process.env.SOFT) await c.addInitScript(() => { try { sessionStorage.setItem('sabot.soft', '1'); } catch { /* no storage here */ } }); return c; }; b.newPage = async q => (await b.newContext(q)).newPage(); return b; } };
