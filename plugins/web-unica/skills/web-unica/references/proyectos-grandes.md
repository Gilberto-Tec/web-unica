# Proyectos más grandes

Úsalo solo si piden varias páginas, blog, CMS, cuentas o una app.

- **Astro**: sitios de contenido, blog, portafolio con muchos proyectos, negocio con varias páginas. Es la opción por defecto.
- **Next.js**: cuando hay sesión de usuario, datos por persona o lógica de servidor.

Crea el proyecto con el instalador oficial y revisa la documentación de la versión que quede instalada; no escribas la configuración de memoria.

## Tailwind con sistema propio

Los pasos 1 a 3 de la skill no cambian. El mini sistema se vuelve el tema y **se borran los valores de fábrica**, para que nadie pueda caer en `bg-indigo-500` o `rounded-xl shadow-lg`. En Tailwind 4:

```css
@import "tailwindcss";

@theme {
  --color-*: initial;
  --font-*: initial;
  --radius-*: initial;
  --shadow-*: initial;

  --color-lamina: #ffc21a;
  --color-bermellon: #b3140a;
  --color-tinta: #22100a;
  --font-titulo: "Shrikhand", serif;
  --font-texto: "Barlow Condensed", sans-serif;
  --shadow-rotulo: 6px 6px 0 var(--color-tinta);
}
```

En un proyecto que ya use Tailwind 3, define `theme` completo en la configuración en lugar de `theme.extend`.

## Reglas

- Carga las fuentes con el mecanismo del framework (`next/font` o Fontsource) y expón la variable al tema.
- Componentes por contenido (`Menu`, `HojaDeKit`), no por forma (`Card`, `Section`).
- El recurso distintivo es un componente propio que aparece en todas las páginas con variaciones.
- Si usas una librería de componentes, cámbiale letra, forma, color y sombra; tal cual es de lo más genérico que hay.
- En Astro, JS solo en las islas que lo necesiten. En Next.js, `"use client"` solo donde haya interacción.
- Corre el revisor contra el servidor local: `node "${CLAUDE_SKILL_DIR}/scripts/revisar.mjs" http://localhost:4321`, una vez por cada tipo de página. La ruta completa del script está en el paso 5 de SKILL.md.
