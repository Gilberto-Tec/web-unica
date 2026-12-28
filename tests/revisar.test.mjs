import test from 'node:test';
import assert from 'node:assert/strict';
import { revisarHtml } from '../plugins/web-unica/skills/web-unica/scripts/revisar.mjs';

test('detecta lo genérico', () => {
  const { errores, avisos } = revisarHtml('<html><style>a{background:linear-gradient(#8b5cf6,#ffffff)}</style><p>Lleva tu negocio al siguiente nivel 🚀</p></html>');
  const todo = [...errores, ...avisos].join('\n');
  for (const esperado of ['siguiente nivel', '🚀', 'lang', 'viewport', 'title', 'morado']) assert.ok(todo.includes(esperado), esperado);
});

test('no marca una página sana', () => {
  const r = revisarHtml('<html lang="es"><head><title>Tacos</title><meta name="viewport" content="width=device-width"><meta name="description" content="x"><style>a{background:linear-gradient(#ffc21a,#b3140a)}</style></head><p>Trompo desde las 7 → pm ©</p></html>');
  assert.deepEqual(r, { errores: [], avisos: [] });
});

test('detecta animaciones que se traban o que no se pueden apagar', () => {
  const pagina = css => { const r = revisarHtml(`<html lang="es"><title>x</title><meta name="viewport" content="x"><style>${css}</style></html>`); return [...r.errores, ...r.avisos].join('\n'); };
  const mala = pagina('a{transition:all .2s}@keyframes crecer{from{opacity:0}to{width:100%}}');
  for (const esperado of ['crecer', 'transition: all', 'prefers-reduced-motion']) assert.ok(mala.includes(esperado), esperado);
  const buena = pagina('@keyframes ok{from{transform:none;background-size:0}to{clip-path:inset(0)}}@media (prefers-reduced-motion:reduce){*{animation:none}}');
  assert.ok(!/traban|apaga|all/.test(buena), buena);
});

test('pide que WhatsApp lleve el mensaje escrito', () => {
  const avisa = url => revisarHtml(`<html lang="es"><title>x</title><meta name="viewport" content="x"><a href="${url}">Pedir</a></html>`).avisos.some(a => a.includes('WhatsApp'));
  assert.ok(avisa('https://wa.me/5210000'));
  assert.ok(!avisa('https://wa.me/5210000?text=Hola'));
});

test('detecta enlaces del menú que no llevan a ninguna sección', () => {
  const errores = cuerpo => revisarHtml(`<html lang="es"><title>x</title><meta name="viewport" content="x">${cuerpo}</html>`).errores.join('\n');
  assert.match(errores('<nav><a href="#precios">Precios</a><a href="#taller">Taller</a></nav><section id="taller"></section>'), /#precios/);
  assert.equal(errores('<a href="#">Arriba</a><a href="#top">Arriba</a><a href="#men%C3%BA">Menú</a><section id=menú></section>'), '');
});
