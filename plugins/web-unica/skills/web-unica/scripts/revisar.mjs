#!/usr/bin/env node
// Revisa una página contra la lista anti-genérico y toma capturas en celular y escritorio.
// Uso: node revisar.mjs <archivo.html | http://...> [--salida carpeta] [--tramos]
// --tramos guarda además una captura por cada pantalla de scroll y las junta en una hoja por vista.
// Uso: node revisar.mjs --estudiar <http://...> [más direcciones] [--salida carpeta]
// --estudiar no revisa: mide letra, color, sombras e imagen de páginas de referencia y las captura.
// Uso: node revisar.mjs --fotos <url de imagen> [más] [--salida carpeta]
// --fotos junta las candidatas en una sola hoja y dice el color de la orilla de cada una.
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
  const cuadros = [...css.matchAll(/@keyframes\s+([\w-]+)\s*\{((?:[^{}]*\{[^{}]*\})*)/g)];
  const trabados = cuadros.filter(([, , c]) => /(?:^|[;{\s])(?:width|height|top|left|right|bottom|margin[\w-]*|padding[\w-]*)\s*:/i.test(c)).map(c => c[1]);
  if (trabados.length) avisos.push(`Animaciones que se traban en celular (${trabados.join(', ')}): usa transform, opacity o clip-path`);
  if (/href=["']https:\/\/(?:wa\.me|api\.whatsapp\.com)\/(?![^"']*[?&]text=)/i.test(html)) avisos.push('Hay enlaces de WhatsApp sin mensaje: agrega ?text= con lo que la persona quiere');
  const ids = new Set([...html.matchAll(/\sid=["']?([^"'\s>]+)/gi)].map(m => m[1]));
  const perdidos = [...new Set([...html.matchAll(/href=["']#([^"']+)/gi)].map(m => m[1]))].filter(d => d !== 'top' && !ids.has(d) && !ids.has(decodificar(d)));
  if (perdidos.length) errores.push(`Enlaces a secciones que no existen: ${perdidos.map(d => '#' + d).join(', ')}`);
  if (/transition(?:-property)?:\s*all\b/i.test(css)) avisos.push('Hay transition: all: nombra solo lo que cambia');
  if ((cuadros.length || /\.animate\(/.test(html)) && !/prefers-reduced-motion/.test(html)) errores.push('Hay animaciones y nada las apaga con prefers-reduced-motion');
  if (html.length > 300_000) avisos.push(`El HTML pesa ${Math.round(html.length / 1024)} KB`);
  return { errores, avisos };
}

function decodificar(t) { try { return decodeURIComponent(t); } catch { return t; } }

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

  const alMenu = [...document.querySelectorAll('nav a[href^="#"]')];
  if (alMenu.length < 3 && document.documentElement.scrollHeight > innerHeight * 5) avisos.push('Página larga sin menú: pon en <nav> de 4 a 6 enlaces a sus secciones');
  else if (alMenu.length >= 3 && !alMenu.some(visible) && ![...document.querySelectorAll('button[popovertarget],button[aria-expanded],button[aria-controls],header summary')].some(visible)) errores.push('El menú está escondido y no hay un botón visible que lo abra');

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
  // Una foto ampliada con scale() mide más de lo que su contenedor deja ver
  const loQueSeVe = e => {
    let { left, top, right, bottom } = e.getBoundingClientRect();
    for (let n = e.parentElement; n && n !== document.body; n = n.parentElement) {
      if (getComputedStyle(n).overflowX === 'visible') continue;
      const c = n.getBoundingClientRect();
      left = Math.max(left, c.left); top = Math.max(top, c.top); right = Math.min(right, c.right); bottom = Math.min(bottom, c.bottom);
    }
    return { left, top, right, bottom, width: right - left, height: bottom - top };
  };
  const dibujos = [...document.querySelectorAll('svg,img,video,canvas')].filter(visible).map(e => {
    let n = e; while (n !== document.body && getComputedStyle(n).position === 'static') n = n.parentElement;
    return { n, e, foto: e.matches('img,video,canvas'), suelto: n !== document.body && ['absolute', 'fixed'].includes(getComputedStyle(n).position), r: loQueSeVe(e) };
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
    const debajo = dibujos.filter(d => !d.n.contains(e) && getComputedStyle(d.n).backfaceVisibility !== 'hidden' && t.left < d.r.right - 8 && t.right > d.r.left + 8 && t.top < d.r.bottom - 8 && t.bottom > d.r.top + 8);
    if (debajo.length) encimados.push(muestra);
    if (debajo.some(d => d.foto)) continue;   // sobre una foto el color de fondo del CSS no dice nada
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
  if (encimados.length) avisos.push(`Texto encima de una imagen, confirma en la captura que se lea y que no tape lo importante: ${resumen(encimados)}`);
  if (chicos.length) avisos.push(`Texto menor a 13px: ${resumen(chicos)}`);
  if (sinMedir) avisos.push(`${sinMedir} textos sobre imagen o degradado: revisa su contraste a ojo`);

  const rotas = [...document.images].filter(i => visible(i) && i.complete && !i.naturalWidth);
  if (rotas.length) errores.push(`Imágenes que no cargaron: ${resumen(rotas.map(i => i.currentSrc.split('?')[0] || nombre(i)))}`);
  if (ancho > 1000) {
    if (![...document.querySelectorAll('img,video,canvas')].some(e => visible(e) && e.getBoundingClientRect().width > 300)) avisos.push('No hay ninguna foto o video grande: confirma que el contenido real sostiene la página');
    const dibujos = [...document.querySelectorAll('svg')].filter(e => { const r = e.getBoundingClientRect(); return visible(e) && r.width * r.height > innerWidth * innerHeight * .1 && e.querySelectorAll('path,rect,circle,ellipse,polygon').length > 8; });
    if (dibujos.length) avisos.push(`${dibujos.length} dibujos SVG grandes: si representan comida, personas u objetos, usa una foto`);
    const sombras = [...document.querySelectorAll('body *')].filter(e => visible(e) && getComputedStyle(e).boxShadow !== 'none').length;
    if (sombras > 6) avisos.push(`${sombras} elementos con sombra: las páginas premium casi no usan`);
    const tamanos = new Set([...vistos].map(e => Math.round(parseFloat(getComputedStyle(e).fontSize))));
    if (tamanos.size > 10) avisos.push(`${tamanos.size} tamaños de letra distintos (${[...tamanos].sort((a, b) => a - b).join(', ')}): junta los parecidos`);
    const etiquetas = [...document.querySelectorAll('h1,h2,h3')].filter(h => { const a = h.previousElementSibling, c = a && getComputedStyle(a); return c && a.textContent.trim().length < 50 && c.textTransform === 'uppercase' && parseFloat(c.letterSpacing) > 0; }).length;
    if (etiquetas > 1) avisos.push(`${etiquetas} títulos con etiquetita en mayúsculas arriba: quítalas`);
  }
  if (ancho < 600) {
    const bajos = [...document.querySelectorAll('button,input:not([type=hidden]),select,a')].filter(e => {
      const r = e.getBoundingClientRect();
      const enLinea = e.tagName === 'A' && getComputedStyle(e).display === 'inline';
      return visible(e) && r.height && r.bottom + scrollY > 0 && r.right > 0 && r.height < 43.5 && !enLinea && !e.labels?.length;
    });
    if (bajos.length) avisos.push(`Controles de menos de 44px de alto: ${resumen(bajos.map(e => `${nombre(e)} ${Math.round(e.getBoundingClientRect().height)}px`))}`);
  }
  return { errores, avisos, fuentes, sinCargar: fuentes.filter(f => !cargadas.has(f)), alto: document.documentElement.scrollHeight };
}

/** Corre en cada tramo del scroll: apunta qué textos se alcanzaron a leer y cuánto se baja sin un botón a la vista. */
function textosVistos(final) {
  const vistos = window.__vistos ??= new Set();
  const textos = [...document.querySelectorAll('main :is(h1,h2,h3,p,li,dt,dd,a,button)')].filter(e => e.textContent.trim() && !e.closest('[aria-hidden=true],[inert],dialog,details:not([open])') && e.checkVisibility({ visibilityProperty: true }));
  for (const e of textos) {
    const r = e.getBoundingClientRect();
    if (vistos.has(e) || r.bottom < 0 || r.top > innerHeight) continue;
    let o = 1; for (let n = e; n; n = n.parentElement) o *= getComputedStyle(n).opacity;
    if (o > .6 && getComputedStyle(e).visibility === 'visible') vistos.add(e);
  }
  const accion = [...document.querySelectorAll('button,[type=submit],.boton,[class*=btn],a[href^="tel:"],a[href^="mailto:"],a[href*="wa.me/"]')].some(e => {
    const r = e.getBoundingClientRect();
    return r.width && r.bottom > 0 && r.top < innerHeight && e.checkVisibility({ opacityProperty: true });
  });
  const s = window.__sinAccion ??= { desde: scrollY, mayor: 0 };
  if (accion) s.desde = scrollY;
  s.mayor = Math.max(s.mayor, scrollY - s.desde);
  if (!final) return;
  const avisos = textos.filter(e => !vistos.has(e)).slice(0, 6).map(e => `Nunca se alcanza a leer al bajar: ${e.tagName.toLowerCase()} "${e.textContent.trim().slice(0, 30)}"`);
  if (s.mayor > innerHeight * 4) avisos.push(`Se bajan ${Math.round(s.mayor / innerHeight)} pantallas sin ningún botón a la vista: deja la acción a la mano`);
  const atoradas = document.getAnimations().filter(a => a.timeline?.source && a.timeline.source !== document.scrollingElement && getComputedStyle(a.timeline.source).overflowY === 'hidden').map(a => a.animationName);
  if (atoradas.length) avisos.push(`Animaciones que no avanzan al bajar (${[...new Set(atoradas)].join(', ')}): cambia overflow: hidden por overflow: clip en su contenedor`);
  return avisos;
}

/** Corre dentro de una página de referencia. Esconde los avisos de cookies solo en la captura; no acepta nada. */
function esconderAvisos() {
  for (const e of document.querySelectorAll('body *')) {
    const s = getComputedStyle(e);
    if (!['fixed', 'sticky', 'absolute'].includes(s.position) && !e.matches('dialog,[role=dialog]')) continue;
    if (e.querySelector('h1,main') || e.matches('header,nav')) continue;
    if (/cookie|consent|onetrust|privacy/i.test(`${e.id} ${e.className?.baseVal ?? e.className}`) || (/cookie|privacidad|your privacy/i.test(e.textContent) && e.querySelector('button') && e.textContent.length < 6000 && s.position !== 'absolute')) e.style.setProperty('display', 'none', 'important');
  }
  for (const e of [document.documentElement, document.body]) e.style.setProperty('overflow', 'auto', 'important');
}

/** Corre dentro de una página de referencia. */
function medirReferencia() {
  const visible = e => e.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  const letras = {}, tamanos = {}, pesos = {}, colores = {}, botones = {};
  const suma = (o, k, n) => { o[k] = (o[k] || 0) + n; };
  const orden = (o, n) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n).map(([k]) => k).join(' | ');
  const pasos = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let mayor;
  while (pasos.nextNode()) {
    const e = pasos.currentNode.parentElement, n = pasos.currentNode.textContent.trim().length;
    if (n < 2 || e.closest('script,style,noscript') || !visible(e) || !e.getBoundingClientRect().width) continue;
    const s = getComputedStyle(e), px = parseFloat(s.fontSize), familia = s.fontFamily.split(',')[0].replace(/["']/g, '');
    suma(letras, familia, n); suma(tamanos, Math.round(px), n); suma(pesos, s.fontWeight, n); suma(colores, s.color, n);
    if (!mayor || px > mayor.px) mayor = { px, texto: `"${e.textContent.trim().slice(0, 40)}" ${Math.round(px)}px, ${familia}, peso ${s.fontWeight}, interletraje ${((parseFloat(s.letterSpacing) || 0) / px).toFixed(3)}em, interlineado ${(parseFloat(s.lineHeight) / px || 0).toFixed(2)}` };
  }
  for (const e of document.querySelectorAll('a,button')) {
    const s = getComputedStyle(e), r = e.getBoundingClientRect();
    if (visible(e) && r.height > 30 && r.height < 70 && r.width > 60 && r.width < 320 && (s.backgroundColor !== 'rgba(0, 0, 0, 0)' || parseFloat(s.borderTopWidth))) suma(botones, `${Math.min(999, parseFloat(s.borderRadius) || 0)}px de esquina, ${Math.round(r.height)}px de alto`, 1);
  }
  return {
    'Texto más grande': mayor?.texto, Familias: orden(letras, 3), 'Tamaños (del más usado)': `${Object.keys(tamanos).length}: ${orden(tamanos, 7)}`,
    Pesos: orden(pesos, 4), 'Color de texto': orden(colores, 4), Fondo: getComputedStyle(document.body).backgroundColor, Botones: orden(botones, 3),
    'Elementos con sombra': [...document.querySelectorAll('body *')].filter(e => visible(e) && getComputedStyle(e).boxShadow !== 'none').length,
  };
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

/** Abre una pestaña del tamaño pedido y devuelve lo necesario para manejarla. */
async function abrirPestana({ enviar }, salida, width, height) {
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
  await p('Page.enable'); await p('Runtime.enable');
  await p('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 600 });
  return { targetId, sessionId, p, evalua, foto };
}

/** Junta imágenes en una sola hoja para compararlas de un vistazo. */
async function hoja(navegador, salida, archivo, fotos, columnas, ancho) {
  const temporal = join(salida, '.hoja.html');
  const { targetId, p, evalua, foto } = await abrirPestana(navegador, salida, ancho, 900);
  try {
    writeFileSync(temporal, `<meta charset="utf-8"><body style="margin:0;background:#777;display:grid;grid-template-columns:repeat(${columnas},1fr);gap:8px;align-items:start;font:16px sans-serif;color:#fff">${fotos.map((f, i) => `<div>${i + 1}<img ${/^http/.test(f) ? 'crossorigin="anonymous" ' : ''}src="${(/^http/.test(f) ? f : pathToFileURL(f).href).replace(/&/g, '&amp;').replace(/"/g, '%22')}" style="width:100%;display:block"></div>`).join('')}`);
    await p('Page.navigate', { url: pathToFileURL(temporal).href });
    await espera(500);
    const datos = await evalua(`(async () => {
      await Promise.race([Promise.allSettled([...document.images].map(i => i.decode())), new Promise(r => setTimeout(r, 20000))]);
      return [...document.images].map(i => {
        if (!i.naturalWidth) return null;
        try {
          const c = document.createElement('canvas'), n = c.width = c.height = 40, x = c.getContext('2d'); x.drawImage(i, 0, 0, n, n);
          const d = x.getImageData(0, 0, n, n).data, s = [0, 0, 0]; let k = 0;
          for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (a < 2 || b < 2 || a > n - 3 || b > n - 3) { for (let q = 0; q < 3; q++) s[q] += d[(a * n + b) * 4 + q]; k++; }
          return '#' + s.map(v => Math.round(v / k).toString(16).padStart(2, '0')).join('');
        } catch { return 'sin medir'; }
      });
    })()`);
    const alto = await evalua('document.documentElement.scrollHeight');
    await foto(archivo, { x: 0, y: 0, width: ancho, height: Math.min(alto, 8000), scale: 1 });
    return datos;
  } finally { rmSync(temporal, { force: true }); await navegador.enviar('Target.closeTarget', { targetId }); }
}

async function estudiar(navegador, urls, salida) {
  let medidas = 0;
  for (const url of urls) {
    const { targetId, p, evalua, foto } = await abrirPestana(navegador, salida, 1440, 900);
    try {
      const { errorText } = await p('Page.navigate', { url });
      if (errorText) throw new Error(errorText);
      await espera(7000);
      const estado = await evalua(`performance.getEntriesByType('navigation')[0]?.responseStatus`);
      if (estado >= 400) throw new Error(`el sitio contestó ${estado}`);
      await evalua(`(${esconderAvisos})()`);
      const nombre = new URL(url).hostname.replace(/^www\./, '').replace(/[^a-z0-9]+/gi, '-');
      for (let n = 1; n <= 5; n++) {
        await foto(`${nombre}-${n}.png`);
        await evalua(`scrollTo({ top: ${n * 900}, behavior: 'instant' })`);
        await espera(1200);
        await evalua(`(${esconderAvisos})()`);
      }
      const m = await evalua(`(${medirReferencia})()`);
      await hoja(navegador, salida, `hoja-${nombre}.png`, [1, 2, 3, 4, 5].map(n => join(salida, `${nombre}-${n}.png`)), 3, 1900);
      console.log(`\n${url}\n${Object.entries(m).map(([k, v]) => `  ${k}: ${v}`).join('\n')}`);
      medidas++;
    } catch (e) { console.log(`\n${url}\n  No se pudo estudiar: ${e.message}`); }
    await navegador.enviar('Target.closeTarget', { targetId });
  }
  console.log(`\nCapturas en ${salida}\nAbre hoja-<sitio>.png de cada una: si un sitio salió bloqueado o tapado, usa otro.`);
  if (!medidas) process.exitCode = 2;
}

async function principal() {
  const args = process.argv.slice(2);
  const i = args.indexOf('--salida');
  const salida = resolve(i >= 0 ? args.splice(i, 2)[1] : 'capturas');
  const tramos = args.includes('--tramos');
  const destinos = args.filter(a => !a.startsWith('--')), destino = destinos[0];
  if (!destino) throw new Error('Uso: node revisar.mjs <archivo.html | http://...> [--salida carpeta] [--tramos]');
  if (typeof WebSocket === 'undefined') throw new Error('Se necesita Node 22 o más nuevo');
  const ruta = buscarChrome();
  if (!ruta) throw new Error('No encontré Chrome, Edge ni Chromium. Indica la ruta en CHROME_PATH.');
  if (args.includes('--estudiar')) {
    if (!destinos.every(d => /^https?:/.test(d))) throw new Error('--estudiar necesita direcciones que empiecen con http');
    mkdirSync(salida, { recursive: true });
    const navegador = await abrirChrome(ruta);
    try { return await estudiar(navegador, destinos, salida); } finally { await navegador.cerrar(); }
  }
  if (args.includes('--fotos')) {
    if (!destinos.every(d => /^https:/.test(d))) throw new Error('--fotos necesita direcciones de imagen que empiecen con https');
    mkdirSync(salida, { recursive: true });
    const navegador = await abrirChrome(ruta);
    try {
      const colores = await hoja(navegador, salida, 'fotos.png', destinos, 4, 1900);
      console.log(destinos.map((d, n) => `${n + 1}. ${colores[n] ? `orilla ${colores[n]}` : 'NO CARGÓ'}  ${d}`).join('\n') + `\nHoja en ${join(salida, 'fotos.png')}`);
      if (colores.includes(null)) process.exitCode = 1;
    } finally { await navegador.cerrar(); }
    return;
  }
  const remota = /^https?:/.test(destino);
  const html = remota ? await (await fetch(destino)).text() : readFileSync(destino, 'utf8');
  const url = remota ? destino : pathToFileURL(resolve(destino)).href;

  const { errores, avisos } = revisarHtml(html);
  const agrega = (lista, titulo, nuevos) => nuevos.forEach(n => { const t = `${titulo}: ${n}`; if (!lista.includes(t)) lista.push(t); });
  mkdirSync(salida, { recursive: true });
  const navegador = await abrirChrome(ruta), { enviar, oyentes, cerrar } = navegador;
  try {
    for (const [vista, width, height] of [['celular', 390, 844], ['escritorio', 1440, 900], ['angosto', 360, 740]]) {
      const { targetId, sessionId, p, evalua, foto } = await abrirPestana(navegador, salida, width, height);
      const pantallas = [];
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
      await cargar();
      const alto = await evalua('document.documentElement.scrollHeight');
      if (vista !== 'angosto') await foto(`${vista}-inicio.png`);
      for (let y = 0, n = 1; y < alto; y += height, n++) {   // recorre la página para disparar lo ligado al scroll
        await evalua(`scrollTo({ top: ${y}, behavior: 'instant' })`);
        await espera(tramos ? 900 : 250);
        await evalua(`(${textosVistos})()`);
        if (tramos && vista !== 'angosto') { pantallas.push(join(salida, `${vista}-${String(n).padStart(2, '0')}.png`)); await foto(`${vista}-${String(n).padStart(2, '0')}.png`); }
      }
      await espera(700);
      agrega(avisos, vista, (await evalua(`(${textosVistos})(true)`)));
      const r = await evalua(`(${revisarEnPagina})(${width})`);
      agrega(errores, vista, r.errores); agrega(avisos, vista, r.avisos);
      agrega(errores, 'Tipografía', r.fuentes.filter(f => FUENTES.test(f)).map(f => `${f} está en la lista prohibida`));
      agrega(errores, 'Tipografía', r.sinCargar.filter(f => !FUENTES.test(f)).map(f => `${f} no cargó (¿nombre mal escrito o sin internet?)`));
      if (pantallas.length) await hoja(navegador, salida, `hoja-${vista}.png`, pantallas, vista === 'celular' ? 6 : 3, 1900);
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
