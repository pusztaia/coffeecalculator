import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const args = process.argv.slice(2);
const opt = (name, fallback) => { const i = args.indexOf(`--${name}`); return i < 0 ? fallback : args[i + 1] ?? true; };
const lang = opt('lang', 'hu');
const modes = opt('dark', 'both') === 'both' ? [false, true] : [opt('dark') === 'true'];
const shotsDir = opt('shots', '');
const chromePath = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const profile = join(tmpdir(), `coffeecalc-audit-${process.pid}`);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const SIZES = [[375, 812], [393, 852], [440, 956], [820, 1180], [812, 375], [852, 393], [956, 440], [1180, 820]];

const server = spawn('node', ['node_modules/vite/bin/vite.js', 'preview', '--port', '4317', '--strictPort'], { stdio: 'ignore' });
const chrome = spawn(chromePath, ['--headless=new', '--remote-debugging-port=9336', `--user-data-dir=${profile}`, '--mute-audio', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
const stop = () => { server.kill(); chrome.kill(); };
process.on('exit', stop);

let target;
for (let i = 0; i < 40 && !target; i++) {
  await sleep(250);
  target = await fetch('http://127.0.0.1:9336/json').then((r) => r.json()).then((l) => l.find((t) => t.type === 'page')).catch(() => null);
}
if (!target) { console.error('Chrome did not start (set CHROME to its path)'); process.exit(2); }
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0;
const pending = new Map();
ws.onmessage = (e) => { const m = JSON.parse(e.data); pending.get(m.id)?.(m); };
const send = (method, params = {}) => new Promise((res, rej) => { pending.set(++id, (m) => (m.error ? rej(new Error(method + ': ' + m.error.message)) : res(m.result))); ws.send(JSON.stringify({ id, method, params })); });
const run = async (e) => {
  const r = await send('Runtime.evaluate', { expression: `(async()=>{${e}})()`, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception.description.split('\n')[0]);
  return r.result.value;
};

await send('Page.enable');
await send('Page.addScriptToEvaluateOnNewDocument', { source: `
  document.addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = '*,*::before,*::after{transition:none!important;animation:none!important}'; document.head.append(s); });
  Object.defineProperty(navigator, 'bluetooth', { value: {} });
` });

const check = `
  const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const rgba = (v) => { c.clearRect(0,0,1,1); c.fillStyle = v; c.fillRect(0,0,1,1); const d = c.getImageData(0,0,1,1).data; return [d[0],d[1],d[2],d[3]/255]; };
  const over = (top, under) => [0,1,2].map((i) => top[i]*top[3] + under[i]*(1-top[3])).concat(1);
  const bgOf = (el) => { const chain = []; for (let n = el; n; n = n.parentElement) chain.unshift(rgba(getComputedStyle(n).backgroundColor)); return chain.reduce((a, b) => over(b, a), [255,255,255,1]); };
  const lum = (p) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v/12.92 : ((v+0.055)/1.055)**2.4; }; return 0.2126*f(p[0])+0.7152*f(p[1])+0.0722*f(p[2]); };
  const scope = document.querySelector('[role=dialog]') ?? document.body;
  const name = (el) => (el.getAttribute('aria-label') || el.textContent.trim() || el.title || '').slice(0, 30);
  const res = { small: [], contrast: [], clipped: [], unnamed: [], tiny: [], cut: [], spill: [], overflow: [] };
  const over1 = document.documentElement.scrollWidth - innerWidth;
  if (over1 > 0) res.overflow.push('page ' + over1 + 'px');
  if (scope !== document.body && scope.scrollWidth - scope.clientWidth > 0) res.overflow.push('dialog ' + (scope.scrollWidth - scope.clientWidth) + 'px');
  for (const el of scope.querySelectorAll('button, select, summary, input, a[href]')) {
    const r = el.getBoundingClientRect(); if (!r.width) continue;
    if (r.width < 43.5 || r.height < 43.5) res.small.push(name(el) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height));
    if (!name(el)) res.unnamed.push(el.outerHTML.slice(0, 60));
  }
  for (const el of scope.querySelectorAll('*')) {
    const text = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).join('');
    const r = el.getBoundingClientRect(); if (!text || !r.width || el.closest('.sr-only')) continue;
    const s = getComputedStyle(el);
    if (parseFloat(s.fontSize) < 12) res.tiny.push(text.slice(0, 24));
    if (el.scrollWidth > el.clientWidth + 1 && s.overflow === 'hidden') res.clipped.push(text.slice(0, 30));
    if (el.closest('.cta, :disabled')) continue;
    const bg = bgOf(el), fg = over(rgba(s.color), bg);
    const [a, b] = [lum(fg), lum(bg)].sort((x, y) => y - x);
    const ratio = (a + 0.05) / (b + 0.05);
    const large = parseFloat(s.fontSize) >= 24 || (parseFloat(s.fontSize) >= 18.66 && +s.fontWeight >= 700);
    if (ratio < (large ? 3 : 4.5)) res.contrast.push(text.slice(0, 24) + ' ' + ratio.toFixed(2));
  }
  const d = document.querySelector('[role=dialog]');
  if (d) {
    const r = d.getBoundingClientRect(); const oy = getComputedStyle(d).overflowY;
    if (r.top < -1 || r.bottom > innerHeight + 1 || r.left < -1 || r.right > innerWidth + 1) res.cut.push('dialog off screen');
    if (d.scrollHeight > d.clientHeight + 1 && !['auto','scroll'].includes(oy) && d.getAttribute('aria-label') !== 'Menu') res.cut.push('dialog not scrollable');
  }
  const turned = getComputedStyle(document.getElementById('root')).transform !== 'none';
  for (const el of scope.querySelectorAll('button, span, p, summary')) { const box = el.parentElement.closest('.card, .hero, [role=dialog]'); const r = el.getBoundingClientRect(); if (box && r.width > 1 && !el.closest('.sr-only') && ((!turned && r.right > box.getBoundingClientRect().right + 1) || (el.clientWidth && el.scrollWidth > el.clientWidth + 1))) res.spill.push(name(el)); }
  return res;
`;

const waitFor = async (expr) => { for (let i = 0; i < 60; i++) { if (await run(`return !!(${expr})`).catch(() => false)) return true; await sleep(100); } return false; };
const click = async (expr) => { if (!(await waitFor(expr))) throw new Error('missing: ' + expr.slice(0, 60)); await run(`(${expr}).click()`); await sleep(250); };
const btn = (t) => `[...document.querySelectorAll('button')].find(b => (b.getAttribute('aria-label') ?? '').includes('${t}') || b.textContent.includes('${t}'))`;
const menuBtn = `document.querySelector('header [aria-expanded]')`;
const tab = (i) => `document.querySelectorAll('[data-tabs] button')[${i}]`;
const states = [
  ['main', async () => {}],
  ['menu', () => click(menuBtn)],
  ['keypad', () => click(`document.querySelector('.hero [aria-pressed=true]')`)],
  ['settings', async () => { await click(menuBtn); await click(`[...document.querySelectorAll('[role=dialog] button')].at(-1)`); }],
  ['timer', () => click(`document.querySelector('[data-start]')`)],
  ['grinder', () => click(btn('Timemore'))],
  ['picker', () => click(tab(3))],
  ['moka', () => click(tab(1))],
];

const findings = new Map();
let checked = 0;
for (const dark of modes) for (const [width, height] of SIZES) {
  const landscape = width > height && height < 500;
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: true, ...(landscape ? { screenOrientation: { type: 'landscapePrimary', angle: 90 } } : {}) });
  await send('Page.navigate', { url: 'http://localhost:4317/' });
  await waitFor(`document.querySelector('.hero')`);
  await run(`localStorage.clear(); localStorage.setItem('coffeecalc-settings', JSON.stringify({ lang: '${lang}', darkMode: ${dark} }))`);
  await send('Page.reload');
  await waitFor(`document.querySelector('.hero')`);
  await run(`await document.fonts.ready`);
  for (const [state, open] of states) {
    if (state !== 'main' && await run(`return !!document.querySelector('[role=dialog]')`)) {
      await run(`document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))`);
      await sleep(250);
      if (await run(`return !!document.querySelector('[role=dialog]')`)) { await send('Page.reload'); await waitFor(`document.querySelector('.hero')`); }
    }
    await open();
    await sleep(200);
    const label = `${dark ? 'dark' : 'light'} ${width}x${height} ${state}`;
    const r = await run(check);
    checked++;
    for (const kind of Object.keys(r)) for (const v of r[kind]) {
      const key = `${kind}: ${v}`;
      if (!findings.has(key)) findings.set(key, []);
      findings.get(key).push(label);
    }
    if (shotsDir && !dark) {
      mkdirSync(shotsDir, { recursive: true });
      const { data } = await send('Page.captureScreenshot', { format: 'jpeg', quality: 60 });
      writeFileSync(join(shotsDir, `${label.replace(/ /g, '-')}.jpg`), Buffer.from(data, 'base64'));
    }
  }
}

ws.close();
stop();
const lines = [...findings].slice(0, Number(opt('max', 30))).map(([k, v]) => `${k}  [${v.length}x, first: ${v[0]}]`);
console.log(lines.length ? lines.join('\n') : `OK: ${checked} screens (${SIZES.length} sizes x ${states.length} states x ${modes.length} modes), no findings`);
process.exit(lines.length ? 1 : 0);
