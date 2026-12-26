#!/usr/bin/env node
// Revisa una página contra la lista anti-genérico y toma capturas en celular y escritorio.
// Uso: node revisar.mjs <archivo.html | http://...> [--salida carpeta] [--tramos]
// --tramos guarda además una captura por cada pantalla de scroll.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const FUENTES = /^(inter|roboto|arial|helvetica|helvetica neue|open sans|poppins|montserrat|system-ui|-apple-system|blinkmacsystemfont|segoe ui|sans-serif|serif|monospace|times|times new roman)$/i;
const FRASES = /siguiente nivel|soluciones (innovadoras|integrales)|potencia tu|descubre la magia|bienvenid[oa]s? a (nuestr|mi )|pasi[oó]n por|lorem ipsum|texto de ejemplo|next level|unlock your|elevate your/gi;

/** Reglas que se pueden revisar leyendo el HTML. */
export function revisarHtml(html) {
  const errores = [], avisos = [];
  const css = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map(m => m[1]).join('\n');
  const texto = html.replace(/<(script|style)[\s\S]*?<\/\1>|<!--[\s\S]*?-->/gi, ' ').replace(/<[^>]+>/g, ' ');

  const frases = [...new Set((texto.match(FRASES) || []).map(f => f.toLowerCase()))];
  if (frases.length) errores.push(`Frases vacías o de relleno: ${frases.join(', ')}`);
  const emojis = [...new Set(texto.match(/\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F/gu) || [])];
  if (emojis.length) errores.push(`Emojis en la página: ${emojis.join(' ')}`);
  if (!/<html[^>]+lang=/i.test(html)) errores.push('Falta lang en <html>');
  if (!/<meta[^>]+name=["']?viewport/i.test(html)) errores.push('Falta la etiqueta viewport');
  if (!/<title>[^<]+<\/title>/i.test(html)) errores.push('Falta <title>');
  if (!/<meta[^>]+name=["']?description/i.test(html)) avisos.push('Falta la meta description');

  for (const [g] of css.matchAll(/(?:linear|radial|conic)-gradient\([^;}]*/gi)) {
    if ((g.match(/#[0-9a-f]{6}\b/gi) || []).some(esMorado)) { avisos.push('Hay un degradado con morado: ¿lo pidió la persona?'); break; }
  }
  const usos = p => [...css.matchAll(new RegExp(`(?:^|[;{\\s])${p}:\\s*([^;}]+)`, 'gi'))].map(m => m[1].trim()).filter(v => !/^(0|none)$/.test(v));
  for (const p of ['border-radius', 'box-shadow']) {
    const v = usos(p);
    if (v.length >= 5 && new Set(v).size === 1) avisos.push(`El mismo ${p} se repite ${v.length} veces: ${v[0]}`);
  }
  if (html.length > 300_000) avisos.push(`El HTML pesa ${Math.round(html.length / 1024)} KB`);
  return { errores, avisos };
}

function esMorado(hex) {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  return b > 140 && r > 70 && r < b && g < r * 0.85;
}

/** Corre dentro de la página. */
function revisarEnPagina(ancho) {
  const errores = [], avisos = [];
  const nombre = e => e.tagName.toLowerCase() + (e.id ? '#' + e.id : e.classList.length ? '.' + e.classList[0] : '');
  const resumen = l => [...new Set(l)].slice(0, 8).join('; ');
  const visible = e => e.checkVisibility({ opacityProperty: true, visibilityProperty: true });

  const extra = document.documentElement.scrollWidth - innerWidth;
  if (extra > 1) errores.push(`La página se desborda ${extra}px a lo ancho`);
  const h1 = document.querySelectorAll('h1').length;
  if (h1 !== 1) errores.push(`Debe haber un solo h1 y hay ${h1}`);
  if (!document.querySelector('main')) errores.push('Falta <main>');
  let previo = 0;
  for (const h of document.querySelectorAll('h1,h2,h3,h4,h5,h6')) {
    const n = +h.tagName[1];
    if (n > previo + 1) avisos.push(`Encabezado saltado: h${previo} a h${n} en "${h.textContent.trim().slice(0, 30)}"`);
    previo = n;
  }
  const sinAlt = document.querySelectorAll('img:not([alt])').length;
  if (sinAlt) errores.push(`${sinAlt} imágenes sin alt`);
  const sinNombre = [...document.querySelectorAll('a,button,input:not([type=hidden]),select,textarea')].filter(e => visible(e) &&
    !(e.textContent.trim() || e.getAttribute('aria-label') || e.getAttribute('aria-labelledby') || e.title || e.labels?.length || e.querySelector('img[alt]:not([alt=""]),svg title')));
  if (sinNombre.length) errores.push(`Controles sin nombre accesible: ${resumen(sinNombre.map(nombre))}`);

  const familia = e => getComputedStyle(e).fontFamily.split(',')[0].replace(/["']/g, '').trim();
  const cargadas = new Set([...document.fonts].filter(f => f.status === 'loaded').map(f => f.family.replace(/["']/g, '')));
  const fuentes = [...new Set([document.querySelector('h1'), document.querySelector('main p'), document.body].filter(Boolean).map(familia))];

  // Contraste: solo donde el fondo es un color plano que se puede calcular.
  const lienzo = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const rgba = c => { lienzo.clearRect(0, 0, 1, 1); lienzo.fillStyle = c; lienzo.fillRect(0, 0, 1, 1); const d = lienzo.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const lum = c => { const [r, g, b] = c.map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
  const mezcla = (a, b) => [0, 1, 2].map(i => a[i] * a[3] + b[i] * (1 - a[3]));
  const malos = [], chicos = []; let sinMedir = 0;
  const pasos = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const vistos = new Set(), encimados = [], salidos = [];
  const dibujos = [...document.querySelectorAll('svg,img,video,canvas')].filter(visible).map(e => {
    let n = e; while (n !== document.body && getComputedStyle(n).position === 'static') n = n.parentElement;
    return { n, e, suelto: n !== document.body && ['absolute', 'fixed'].includes(getComputedStyle(n).position), r: e.getBoundingClientRect() };
  }).filter(d => d.suelto && d.r.width > 40 && d.r.height > 40);
  while (pasos.nextNode()) {
    const e = pasos.currentNode.parentElement;
    if (!pasos.currentNode.textContent.trim() || vistos.has(e) || e.closest('svg,script,style,noscript,[aria-hidden=true]') || !visible(e)) continue;
    vistos.add(e);
    const s = getComputedStyle(e), px = parseFloat(s.fontSize);
    if (px < 13) chicos.push(`${nombre(e)} ${px}px`);
    const rango = document.createRange(); rango.selectNodeContents(pasos.currentNode);
    const t = rango.getBoundingClientRect(), muestra = `${nombre(e)} "${e.textContent.trim().slice(0, 24)}"`;
    let caja = e; while (caja !== document.body && getComputedStyle(caja).display === 'inline') caja = caja.parentElement;
    if (caja.clientWidth > 1 && t.right > Math.min(innerWidth, caja.getBoundingClientRect().right) + 3) salidos.push(muestra);
    if (dibujos.some(d => !d.n.contains(e) && getComputedStyle(d.n).backfaceVisibility !== 'hidden' && t.left < d.r.right - 8 && t.right > d.r.left + 8 && t.top < d.r.bottom - 8 && t.bottom > d.r.top + 8)) encimados.push(muestra);
    const capas = []; let n = e, plano = true;
    for (; n; n = n.parentElement) {
      const sn = getComputedStyle(n);
      if (sn.backgroundImage !== 'none') { plano = false; break; }
      const c = rgba(sn.backgroundColor);
      if (c[3] > 0) capas.push(c);
      if (c[3] === 1) break;
    }
    if (!plano) { sinMedir++; continue; }
    const fondo = capas.reverse().reduce((b, c) => mezcla(c, b), [255, 255, 255]);
    const letra = mezcla(rgba(s.color), fondo);
    const [a, b] = [lum(letra), lum(fondo)].sort((x, y) => y - x);
    const razon = (a + .05) / (b + .05);
    const grande = px >= 24 || (px >= 18.66 && +s.fontWeight >= 700);
    if (razon < (grande ? 3 : 4.5)) malos.push(`${nombre(e)} "${e.textContent.trim().slice(0, 24)}" ${razon.toFixed(2)}:1`);
  }
  if (malos.length) errores.push(`Contraste bajo: ${resumen(malos)}`);
  if (salidos.length) avisos.push(`Texto que se sale de su caja o de la pantalla: ${resumen(salidos)}`);
  if (encimados.length) avisos.push(`Texto encima de una ilustración, confirma que se lea: ${resumen(encimados)}`);
  if (chicos.length) avisos.push(`Texto menor a 13px: ${resumen(chicos)}`);
  if (sinMedir) avisos.push(`${sinMedir} textos sobre imagen o degradado: revisa su contraste a ojo`);

  if (ancho < 600) {
    const bajos = [...document.querySelectorAll('button,input:not([type=hidden]),select,a')].filter(e => {
      const r = e.getBoundingClientRect();
      const enLinea = e.tagName === 'A' && getComputedStyle(e).display === 'inline';
      return visible(e) && r.height && r.height < 43.5 && !enLinea && !e.labels?.length;
    });
    if (bajos.length) avisos.push(`Controles de menos de 44px de alto: ${resumen(bajos.map(e => `${nombre(e)} ${Math.round(e.getBoundingClientRect().height)}px`))}`);
  }
  return { errores, avisos, fuentes, sinCargar: fuentes.filter(f => !cargadas.has(f)), alto: document.documentElement.scrollHeight };
}

function buscarChrome() {
  const e = process.env;
  const rutas = [
    e.CHROME_PATH,
    ...[e.PROGRAMFILES, e['PROGRAMFILES(X86)'], e.LOCALAPPDATA].filter(Boolean).flatMap(b => [join(b, 'Google/Chrome/Application/chrome.exe'), join(b, 'Microsoft/Edge/Application/msedge.exe')]),
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/snap/bin/chromium', '/usr/bin/microsoft-edge',
  ];
  return rutas.find(r => r && existsSync(r));
}

const espera = ms => new Promise(r => setTimeout(r, ms));

async function abrirChrome(ruta) {
  const perfil = mkdtempSync(join(tmpdir(), 'web-unica-'));
  const proceso = spawn(ruta, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${perfil}`, '--no-first-run', '--hide-scrollbars', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const cerrar = async () => {
    const fin = new Promise(r => proceso.once('exit', r));
    if (proceso.exitCode === null && proceso.kill()) await Promise.race([fin, espera(3000)]);
    try { rmSync(perfil, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* Windows puede tardar en soltar el perfil; queda en temporales */ }
  };
  try {
    const url = await new Promise((ok, mal) => {
      let salida = '';
      const reloj = setTimeout(() => mal(new Error('El navegador no respondió en 20 s')), 20_000);
      proceso.on('error', mal);
      proceso.on('exit', c => mal(new Error(`El navegador se cerró (código ${c})`)));
      proceso.stderr.on('data', d => { const m = (salida += d).match(/ws:\/\/\S+/); if (m) { clearTimeout(reloj); ok(m[0]); } });
    });
    const ws = new WebSocket(url);
    await new Promise((ok, mal) => { ws.onopen = ok; ws.onerror = () => mal(new Error('No se pudo conectar al navegador')); });
    let id = 0; const pendientes = new Map(), oyentes = [];
    ws.onmessage = ({ data }) => {
      const m = JSON.parse(data);
      if (!m.id) return oyentes.forEach(f => f(m));
      const p = pendientes.get(m.id); pendientes.delete(m.id);
      m.error ? p.mal(new Error(m.error.message)) : p.ok(m.result);
    };
    const enviar = (method, params = {}, sessionId) => new Promise((ok, mal) => { pendientes.set(++id, { ok, mal }); ws.send(JSON.stringify({ id, method, params, sessionId })); });
    return { enviar, oyentes, cerrar };
  } catch (e) { await cerrar(); throw e; }
}

async function principal() {
  const args = process.argv.slice(2);
  const i = args.indexOf('--salida');
  const salida = resolve(i >= 0 ? args.splice(i, 2)[1] : 'capturas');
  const tramos = args.includes('--tramos');
  const destino = args.find(a => !a.startsWith('--'));
  if (!destino) throw new Error('Uso: node revisar.mjs <archivo.html | http://...> [--salida carpeta] [--tramos]');
  if (typeof WebSocket === 'undefined') throw new Error('Se necesita Node 22 o más nuevo');
  const remota = /^https?:/.test(destino);
  const html = remota ? await (await fetch(destino)).text() : readFileSync(destino, 'utf8');
  const url = remota ? destino : pathToFileURL(resolve(destino)).href;

  const { errores, avisos } = revisarHtml(html);
  const agrega = (lista, titulo, nuevos) => nuevos.forEach(n => { const t = `${titulo}: ${n}`; if (!lista.includes(t)) lista.push(t); });
  const ruta = buscarChrome();
  if (!ruta) throw new Error('No encontré Chrome, Edge ni Chromium. Indica la ruta en CHROME_PATH.');
  mkdirSync(salida, { recursive: true });
  const { enviar, oyentes, cerrar } = await abrirChrome(ruta);
  try {
    for (const [vista, width, height] of [['celular', 390, 844], ['escritorio', 1440, 900], ['angosto', 360, 740]]) {
      const { targetId } = await enviar('Target.createTarget', { url: 'about:blank' });
      const { sessionId } = await enviar('Target.attachToTarget', { targetId, flatten: true });
      const p = (m, x) => enviar(m, x, sessionId);
      const evalua = async expression => {
        const r = await p('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
        if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
        return r.result.value;
      };
      const foto = async (archivo, clip) => {
        const { data } = await p('Page.captureScreenshot', { format: 'png', ...(clip && { clip, captureBeyondViewport: true }) });
        writeFileSync(join(salida, archivo), Buffer.from(data, 'base64'));
      };
      const cargar = async () => {
        const lista = new Promise(ok => oyentes.push(m => m.sessionId === sessionId && m.method === 'Page.loadEventFired' && ok()));
        const { errorText } = await p('Page.navigate', { url });
        if (errorText) throw new Error(`No se pudo abrir ${url}: ${errorText}`);
        await Promise.race([lista, espera(20_000)]);
        await evalua('document.fonts.ready.then(() => 1)');
        await espera(1800);
      };
      oyentes.push(m => {
        if (m.sessionId === sessionId && m.method === 'Runtime.exceptionThrown') agrega(errores, 'JavaScript', [m.params.exceptionDetails.exception?.description?.split('\n')[0] || m.params.exceptionDetails.text]);
      });
      await p('Page.enable'); await p('Runtime.enable');
      await p('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 600 });
      await cargar();
      const alto = await evalua('document.documentElement.scrollHeight');
      if (vista !== 'angosto') await foto(`${vista}-inicio.png`);
      for (let y = 0, n = 1; y < alto; y += height, n++) {   // recorre la página para disparar lo ligado al scroll
        await evalua(`scrollTo({ top: ${y}, behavior: 'instant' })`);
        await espera(tramos ? 900 : 250);
        if (tramos && vista !== 'angosto') await foto(`${vista}-${String(n).padStart(2, '0')}.png`);
      }
      await espera(700);
      const r = await evalua(`(${revisarEnPagina})(${width})`);
      agrega(errores, vista, r.errores); agrega(avisos, vista, r.avisos);
      agrega(errores, 'Tipografía', r.fuentes.filter(f => FUENTES.test(f)).map(f => `${f} está en la lista prohibida`));
      agrega(errores, 'Tipografía', r.sinCargar.filter(f => !FUENTES.test(f)).map(f => `${f} no cargó (¿nombre mal escrito o sin internet?)`));
      if (vista !== 'angosto') {
        await evalua(`scrollTo({ top: 0, behavior: 'instant' })`); await espera(300);
        await foto(`${vista}-completa.png`, { x: 0, y: 0, width, height: Math.min(r.alto, 16_000), scale: 1 });
      }
      if (vista === 'celular') {   // con movimiento reducido nada debe seguir animándose ni quedar invisible
        await p('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
        await cargar();
        const m = await evalua(`({
          vivas: document.getAnimations().filter(a => a.playState === 'running').length,
          ocultos: [...document.querySelectorAll('main :is(h1,h2,h3,p,li,a,button)')].filter(e => e.textContent.trim() && !e.closest('[aria-hidden=true]') && e.checkVisibility() && !e.checkVisibility({ opacityProperty: true })).length })`);
        if (m.vivas) agrega(errores, 'Movimiento reducido', [`${m.vivas} animaciones siguen corriendo`]);
        if (m.ocultos) agrega(errores, 'Movimiento reducido', [`${m.ocultos} textos quedan invisibles`]);
      }
      await enviar('Target.closeTarget', { targetId });
    }
  } finally { await cerrar(); }

  console.log(errores.length ? `ERRORES (${errores.length})\n${errores.map(e => '  x ' + e).join('\n')}` : 'Sin errores');
  if (avisos.length) console.log(`AVISOS (${avisos.length})\n${avisos.map(a => '  - ' + a).join('\n')}`);
  console.log(`Capturas en ${salida}\nAhora ábrelas y recorre checklist.md: esto no revisa si se ve bien.`);
  process.exitCode = errores.length ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  principal().catch(e => { console.error(e.message); process.exitCode = 2; });
}
