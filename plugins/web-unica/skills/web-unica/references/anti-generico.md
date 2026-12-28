# Lo que delata una página hecha con IA

## 1. El disfraz

La trampa más común al intentar "tener personalidad". Prohibido por defecto:

- **Dibujos SVG de comida, robots, personas u objetos** donde debería haber una foto. Es lo primero que delata.
- La página vestida de otra cosa: letrero, boleto, periódico, kit, pizarrón, expediente, terminal, videojuego.
- Letra de cartel, estarcido, pixel o manuscrita para "dar carácter".
- Color saturado cubriendo toda la pantalla **junto con** dibujos y letra gruesa.
- Contornos negros gruesos, sombras duras desplazadas, tarjetas chuecas, cortes diagonales.
- Texto enorme como único recurso.
- Un truco interactivo (deslizador, volteo, piezas que vuelan) que nadie pidió y no ayuda a decidir.
- Juegos de palabras en cada título.

## 2. La plantilla

| Prohibido | En su lugar |
|---|---|
| Inter, Roboto, Arial, Helvetica, Open Sans, Poppins, Montserrat o fuentes del sistema como tipografía principal | Otra neutra bien dibujada: ver `direcciones.md` |
| Degradados morados, violeta o índigo sobre blanco | Tonos sacados de la foto |
| Título centrado + 3 tarjetas con íconos + testimonios + pie | Secciones que salen de lo que hay que enseñar |
| Tarjetas con esquinas redondas y sombra para todo | Líneas de 1 px, aire y alineación |
| Emojis o íconos de relleno | Nada. El texto solo se ve mejor |
| "Lleva tu negocio al siguiente nivel", "Soluciones innovadoras", "Potencia tu…", "Bienvenido a…", "Descubre la magia de…", "Pasión por…" | Un hecho concreto |
| Lorem ipsum | Textos escritos para el negocio |

## 3. El falso premium

Lo que sale cuando se pide "tipo Apple" sin mirar a Apple:

- Fondo crema + serif elegante + acento terracota, los tres juntos. Una romana sobre blanco apenas teñido, con el color de la foto, sí se vale.
- Casi negro + un acento neón o ámbar + letra monoespaciada.
- Etiquetita en mayúsculas espaciadas arriba de cada título.
- Secciones numeradas 01, 02, 03 cuando el orden no importa.
- Una palabra del título en cursiva, en otro color o con degradado.
- Fila de tres cifras enormes con texto chiquito abajo.
- Vidrio esmerilado, manchas borrosas, destellos, cuadrícula tenue de fondo.
- Cinta de texto en movimiento; píldora con puntito de "disponible".
- Rejilla "bento" de cajas redondeadas sin nada que ver adentro.
- Fórmulas: "No es X, es Y", "Sin A. Sin B. Solo C.", tríos de adjetivos.
- Todo aparece con el mismo desvanecido hacia arriba.
- Foto de banco con gente sonriendo a una pantalla.

Lo de las tres listas solo se vale si la persona lo pide con esas palabras.

## Obligatorio

1. En la primera pantalla se ve el producto, el lugar, el trabajo o el contenido real.
2. Contraste WCAG AA, también sobre fotos.
3. HTML semántico: un `h1`, `main`, encabezados en orden, botones que son `button` y enlaces que son `a`.
4. Carga ligera: sin librerías si CSS o 40 líneas de JS alcanzan.
5. Diseñada primero para celular.

## Cuatro pruebas rápidas

- **Quitar:** borra un elemento de cada sección. Si nada se pierde, sobraba.
- **Media página:** tapa la portada. Si lo de abajo parece de otro sitio o son bloques de foto y texto alternados, falta diseño.
- **Cambio de giro:** pon el nombre de otro negocio. Si sigue funcionando, faltan foto y datos propios.
- **Misma carpeta:** pon tu captura junto a las 3 referencias. ¿Cuál es la que no pertenece, y por qué?
