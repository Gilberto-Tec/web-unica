# Proyectos más grandes

Úsalo solo si piden varias páginas, blog, CMS, cuentas o una app.

- **Astro**: sitios de contenido, blog, portafolio con muchos proyectos, negocio con varias páginas. Es la opción por defecto.
- **Next.js**: cuando hay sesión de usuario, datos por persona o lógica de servidor.

Crea el proyecto con el instalador oficial y revisa la documentación de la versión que quede instalada; no escribas la configuración de memoria.

## Tailwind con sistema propio

Los pasos 1 a 5 de la skill no cambian. El mini sistema se vuelve el tema y **se borran los valores de fábrica**, para que nadie pueda caer en `bg-indigo-500` o `rounded-xl shadow-lg`. En Tailwind 4:

```css
@import "tailwindcss";

@theme {
  --color-*: initial;
  --font-*: initial;
  --radius-*: initial;
  --shadow-*: initial;

  --color-fondo: #14110f;
  --color-tinta: #f3ede6;
  --color-gris: #a79c92;
  --color-acento: #e8632b;
  --font-letra: "Archivo", sans-serif;
}
```

En un proyecto que ya use Tailwind 3, define `theme` completo en la configuración en lugar de `theme.extend`.

## Reglas

- Carga las fuentes con el mecanismo del framework (`next/font` o Fontsource) y expón la variable al tema.
- Componentes por contenido (`Menu`, `FichaTecnica`), no por forma (`Card`, `Section`).
- La firma es un componente propio; aparece donde hace su trabajo, no en todas las páginas por obligación.
- Sirve las fotos con el componente de imagen del framework (`next/image`, `astro:assets`) y guárdalas en el proyecto.
- Si usas una librería de componentes, cámbiale letra, forma, color y sombra; tal cual es de lo más genérico que hay.
- En Astro, JS solo en las islas que lo necesiten. En Next.js, `"use client"` solo donde haya interacción.
- Corre el revisor contra el servidor local: `node "${CLAUDE_SKILL_DIR}/scripts/revisar.mjs" http://localhost:4321`, una vez por cada tipo de página. La ruta completa del script está en el paso 7 de SKILL.md.
