# Que la página venda

Una página bonita que no contesta "¿cuánto cuesta, cuándo llega y qué pasa si no me gusta?" pierde la venta. Vender aquí no es presionar: es quitar dudas en el momento en que aparecen.

## Lo que se sabe

| Hallazgo | Qué haces con eso |
|---|---|
| El costo extra (envío, impuestos) es la razón más común para dejar un carrito: 40% de quienes lo dejaron en el pago [1]. En México el envío caro también es la número uno [2] | El precio completo, con envío, desde la primera vez que aparece |
| 64% busca el costo de envío en la página del producto y 43% de los sitios no lo pone ahí [3] | Envío y tiempo de entrega junto al botón, no en preguntas frecuentes |
| 18% se fue porque le pedían crear una cuenta y 17% porque el proceso era largo [1] | Pedir sin cuenta. Solo los campos indispensables |
| 19% no confió en dar su tarjeta [1] | Quién eres, dónde estás y cómo se paga, a la vista |
| 42% intentó calcular el tamaño con la foto y no pudo [3] | Una foto con escala: en la mano, puesta, junto a algo conocido |
| 13% se fue por la política de devolución [1] y 42% de los sitios no la pone en el producto [3] | Una línea en palabras normales, cerca del botón |
| Con 5 reseñas la probabilidad de compra sube 270% frente a ninguna. El punto más alto está entre 4.0 y 4.7 estrellas, no en 5 [4] | Si hay reseñas reales, muéstralas con nombre, incluida alguna con un "pero" |
| La gente confía más en reseñas de otro sitio que en testimonios propios [5] | Enlaza a Google Maps o Mercado Libre |
| 57% del tiempo de lectura ocurre en la primera pantalla y 74% en las dos primeras [6] | Qué es, precio y botón arriba. La prueba más fuerte, en la segunda |
| 0.1 s más rápido en celular se asoció con 8.4% más conversiones en tiendas [7] | Fotos al tamaño correcto y nada de librerías |

Son estudios de sitios grandes, casi todos de Estados Unidos y Europa. Orientan; no prometen el mismo resultado. **Nunca le digas a la persona que su página venderá un porcentaje más.**

## Las seis preguntas

Quien compra se pregunta esto, en este orden. Escribe la respuesta de cada una **antes de diseñar** y ponla donde surge la duda:

1. **¿Qué es y es para mí?** Título y foto.
2. **¿Cuánto cuesta en total?** Junto al título o al botón.
3. **¿Es como creo?** Tamaño, material, qué incluye, qué **no** hace.
4. **¿Puedo confiar?** Pruebas reales: trabajo hecho, reseñas externas, quién atiende, dirección.
5. **¿Y si sale mal?** Devolución, garantía, qué se cobra y qué no.
6. **¿Qué pasa cuando toco el botón?** Dilo: "Te contestamos el mismo día", "No se cobra nada todavía".

Si la persona no te dio una respuesta, pregúntala o márcala `CAMBIAR`. No la inventes como si fuera cierta.

## Según lo que vende

| Negocio | Botón | Lo que cierra la venta |
|---|---|---|
| Un producto | Comprar por $680 | Precio con envío, escala, ficha y devolución. En celular, compra siempre a la mano |
| Catálogo | Agregar | Precio sin abrir la ficha, carrito que suma solo, pedido por WhatsApp ya escrito |
| Comida | Armar mi pedido | Precios visibles, qué queda a esa hora, total antes de escribir |
| Hospedaje o renta | Apartar mis fechas | Total por noches y personas, anticipo, qué incluye, cancelación y a qué distancia queda |
| Servicio | Mandar fotos, Agendar | Lista de precios o "desde", tiempos, qué pasa después de escribir |
| Software | Revisar un mes gratis | El producto funcionando, precio, qué datos pide y cuáles no |
| Curso o comunidad | Apartar mi lugar | Próxima fecha, quién enseña, una muestra real, precio y primera vez |
| Portafolio | Escribirme | Trabajo con datos, tu parte exacta, qué buscas y desde cuándo |

## Mecanismos

**El mensaje ya va escrito.** Todo enlace de WhatsApp lleva `?text=` con lo que la persona estaba viendo. Que nadie tenga que explicar qué quiere.

```js
enlace.href = 'https://wa.me/52...?text=' + encodeURIComponent(`Hola, quiero pedir:\n${lineas}\nTotal: $${total}`);
```

**La acción acompaña en celular.** Una barra que aparece al pasar la portada y se va al llegar al cierre. Sin JS: envuelve lo que hay entre las dos.

```html
<div class="cuerpo"> ...secciones... <div class="fija"><span>$680 con envío</span><a class="boton" href="...">Comprar</a></div></div>
```
```css
.fija { position: sticky; bottom: 0; padding-bottom: env(safe-area-inset-bottom); }
@media (min-width: 800px) { .fija { display: none; } }
```

**Escoger es divertido y útil.** Un control que responde la duda principal: a qué hora llego, cuántos días al mes, qué talla. Cambia precio, foto o disponibilidad al instante.

**Decir lo que no.** "No tiene aplicación ni micrófono", "Lo que falló". Una limitación honesta hace creíble todo lo demás.

**Una acción por página.** Si hay dos botones, uno es claramente secundario.

## Prohibido

- Reseñas, clientes, premios o cifras inventadas. Si no hay, vende con producto, proceso y garantía.
- Cuentas regresivas, "quedan 2" o "18 personas viendo" que no sean ciertos.
- Precio tachado que nunca se cobró.
- Cargos que aparecen al final o casillas ya marcadas.
- Ventanas que tapan la página al entrar, sobre todo para pedir el correo.
- Esconder el precio con "Pide informes" cuando se puede dar un "desde".

Además de feo, varias de estas prácticas pueden ser ilegales.

## Fuentes

Consultadas en diciembre de 2026.

1. Baymard, [razones de abandono en el pago](https://baymard.com/lists/cart-abandonment-rate). Excluye a quien solo estaba viendo. Otra página de Baymard trae cifras algo distintas (48% en costos extra).
2. AMVO, Estudio de Venta Online 2026, según [Marketing4eCommerce](https://marketing4ecommerce.mx/estudio-de-venta-online-2026-amvo-mexico/).
3. Baymard, [estadísticas de páginas de producto](https://baymard.com/learn/ux-statistics).
4. Spiegel Research Center, [cómo influyen las reseñas](https://spiegel.medill.northwestern.edu/How-Online-Reviews-Influence-Sales).
5. Nielsen Norman Group, [diseño que da confianza](https://www.nngroup.com/articles/trustworthy-design/).
6. Nielsen Norman Group, [atención y scroll](https://www.nngroup.com/articles/scrolling-and-attention/), 2018.
7. Deloitte para Google, [Milliseconds Make Millions](https://web.dev/case-studies/milliseconds-make-millions), 2019. Es una asociación, no prueba de causa.
