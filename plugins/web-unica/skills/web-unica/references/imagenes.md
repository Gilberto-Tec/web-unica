# Imágenes

Ninguna decisión pesa tanto. Con una buena foto casi no hay que diseñar; con una mala, no hay diseño que alcance.

## De dónde sale, en este orden

1. **Fotos de la persona.** Pídelas una vez: "¿Tienes 3 a 6 fotos? De celular sirve, con luz de ventana y sin flash". Si hay una carpeta en el proyecto, revísala primero.
2. **Licencia libre**: Unsplash o Pexels. Abre la página de búsqueda en el navegador, mira los resultados y elige. **Nunca inventes una URL de imagen**: usa solo direcciones que hayas visto cargar. Se pueden enlazar directo desde `images.unsplash.com` mientras la persona consigue las suyas.
3. **Generadas**, si hay herramienta conectada. Avisa que puede costar y pide permiso. No las presentes como fotos reales del negocio, su comida o su gente.
4. **El producto como imagen**: una interfaz hecha en HTML, un menú, una conversación, una ficha técnica, una tabla. Con contenido creíble y a buen tamaño.

**Una foto de banco tampoco es el negocio.** Cuando la foto es lo que se compra (la cabaña, el departamento, el trabajo terminado), dilo en la entrega: hay que cambiarla antes de publicar, porque alguien puede pagar creyendo que es esa.

Fotos de Google, Pinterest o de otras marcas, no.

Para elegir, reúne de 8 a 16 direcciones de los resultados (en la página de Unsplash, las imágenes que empiezan con `images.unsplash.com/photo-`; ignora las de Unsplash+), anota de una vez el autor que sale junto a cada una, que va en los créditos, y míralas juntas. La hoja también te da el color de la orilla de cada una, que sirve para el fondo:

```bash
node "${CLAUDE_SKILL_DIR}/scripts/revisar.mjs" --fotos "https://images.unsplash.com/photo-ID1?w=640" "https://images.unsplash.com/photo-ID2?w=640" --salida fotos
```

## Elegir una serie, no fotos sueltas

- Todas con **la misma luz y temperatura**. Lo más seguro es una serie del mismo autor. Si no hay, usa **una sola foto excelente con varios encuadres** (`&rect=`): suele quedar mejor que juntar autores.
- Busca una acción o un detalle (manos, corte, textura), no la pose. Gente sonriendo a una laptop es la foto genérica por excelencia.
- Que haya una zona tranquila donde pueda vivir el texto.
- Descarta las que muestren letreros o marcas de otros a la vista. Un logo chico que no se alcanza a leer no estorba.
- Tres fotos excelentes valen más que nueve regulares. Repite una con otro encuadre antes de meter una floja.

## Tratarlas

- **El fondo de la página sale de la foto.** Toma el color de su orilla y úsalo de fondo: la foto deja de verse pegada.
- Si aun así se nota la orilla: `mix-blend-mode: lighten` funde un fondo negro con una página oscura; `multiply` con un poco de `brightness()` funde uno blanco con una página clara.
- El texto nunca pisa al producto. Corre la foto hacia un lado o estrecha la columna de texto hasta que quede libre.
- Un acercamiento se saca de la misma foto con `&rect=x,y,ancho,alto` en pixeles del original. Pide `?fm=json` para saber cuánto mide (solo te interesan `PixelWidth`, `PixelHeight` y `Orientation`: si es de 5 a 8, ancho y alto van al revés) y revisa el recorte en la captura.
- **Encuadra con intención**: `object-fit: cover` y `object-position` distintos en celular y escritorio, o `<picture>` con dos recortes.
- ¿Foto apagada? Súbele con `filter: brightness()` y `contrast()` antes de descartarla.
- Texto sobre foto solo en zona tranquila. Si hace falta, un degradado del color de la foto hacia transparente en esa orilla; nunca un velo gris parejo.
- Sin esquinas redondas ni sombra, salvo que el sistema entero las tenga.
- Si las fotos no combinan, unifícalas con un mismo ajuste de `filter` (saturación, contraste) o pásalas todas a blanco y negro.

## Ligeras

```html
<img src="https://images.unsplash.com/photo-ID?auto=format&fit=crop&w=1600&q=75"
     srcset="https://images.unsplash.com/photo-ID?auto=format&fit=crop&w=800&q=70 800w,
             https://images.unsplash.com/photo-ID?auto=format&fit=crop&w=1600&q=75 1600w,
             https://images.unsplash.com/photo-ID?auto=format&fit=crop&w=2400&q=75 2400w"
     sizes="100vw" width="1600" height="1067" alt="Taquero cortando carne del trompo con un cuchillo largo"
     fetchpriority="high">
```

La primera con `fetchpriority="high"`; las demás con `loading="lazy"`. Siempre con `width`, `height` y un `alt` que describa lo que se ve. Marca las de muestra con `<!-- CAMBIAR: foto propia -->` y da crédito al autor en el pie. Para publicar en serio, conviene guardar las imágenes junto a la página.

## Cuándo sí dibujar en SVG

Diagramas que explican, planos, mapas, gráficas, íconos de interfaz con un solo grosor de línea. Para ilustrar comida, personas, animales u objetos, no.
