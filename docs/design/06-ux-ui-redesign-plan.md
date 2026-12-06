# Plan integral de rediseño UX/UI y sistema de diseño de `moray`

**Alcance:** Rediseño completo de interfaz, jerarquía visual, tokens cromáticos, tipografía, presupuesto vertical *above the fold* y flujos interactivos de `moray` sin añadir dependencias npm ni romper ninguna capacidad del contrato funcional.  
**Ejecución prevista:** UX Wave 3 (por el Ejecutor sobre `src/` y `index.html`) y verificación visual en Wave 4 (`1440×900` escritorio y `390×844` móvil, claro/oscuro).

---

## 1. Diagnóstico visual (basado en las 10 capturas)

Tras inspeccionar las 10 capturas en vivo (`01`–`10`) y el código en `src/`, los 8 defectos UX/UI críticos que originan el aspecto técnico, frío y saturado de `moray` son:

| # | Problema observado | Evidencia en capturas | Causa raíz en el código (`src/`) |
|---|---|---|---|
| **1** | **Exceso de cromo *above the fold* y fallo grave en móvil (`390×844`)** | En `01-desktop-conv-dialogue.png` solo cabe 1 turno de diálogo (con grabador abierto); en `10-mobile-conv-dialogue.png` los **844 px completos** se consumen en cabecera, utilidades, pestañas, título, unidades, acordeón, caja de unidad y 2 de 4 subtabs: **no se ve ni una palabra en ruso**. | Apilamiento de `.topbar` (envuelta en 3 filas en móvil) + `nav.nav-tabs` + `.card` externa + título/subtítulo + toggle `Pronunciación fácil` + 5 botones de unidad envueltos en 3 líneas + `<details>` de guía + `.card-subtle` de unidad + `tablist` envuelto en 2 filas (`App.tsx` + `ConversationalView.tsx`). |
| **2** | **Defecto crítico de contraste WCAG en elementos seleccionados** | En `05-desktop-conv-combinator.png`, dentro de los botones activos `Я хочу́ … (Ya ja-chú …)` y `ко́фе (kó-fe)`, la fonética gris claro sobre fondo azul cielo es prácticamente ilegible (`< 1.3:1`). | `.btn-active` / `.btn-primary` fijan `color: var(--accent-ink)` (`#091822`), pero sus hijos `<span className="muted">` (`app.css:L713`) sobrescriben el color a `var(--muted)` (`#a6b0bf`) sobre `--accent` (`#74bde0`). Afecta también a los botones `FSRS` recomendados en `SrsQueueView.tsx:L203`. |
| **3** | **Matrioshka de cajas y bordes monótonos** | En `01`, `02`, `06` y `07` hay hasta **4–5 niveles de rectángulos redondeados con borde `1px`** (`app-shell` → `.card` → `.card-subtle` → `.card` / `.pron-recorder`), creando ruido espacial sin respiración. | Toda vista raíz envuelve su contenido en `<section className="card">`, cada bloque interno usa `.card-subtle`, y cada subtarjeta vuelve a usar `.card` o `.pron-recorder`. |
| **4** | **«Fatiga del azul cielo» e indiferenciación semántica** | En `01`, `03`, `05` y `08`, pestañas activas, unidades seleccionadas, toggles (`Pronunciación fácil`), piezas colocadas y CTAs (`Tutor MiniMax`, `Grabar mi voz`, `Escuchar diálogo`, `Pregunta`) comparten exactamente el mismo fondo sólido `#74bde0`. | `app.css:L309-315` agrupa `.btn-primary, .btn-tab[aria-current='page'], .btn-active` bajo una sola regla sólida con `--accent` / `--accent-ink`. |
| **5** | **Bug de ancho en `<select>` de velocidad y falta de ritmo dialógico** | En `01` y `08`, el selector `1.0x` se estira al 100 % del ancho debajo de `Detener`; en `01` `А́нна` y `Макси́м` parecen tarjetas idénticas apiladas y `pronEs` usa cajas `<code>` duras. | `.select` (`app.css:L556`, `inline-size: 100%`) está declarado **después** de `.select-inline` (`L207`, `inline-size: auto`), anulándolo por orden de cascada. Los turnos no tienen ritmo visual izquierda/derecha ni monograma por hablante. |
| **6** | **Colapso de `.grid-2` a 4 columnas estrechas y tarjetas desalineadas** | En `02-desktop-conv-chunks.png` (6 bloques → 4 + 2) y `07-desktop-grammar-phase0.png` (5 letras → 4 + 1 huérfana con 75 % vacío), las tarjetas se estrechan, tienen alturas dispares y `Preguntar al Tutor` flota a media altura. | `.grid-2` (`app.css:L395`) usa `repeat(auto-fit, minmax(min(17rem, 100%), 1fr))` dentro de `76rem`, permitiendo 4 columnas en `1440px` en lugar de 2 columnas explícitas. |
| **7** | **`Constructor` cortado y `Escucha → Responde` con *spoiler*** | En `03-desktop-conv-builder.png`, `Comprobar oración` y `Limpiar` quedan cortados debajo de `900 px` por fichas de distractor de 3 líneas; en `04-desktop-conv-listen.png`, la `Respuesta modelo` está visible desde el primer segundo y duplica controles de audio (`Pregunta` vs objetivo en `.pron-recorder`). | El banco mezcla fichas breves con distractores multi-línea de alta altura vertical debajo de 520 px de cromo; `Escucha → Responde` renderiza `<article>` abierto de `Respuesta modelo` sin `<details>` (`ConversationalView.tsx:L878-925`). |
| **8** | **Fricciones de coherencia en `Gramática`, `TutorDrawer` y `Ajustes`** | En `06`, el bloque diagnóstico `F5-TTS-Russian` ocupa la mitad inferior con dato obsoleto (*«91 clips»*); en `07`, 4 niveles de tabs/filtros y chips de audio planos; en `08`, doble botón `Ocultar` y barra comprimida; en `09`, `<input type="file">` en inglés (*«Choose File / No file chosen»*). | Texto estático sin actualizar en `TodayDashboard.tsx:L158`; ausencia de `@container` queries al abrir `TutorDrawer`; redundancia de botón cierre; uso de input file nativo sin patrón accesible oculto en español (`ReferenceDialog.tsx:L256`). |

---

## 2. Sistema de diseño y tokens CSS

### 2.1 Estética objetivo: «Estudio editorial cálido de ruso»
Pasar de un panel técnico azul-gris a un estudio editorial sereno, cálido y táctil:
- **Modo claro (papel editorial marfil):** fondo marfil cálido (`#F7F4ED`), tarjetas vitela (`#FFFDF9`), tinta carbón cálida (`#1E2022`), acento principal **azul petróleo báltico** (`#1B5E72`) y acento secundario **terracota suave** para diferenciar a la hablante femenina (`А́нна`) y detalles cálidos.
- **Modo oscuro (pizarra cálida / obsidiana orgánica):** fondo piedra oscura cálida (`#141413`), superficies piedra (`#1D1C1A` y `#272522`), tinta alabastro (`#F0EDE6`) y acento **aguamarina báltico sereno** (`#6AB8CC`), eliminando el azul clínico genérico (`#74bde0` / `#11151b`).
- **Separación estricta de superficies:** eliminar las cajas exteriores innecesarias; el contenido vive directamente sobre `--bg`, reservando `--surface` (con sombra sutil en claro y borde fino `--border` en oscuro) únicamente para tarjetas de interacción y áreas de trabajo.

### 2.2 Paleta de tokens (`@layer theme`)

```css
:root {
  color-scheme: light dark;

  /* Superficies y texto — Claro (Editorial marfil) */
  --bg-light: #F7F4ED;
  --surface-light: #FFFDF9;
  --subtle-light: #EFECE3;
  --ink-light: #1E2022;
  --muted-light: #545960;
  --border-light: #DDD7CA;
  --control-border-light: #706A5E;

  /* Superficies y texto — Oscuro (Pizarra cálida) */
  --bg-dark: #141413;
  --surface-dark: #1D1C1A;
  --subtle-dark: #272522;
  --ink-dark: #F0EDE6;
  --muted-dark: #ACA69C;
  --border-dark: #35322D;
  --control-border-dark: #7E786E;

  /* Acento CTA sólido (1 acción protagonista por bloque) */
  --accent-light: #1B5E72;
  --accent-dark: #6AB8CC;
  --accent-ink-light: #FFFFFF;
  --accent-ink-dark: #0C1B20;

  /* Acento suave para ESTADOS SELECCIONADOS (nunca relleno sólido saturado) */
  --accent-soft-light: #E2EFF3;
  --accent-soft-dark: #1D3138;
  --accent-soft-ink-light: #113B49;
  --accent-soft-ink-dark: #EBF5F7;
  --accent-soft-muted-light: #375B68;
  --accent-soft-muted-dark: #A9C5CE;

  /* Identidad de 2 voces en diálogo */
  --speaker-f-light: #94352A;
  --speaker-f-dark: #F2A394;
  --speaker-f-bg-light: #FAECE8;
  --speaker-f-bg-dark: #33211E;

  --speaker-m-light: #1B5E72;
  --speaker-m-dark: #83CCE0;
  --speaker-m-bg-light: #E4EFF3;
  --speaker-m-bg-dark: #1C2B33;

  /* Semánticos */
  --ok-light: #1B6B42;
  --ok-dark: #6FD49C;
  --ok-bg-light: #E7F4EC;
  --ok-bg-dark: #182B21;

  --warn-light: #8A4E00;
  --warn-dark: #EBB55B;
  --warn-bg-light: #FDF2DF;
  --warn-bg-dark: #2E2414;

  --danger-light: #A3262A;
  --danger-dark: #F28B82;
  --danger-bg-light: #FBEAEA;
  --danger-bg-dark: #331D1C;
}
```

> **Regla de implementación CSS:** Mantener el bloque de respaldo `@media (prefers-color-scheme: dark)` + `@supports (color: light-dark(white, black))` exactamente como exige `dark-mode`, mapeando cada par `--<token>: light-dark(var(--<token>-light), var(--<token>-dark))`, además de `<meta name="color-scheme" content="light dark" />` en `index.html`.  
> **Forced Colors (`@media (forced-colors: active)`):** Mantener los bordes con palabras clave del sistema (`ButtonBorder`, `Highlight`, `CanvasText`), asegurando que pestañas activas, botones seleccionados y hablante activo usen `border`/`outline` (nunca depender de `box-shadow` o fondos tintados).

### 2.3 Tabla verificada de ratios de contraste (WCAG 2.1)

Todos los pares calculados matemáticamente cumplen ≥ **4.5:1** en texto normal y ≥ **3.0:1** en bordes/componentes UI:

| Par semántico | Modo claro (`fg / bg`) | Ratio claro | Modo oscuro (`fg / bg`) | Ratio oscuro | Cumplimiento |
|---|---|---|---|---|---|
| Texto primario sobre fondo | `#1E2022` / `#F7F4ED` | **14.88:1** | `#F0EDE6` / `#141413` | **15.77:1** | AAA |
| Texto primario sobre superficie | `#1E2022` / `#FFFDF9` | **16.09:1** | `#F0EDE6` / `#1D1C1A` | **14.56:1** | AAA |
| `.muted` sobre superficie | `#545960` / `#FFFDF9` | **6.95:1** | `#ACA69C` / `#1D1C1A` | **7.05:1** | AA / AAA |
| `.muted` sobre `.card-subtle` | `#545960` / `#EFECE3` | **5.98:1** | `#ACA69C` / `#272522` | **6.32:1** | AA |
| Borde de control sobre superficie | `#706A5E` / `#FFFDF9` | **5.28:1** | `#7E786E` / `#1D1C1A` | **3.89:1** | WCAG 1.4.11 (≥ 3:1) |
| CTA sólido (`--accent-ink` / `--accent`) | `#FFFFFF` / `#1B5E72` | **7.26:1** | `#0C1B20` / `#6AB8CC` | **7.83:1** | AAA |
| Indicador de pestaña (`--accent` / `--surface`) | `#1B5E72` / `#FFFDF9` | **7.15:1** | `#6AB8CC` / `#1D1C1A` | **7.57:1** | AAA |
| Texto primario en **elemento seleccionado** | `#113B49` / `#E2EFF3` | **10.24:1** | `#EBF5F7` / `#1D3138` | **12.23:1** | AAA |
| **`.muted` en elemento seleccionado** (fix Combinador) | `#375B68` / `#E2EFF3` | **6.25:1** | `#A9C5CE` / `#1D3138` | **7.47:1** | **AA / AAA** (antes ~1.2:1) |
| Badge hablante `А́нна` (`--speaker-f`) | `#94352A` / `#FAECE8` | **6.51:1** | `#F2A394` / `#33211E` | **7.58:1** | AA / AAA |
| Badge hablante `Макси́м` (`--speaker-m`) | `#1B5E72` / `#E4EFF3` | **6.21:1** | `#83CCE0` / `#1C2B33` | **8.09:1** | AA / AAA |
| Semánticos (`--ok`, `--warn`, `--danger` / `--surface`) | `6.40` / `6.52` / `7.21:1` | ≥ 6.4:1 | `9.38` / `9.16` / `7.13:1` | ≥ 7.1:1 | AA / AAA |

> **Regla blindada para `.muted` dentro de botones activos o primarios:**
> ```css
> .btn-primary .muted {
>   color: inherit;
>   opacity: 0.9;
> }
> .btn-selected .muted,
> .btn-active .muted {
>   color: var(--accent-soft-muted);
> }
> ```
> De este modo, tanto `Combinador libre` como `Cola FSRS` (`(p.nextDueLabelEs)`) y cualquier botón con texto secundario mantienen contraste verificado > 6.2:1.

### 2.4 Semántica visual estricta: Pestaña vs. Selección vs. CTA

Se prohíbe reutilizar `.btn-primary` o relleno sólido `--accent` para navegación o estados activos. Cada categoría tiene un patrón visual inconfundible (con forma + color, cumpliendo WCAG 1.4.1):

| Rol interactivo | Clase / selector CSS | Apariencia en reposo | Apariencia activa / seleccionada | Regla de uso |
|---|---|---|---|---|
| **1. Navegación / Pestañas** (`Secciones`, `Submódulos`, `Modos`) | `.nav-pill` (`aria-current="page"`) y `[role="tab"]` (`aria-selected="true"`) | Fondo transparente, texto `--muted`, sin borde pesado | Texto `--ink` (`font-weight: 600`), fondo sutil `--subtle` o `--accent-soft` suave + **barra inferior `2.5px solid var(--accent)` en `::after`** (sin cambiar dimensiones del botón al activarse). | Indica «dónde estoy». Nunca usa fondo sólido `--accent`. |
| **2. Elemento seleccionado / Toggle** (`Unidad`, `Combinador`, `Velocidad`, `Fonética`, `Fichas colocadas`, `Modo Tutor`) | `.btn-choice.is-selected` o `.btn-active` (`aria-pressed="true"`) | Fondo `--surface`, borde `1px solid var(--control-border)` | **Lavado suave `var(--accent-soft)`**, texto `var(--accent-soft-ink)`, **borde `1.5px solid var(--accent)`** (diferencia clara sin saturar la vista). | Permite leer múltiples líneas (ruso + fonética + español) con contraste cómodo y distingue selección de botón de envío. |
| **3. CTA Principal** (`Escuchar diálogo`, `Grabar mi voz`, `Evaluar`, `Comprobar oración`, `Enviar al Tutor`, `Exportar`) | `.btn-primary` | Fondo sólido **`var(--accent)`**, texto **`var(--accent-ink)`**, borde `1px solid var(--accent)` | `filter: brightness(1.06)` en `:hover` | **Máximo 1 CTA protagonista por bloque visible** (en el header, `Tutor` pasa a botón secundario limpio `.btn-utility` con icono/borde para no competir con la lección). |

### 2.5 Tipografía, elevación y espaciado

- **Tipografía:**
  - Interfaz ES: `system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif`; `h1, h2, h3` con `text-wrap: balance`; párrafos `p, li` con `text-wrap: pretty`.
  - Cirílico (`[lang='ru']`): `'Segoe UI', 'Noto Sans', Roboto, system-ui, sans-serif`, `letter-spacing: 0.01em`. En frases principales (`.ru-display`): `clamp(1.22rem, 1.7vw, 1.42rem)`, `line-height: 1.5`, `font-weight: 550`, protagonismo visual absoluto.
  - **Lectura fácil (`pronEs`) → clase `.pron-guide`:** sustituir los `<code>` monoespaciados duros por texto ligero proporcional: `font-size: 0.9rem; color: var(--muted); letter-spacing: 0.015em; font-style: italic;` (sin caja ni fuente de terminal).
- **Elevación y radios:**
  - Radio base: `0.75rem` (tarjetas de contenido), `0.55rem` (botones/controles), `999px` (píldoras y avatares).
  - En modo claro, las tarjetas `.surface-card` usan `border: 1px solid var(--border)` + sombra editorial sutil (`box-shadow: 0 1px 3px rgb(30 32 34 / 0.05)`). En modo oscuro, `box-shadow: none` y contraste limpio entre `--bg` (`#141413`), `--surface` (`#1D1C1A`) y `--subtle` (`#272522`).

---

## 3. Arquitectura de información y presupuesto vertical (`1440×900` y `390×844`)

### 3.1 Principio rector: Dieta de cromo y eliminación de cajas externas
1. **Header único unificado (`<header className="app-header">`):** fusiona marca (`moray`), selector de sección principal (`Ruso conversacional` | `Gramática`) y utilidades (`Casos`, `Ajustes`, `Tutor`) en una sola estructura superior compacta (`<= 12%` del viewport). Se elimina el subtítulo largo `"Escuela personal de ruso · SLA + F5-TTS + FSRS"` de la barra superior (pasa al `<title>` y pie discreto de Ajustes).
2. **Sin contenedor `.card` envolviendo `<main>`:** las vistas (`ConversationalView`, `TodayDashboard`, `Phase0Lab`, `ReaderView`, `SrsQueueView`, `PiTrainerView`, `MetricsView`) renderizan directamente sobre `--bg` (`<div className="view-stack">`), eliminando el doble borde y ahorrando `36–48 px` verticales más `32 px` horizontales en móvil.
3. **Rieles horizontales en móvil (`< 48rem`):** tanto la lista de 5 unidades (`1. Presentarse` … `Combinador libre`) como los 4 modos (`Diálogo`, `Bloques`, `Constructor`, `Escucha → Responde`) y los 6 submódulos de `Gramática` se mantienen en **una única fila horizontal con scroll táctil suave** (`display: flex; flex-wrap: nowrap; overflow-x: auto; scroll-snap-type: inline proximity; scrollbar-width: none`) con desvanecimiento sutil en bordes (`scrollability` mask CSS de `tabs`), **nunca envueltos en 2–3 filas**.
4. **Guía rápida bajo demanda:** `Guía rápida de lectura fácil (8 claves en español)` deja de ser un bloque acordeón de ancho completo entre las unidades y el contenido; se convierte en un botón compacto `? Guía fonética` junto al toggle `Fonética: Sí/No`, abriendo un `popover="auto"` nativo (con fallback de estado React si el navegador no soporta `popover`) que ocupa **0 px** de altura en reposo.

### 3.2 Presupuesto vertical cuantitativo — Escritorio (`1440×900`)

```text
+----------------------------------------------------------------------------------+  y = 0
| moray   [ Ruso conversacional | Gramática ]        [Casos] [Ajustes] [Tutor]     |  52 px
+----------------------------------------------------------------------------------+
| Ruso conversacional                    [Fonética fácil: Sí]  [? Guía fonética]   |  38 px (+14 gap)
| [1. Presentarse] [2. Preguntas] [3. Vida y rutina] [4. Pedir...] [Combinador]    |  38 px (+10 gap)
| Unidad 1 · Presentarse y saludar — Al terminar puedes presentarte, preguntar...  |  26 px (+10 gap)
| Diálogo (2 voces)  |  Bloques clave  |  Constructor  |  Escucha → Responde       |  40 px (+10 gap)
| -------------------------------------------------------------------------------- |
| [▶ Escuchar diálogo] [■ Detener]  [1.0x | 0.85x]       (А) А́нна   (М) Макси́м     |  46 px (+10 gap)
|                                                                                  |
|  | (А) А́нна                                                      [🔊]  [🎙️]      |  ~128 px (Turno 1)
|  | Здра́вствуйте! Меня́ зову́т А́нна. Как ва́ши дела́?                                 |
|  | Zdrás-tvui-tie. Mi-niá za-vút án-na. Kak vá-shi de-lá?                        |
|  | ¡Hola! Me llamo Anna. ¿Cómo está (usted)? · «Здра́вствуйте» es formal...       |
|                                                                                  |
|     | (М) Макси́м                                                 [🔊]  [🎙️]      |  ~128 px (Turno 2)
|     | Приве́т! Меня́ зову́т Макси́м. У меня́ всё хорошо́, а у вас?                     |
|                                                                                  |
|  | (А) А́нна                                                      [🔊]  [🎙️]      |  ~128 px (Turno 3)
|  | Спаси́бо, хорошо́. Я живу́ в Мадри́де и немно́го говорю́ по-ру́сски...               |
+----------------------------------------------------------------------------------+  y = 900
```

| Bloque en `1440×900` | Altura actual (`01`) | Altura rediseño | Ahorro |
|---|---|---|---|
| Header + navegación principal | ~128 px | **52 px** | -76 px |
| Cabecera `Ruso conversacional` + toggle + Guía | ~116 px | **38 px** (sin lead de 2 líneas redundante) | -78 px |
| Selector de unidades (5 botones) | ~52 px | **38 px** | -14 px |
| Guía rápida acordeón | ~54 px | **0 px** (popover en línea junto a toggle) | -54 px |
| Caja `Unidad 1` + subtítulo | ~86 px | **26 px** (1 línea sin caja) | -60 px |
| Pestañas de modo (`tablist`) | ~52 px | **40 px** | -12 px |
| Barra de diálogo (con `<select>` roto a 2 filas) | ~108 px | **46 px** (1 fila con `[1.0x \| 0.85x]`) | -62 px |
| Márgenes / paddings de cajas anidadas | ~60 px | **48 px** | -12 px |
| **Total cromo sobre el Turno 1 (`Diálogo`)** | **~656 px** | **~288 px** | **-368 px** |
| **Contenido visible *above the fold* (`900 px`)** | **1 turno** (cortado si graba) | **3–4 turnos completos** (o **Constructor completo + botones** en ~620 px totales) | **+200 % contenido** |

### 3.3 Presupuesto vertical cuantitativo — Móvil (`390×844`)

```text
+--------------------------------------+  y = 0
| moray       [Casos] [Ajustes] [Tutor]|  44 px  (Row 1 header)
| [ Ruso conversacional | Gramática ]  |  40 px  (Row 2 header integrado)
+--------------------------------------+  y = 92 (incl. padding)
| Ruso conversacional [Fon:Sí] [?Guía] |  38 px  (+8 gap = 138)
| [1. Presentarse] [2. Preguntas] [3.▶ |  44 px  (rail horizontal 1 fila, +8 gap = 190)
| Unidad 1 · Presentarse y saludar     |  24 px  (1 línea compacta, +8 gap = 222)
| Diálogo | Bloques | Constructor | ▶  |  44 px  (tablist 1 fila scroll, +8 gap = 274)
| [▶ Diálogo] [■]   [1.0x | 0.85x]     |  44 px  (control inline compacto, +10 gap = 328)
+--------------------------------------+
| | (А) А́нна               [🔊] [🎙️]  |  ~162 px (Turno 1 completo)
| | Здра́вствуйте! Меня́ зову́т А́нна.     |
| | Как ва́ши дела́?                     |
| | Zdrás-tvui-tie. Mi-niá za-vút...   |
| | ¡Hola! Me llamo Anna. ¿Cómo está?  |
+--------------------------------------+  y = 490
| | (М) Макси́м             [🔊] [🎙️]  |  ~170 px (Turno 2 completo)
| | Приве́т! Меня́ зову́т Макси́м.         |
| | У меня́ всё хорошо́, а у вас?        |
| | ¡Hola! Me llamo Maksim. Estoy...   |
+--------------------------------------+  y = 660 -> queda espacio para inicio Turno 3 (y=844)
```

| Bloque en `390×844` | Altura actual (`10`) | Altura rediseño |
|---|---|---|
| Topbar (3 filas envueltas) + `nav-tabs` | ~226 px | **92 px** (2 filas compactas integradas) |
| Título + lead + botón `Pronunciación fácil` | ~152 px | **38 px** (título compacto + pill `Fonética: Sí` + `?`) |
| Unidades (antes 3 filas de botones) | ~148 px | **44 px** (1 fila horizontal táctil `44px`) |
| Acordeón `Guía rápida` | ~60 px | **0 px** (popover) |
| Caja `Unidad 1` + objetivo 3 líneas | ~112 px | **24 px** (título en 1 línea; objetivo visible en desktop o en `i` opcional) |
| Pestañas de modo | ~100 px (2 filas cortadas) | **44 px** (1 fila horizontal `scroll-snap`) |
| Barra de reproducción de diálogo | fuera de pantalla | **44 px** (1 fila: `[▶ Diálogo]` `[■]` `[1.0x \| 0.85x]`) |
| **Total cromo antes del Turno 1** | **> 844 px (0 palabras rusas)** | **~328 px** |
| **Turnos visibles *above the fold* (`844 px`)** | **0 turnos** | **2 turnos completos (`А́нна` + `Макси́м`, ~516 px libres)** |

> **Nota táctil (`@media (pointer: coarse)`):** Todos los botones de icono (`[🔊]`, `[🎙️]`) y controles principales mantienen `min-block-size: 44px; min-inline-size: 44px`. En botones de cabecera compactos (`Casos`, `Ajustes`, `Tutor`), mantener `min-block-size: 44px` con padding horizontal ajustado (`0.55rem`) para no romper la fila única de `390px` ni violar WCAG 2.5.5.

---

## 4. Especificación pantalla por pantalla

### 4.1 Shell principal y cabecera (`App.tsx`)
- **Estructura de `.app-header`:**
  - En escritorio (`>= 64rem`): Flex horizontal de 3 zonas en 1 sola línea (`gap: 1rem`, `min-block-size: 3.25rem`):
    1. `.brand-name` (`moray`, `1.2rem`, `font-weight: 750`).
    2. `<nav aria-label="Secciones principales" className="section-switcher">`: píldora segmentada con `Ruso conversacional` y `Gramática` (`aria-current="page"` con fondo `--surface` en reposo elevado o `--accent-soft` + subrayado inferior).
    3. `.header-utilities`: botones compactos `Tabla de casos` (texto corto visible `Casos` con `aria-label="Tabla de casos"` en `< 40rem`, `Tabla de casos` en escritorio), `Ajustes` (`aria-label="Ajustes y respaldo"`) y `Tutor MiniMax` (`.btn-utility` con punto indicador de estado o borde sutil; cuando está abierto usa `.is-selected`, evitando el bloque azul sólido constante).
  - En móvil (`< 48rem`): Fila 1 (`moray` a la izquierda + `Casos`, `Ajustes`, `Tutor` a la derecha) y Fila 2 (`Ruso conversacional | Gramática` al 100 % del ancho en 2 columnas iguales `grid-template-columns: 1fr 1fr`).
- **Subnavegación de `Gramática`:**
  - Eliminar `.nav-subtabs` con borde y relleno gris pesado; usar una barra limpia con borde inferior único (`border-block-end: 1px solid var(--border)`), desplazamiento horizontal en móvil (`overflow-x: auto; flex-wrap: nowrap`) y estilo de pestaña subrayada para los 6 módulos (`Resumen (Hoy)`, `Fase 0 · Cirílico y HVPT`, `Lector graduado`, `Cola FSRS`, `Casos (PI)`, `Métricas`).
- **Contenedor principal (`main` + `TutorDrawer`):**
  - `.workspace-grid` usa `container: workspace / inline-size` y `<main>` usa `container: main-pane / inline-size` para que los componentes hijos (`ConversationalView`, `ReaderView`) se adapten al ancho real disponible cuando el `TutorDrawer` (`21.5rem`) se abre en escritorio (`>= 64rem`), en lugar de depender solo del viewport.

### 4.2 `ConversationalView` — Vista principal por defecto

#### A. Barra de estudio y selector de unidades
- **Fila superior (`.conv-header`):**
  - `<h1 id="conv-heading">Ruso conversacional</h1>` (`clamp(1.2rem, 1.8vw, 1.5rem)`).
  - A la derecha: interruptor estilizado `Fonética fácil: Sí / No` (`aria-pressed={showPhonetics}`, usando `.btn-toggle.is-selected` suave cuando está activo) + botón `? Guía` (`popovertarget="conv-guide-popover"` con fallback React, manteniendo el título accesible `"Guía rápida de lectura fácil (8 claves en español)"`).
  - Subtítulo descriptivo corto visible en escritorio (`>= 48rem`), oculto en `< 48rem` para proteger el presupuesto vertical de `390×844`.
- **Riel de unidades (`.unit-rail`):**
  - `1. Presentarse`, `2. Preguntas`, `3. Vida y rutina`, `4. Pedir y reaccionar`, `Combinador libre`.
  - Una sola fila (`flex-wrap: nowrap; overflow-x: auto` en móvil; `flex-wrap: wrap` o fila única en `1440px`). La unidad activa usa `.btn-choice.is-selected` (`--accent-soft` + borde `1.5px solid var(--accent)`).
- **Cabecera de unidad activa:**
  - En lugar de `.card-subtle` con caja y borde, usar una línea editorial limpia: `Unidad 1 · Presentarse y saludar` + `goalEs` en una línea secundaria (`hidden` en `< 40rem` o compacta en `0.85rem`).

#### B. Modo 1: `Diálogo (2 voces)`
- **Barra de control (`.dialogue-toolbar`):**
  - **Una sola fila limpia** (adaptativa con `@container main-pane (inline-size < 44rem)` cuando se abre `TutorDrawer`!):
    - CTA principal único: `[▶ Escuchar diálogo completo]` (en `< 36rem`: `Escuchar diálogo`, `.btn-primary`).
    - Botón secundario: `[■ Detener]`.
    - **Control segmentado de velocidad (reemplaza al `<select>` roto):**
      ```tsx
      <div className="segmented-control" role="group" aria-label="Velocidad de reproducción">
        <button type="button" aria-pressed={playbackRate === 1} ...>1.0x</button>
        <button type="button" aria-pressed={playbackRate === 0.85} ...>0.85x</button>
      </div>
      ```
      Compacto (~`108 px` de ancho total), táctil (`>= 38 px` desktop / `44 px` touch), cero salto de línea.
    - Leyenda de voces discreta a la derecha (oculta en `< 40rem` donde cada turno ya muestra avatar y nombre): chip `А` `А́нна (F)` y chip `М` `Макси́м (M)`.
- **Tarjetas de turno dialógico (`.dialogue-turn`):**
  - **Diferenciación de 2 voces (ritmo dialógico):**
    - `А́нна` (`data-speaker="female"`): borde izquierdo `3px solid var(--speaker-f)`, avatar circular **`А`** (`--speaker-f-bg` / `--speaker-f`), margen derecho en escritorio (`margin-inline-end: clamp(0rem, 5cqi, 3.5rem)`).
    - `Макси́м` (`data-speaker="male"`): borde izquierdo `3px solid var(--speaker-m)`, avatar circular **`М`** (`--speaker-m-bg` / `--speaker-m`), margen izquierdo en escritorio (`margin-inline-start: clamp(0rem, 5cqi, 3.5rem)`).
    - En `< 48rem` (móvil): ambos ocupan `100 %` sin sangría horizontal para maximizar legibilidad del cirílico.
  - **Jerarquía dentro de cada turno:**
    1. Cabecera fina: `[Avatar + Nombre · Voz F/M]` a la izquierda + botones solo-icono `[🔊]` y `[🎙️]` a la derecha (`44×44` táctiles, `.btn-icon`, solo `[🎙️]` activo usa `.btn-choice.is-selected`).
    2. **Cirílico (`lang="ru"`, `.ru-display`)** como foco visual principal (`1.3rem–1.4rem`).
    3. **Lectura fácil (`pronEs`)** con `.pron-guide` (itálica suave en `--muted`, **sin `<code>`**).
    4. **Traducción ES** en `--ink` legible (`0.98rem`).
    5. **Nota pragmática (`noteEs`)** compacta en `--muted` (`0.86rem`), sin recuadro extra.
    6. Estado hablando (`.is-speaking`): fondo `--accent-soft`, borde `--accent`, indicador visual `"Reproduciendo"` junto al nombre.
    7. Si `recorderOpen`: se despliega `<PronunciationRecorder>` integrado sin duplicar bordes pesados (`border-block-start: 1px solid var(--border)` en lugar de caja cerrada gruesa).

#### C. Modo 2: `Bloques clave`
- **Rejilla real de 2 columnas (`.grid-2`):** `repeat(2, minmax(0, 1fr))` en `>= 48rem`, `1fr` en `< 48rem`. Con 6 bloques, produce exactamente **3 filas de 2 tarjetas** equilibradas.
- **Diseño interno uniforme de cada tarjeta (`.chunk-card`):**
  - `display: flex; flex-direction: column; gap: 0.55rem;` para que todas las tarjetas de una fila igualen altura.
  - **Cabecera desaturada:** chip discreto de voz (`Voz F` / `Voz M` con color de hablante) a la izquierda; grupo compacto de audio (`[🔊]`, `[0.85x]`) + micrófono (`[🎙️]`) a la derecha sin saturar.
  - **Cuerpo:** `.ru-display` (`lang="ru"`), `.pron-guide` suave (si `showPhonetics`), `meaningEs` en negrita (`--ink`), `usageEs` en `--muted`.
  - **Pie alineado al fondo (`margin-block-start: auto`):** botón secundario discreto `Preguntar al Tutor` (`.btn-ghost` / `.btn-compact`) siempre alineado a la misma altura en las 2 columnas; si `recorderOpen`, `<PronunciationRecorder>` aparece al pie.

#### D. Modo 3: `Constructor de oraciones`
- **Presupuesto vertical en `1440×900`:** Reto + zona de construcción + banco de fichas + botones `Comprobar oración` / `Limpiar` deben caber íntegramente dentro de **`<= 420 px`**, quedando 100 % visibles sin scroll.
- **Cabecera compacta:** `Reto 1 de 4` + consigna en negrita (`Preséntate a alguien a quien no conoces.`) + botón `Saltar reto` en una sola banda superior.
- **Zona de construcción (`.tile-slot`):** borde discontinuo `1.5px dashed var(--control-border)`, fondo `--surface`, `min-block-size: 3.5rem`. Las fichas colocadas usan `.tile-placed` (`.btn-choice.is-selected`: lavado `--accent-soft`, borde `1.5px solid var(--accent)`, texto `--accent-soft-ink`, **no** bloque azul sólido).
- **Banco de fichas unificadas (`.tile-bank`):**
  - Reemplazar las cajas de 3 líneas apiladas por fichas compactas de **máximo 2 líneas** (`textRu` en `1.05rem` negrita arriba + `pronEs · glossEs` en una sola línea sutil `0.8rem` `--muted` abajo, con `max-inline-size: 16rem` y `text-wrap: balance`), de modo que distractores largos como `Как тебя́ зову́т?` tengan altura homogénea junto a `меня́` (`~52–56 px` todas) y todo el banco ocupe máximo 2 filas.
- **Barra de acción fija debajo del banco (`[Comprobar oración]` `.btn-primary` + `[Limpiar]`):** visible por encima de `y = 660 px` en `1440×900`.
- **Feedback al comprobar:** notice semántico (`notice-ok` / `notice-danger`) con frase objetivo, `pronEs` en `.pron-guide`, `tipEs`, `Reintentar` / `Siguiente reto` y `<PronunciationRecorder>` solo cuando `builderPassed === true`.

#### E. Modo 4: `Escucha → Responde`
- **Flujo guiado en 2 pasos claros sin *spoilers*:**
  - **Paso 1 · Escucha la pregunta:** etiqueta de paso (`1. Pregunta`), consigna (`activeTurn.promptEs`), botón `[🔊 Escuchar pregunta]` (`.btn-primary`) + `[0.85x]`, y `<details>` colapsado *"Ver transcripción y pista de respuesta"* (`promptRu`, `promptPronEs`, `hintEs`). Botón `Siguiente intercambio` arriba a la derecha.
  - **Paso 2 · Tu turno (graba y evalúa):** etiqueta de paso (`2. Tu turno`), `<PronunciationRecorder targetLabel="Referencia esperada" ... />` para que el alumno reconozca claramente que el `[🔊]` interno reproduce el audio de referencia con el que se evalúa su grabación (distinto al `[🔊 Pregunta]` del Paso 1).
  - **Paso 3 · `Respuesta modelo` colapsada por defecto (anti-spoiler):**
    - En lugar de mostrar `Respuesta modelo` expandida desde el segundo cero, envolverla en `<details key={\`model-\${activeTurn.id}\`} className="disclosure disclosure-model">` **cerrado por defecto** con resumen `"Ver respuesta modelo (solo texto y audio de referencia)"`.
    - Al completarse una evaluación (`onEvaluated`), mostrar un indicador sutil (*«Evaluado · puedes comparar con la respuesta modelo»*) sin abrirla a la fuerza ni causar saltos de layout, manteniendo el control manual al alumno.

#### F. Modo 5: `Combinador libre (5 × 4)`
- **Encabezado limpio:** título `Combinador libre de frases (5 × 4)` y descripción en 1 línea directa sobre `--bg` (sin caja extra).
- **Columnas simétricas (`.grid-2`):** `1. Elige un comienzo` (5 botones) | `2. Completa la frase` (4 botones).
  - Botones `.combinator-option` alineados a la izquierda (`justify-content: flex-start; text-align: start; flex-wrap: wrap;`), mostrando `<span lang="ru">` en negrita + `(pronEs)` en `.muted` + `· significado`.
  - **Estado seleccionado (`.is-selected`):** usa `--accent-soft`, `--accent-soft-ink`, borde `1.5px solid var(--accent)`, y `.muted` toma `var(--accent-soft-muted)` (**6.25:1** en claro, **7.47:1** en oscuro).
- **Escenario de resultado destacado (`.combinator-stage`):** tarjeta limpia `--surface` con borde superior o izquierdo `--accent`, frase rusa grande (`1.45rem`), `.pron-guide` ligera, traducción clara, `[🔊]` (`.btn-primary`) + `[0.85x]` y `<PronunciationRecorder>` integrado debajo.

### 4.3 `PronunciationRecorder`
- **Diseño compacto y sin ruido de cajas:** cuando se despliega dentro de un turno o bloque, usar borde superior sutil (`border-block-start: 1px solid var(--border); padding-block-start: 0.75rem`) o superficie `--subtle` ligera sin doble borde grueso.
- **Prop opcional `targetLabel?: string`:** permite mostrar una etiqueta discreta (`Referencia:` o `Objetivo:`) antes del botón `[🔊]` + `[0.85x]`, eliminando la ambigüedad en `Escucha → Responde`.
- **Preservación intacta de estados:**
  - `idle`: `[🔊]` `[0.85x]` `[🎙️ Grabar mi voz (.btn-primary)]`.
  - `recording`: badge pulsante accesible `● Grabando MM:SS` (`aria-live="polite"`) + `[■ Detener grabación (.btn-primary)]`.
  - `recorded`: `[🔊 Mi voz / ■ Detener mi voz]` + `[Evaluar mi pronunciación (.btn-primary)]` + `[↻ Grabar de nuevo]` (1 clic reinicia y graba de inmediato).
  - Resultados: veredicto + `%`, badge de ritmo (`paceNoteEs`), `La IA escuchó: …`, píldoras palabra a palabra (`✓`, `~`, `✕` + `.visually-hidden`) con bordes/fondos semánticos (`--ok-bg`, `--warn-bg`, `--danger-bg`) y `tipEs`.

### 4.4 `TutorDrawer` y convivencia en `1440px`
- **Eliminar botón duplicado:** eliminar el botón de texto `"Ocultar"` dentro de `TutorDrawer.tsx:L99-101` y sustituirlo por un botón compacto `✕` (`btn-icon`, `aria-label="Cerrar Tutor MiniMax"`, `title="Cerrar"`), mientras el botón superior pasa a ser un conmutador discreto `Tutor` (`aria-expanded={tutorOpen}`).
- **Ancho armónico y `@container` queries:**
  - Ajustar `.workspace-grid.with-tutor` en `>= 64rem` a `grid-template-columns: minmax(0, 1fr) 21.5rem` (sobre `max-inline-size: 78rem`, el área principal conserva `~880 px` en `1440px`).
  - Definir `container: main-pane / inline-size` en `<main>` para que cuando `<main>` se estreche a `~880 px`, `.conv-header` y `.dialogue-toolbar` reacomoden limpiamente la leyenda de voces o el toggle sin quebrar en 4 filas fragmentadas.
  - En `<aside aria-label="Tutor y corrector MiniMax">`, usar `position: sticky; inset-block-start: 1rem;` en `>= 64rem` con `max-block-size: calc(100dvh - 2rem); overflow-y: auto; overscroll-behavior: contain;` para que el tutor acompañe el scroll sin perder contexto.
  - Botones `Corregir mi ruso` / `Explicar duda` usan `.btn-choice.is-selected` (lavado suave); `Enviar al Tutor` es el único `.btn-primary`.

### 4.5 `ReferenceDialog` (`Tabla de 6 casos` y `Ajustes y respaldo`)
- **Mantener `<dialog closedby="any">` + fallback pointer outside.**
- **Pestañas internas:** estilizar `Casos y reglas` / `Ajustes y JSON` con el patrón unificado de pestaña subrayada / `.is-selected`, separadas claramente del botón `Cerrar`.
- **Reemplazar `<input type="file">` en inglés (`09`):**
  - Usar `.visually-hidden` en `<input ref={fileInputRef} id="cfg-import" type="file" accept="application/json,.json" tabIndex={-1} ... />` (manteniendo `<label htmlFor="cfg-import" className="visually-hidden">Restaurar desde respaldo JSON</label>`).
  - Renderizar un control 100 % en español de un solo foco de teclado:
    ```tsx
    <div className="file-picker">
      <button type="button" className="btn btn-compact" onClick={() => fileInputRef.current?.click()}>
        Seleccionar archivo JSON…
      </button>
      <span className="muted">{selectedFileName ?? 'Ningún archivo seleccionado'}</span>
    </div>
    ```
- **Jerarquía visual en `Ajustes y JSON`:**
  - Columna izquierda (`Ritmo y motor FSRS`): campos limpios directamente sobre `--bg` o `--surface` con espaciado Gestalt (`gap: 0.3rem` entre `<label>` y control, `gap: 0.9rem` entre `.field`).
  - Columna derecha (`Respaldo local`): tarjeta resaltada `.surface-subtle` que agrupa claramente `Exportar respaldo JSON` (`.btn-primary`) y la zona de restauración, diferenciando el flujo de copia de seguridad de los ajustes de algoritmo.

### 4.6 Módulo `Gramática` (6 submódulos)
1. **`TodayDashboard.tsx` (`06`):**
   - Eliminar el envoltorio `.card` externo; mostrar cabecera con `Sesión 15 min` / `Sesión 30 min` como selector segmentado suave (`.is-selected`, no `.btn-primary`).
   - Los 4 bloques de Nation pasan a **rejilla `.grid-2` real (2 × 2 en escritorio)** con tarjetas `--surface` de altura uniforme y pies alineados (`margin-block-start: auto`).
   - **Actualizar texto obsoleto:** cambiar `"Todo el corpus (91 clips)"` → `"Todo el corpus (199 clips y 3 muestras)"`.
   - **Colapsar el bloque técnico `Prueba de voz local · F5-TTS-Russian (3 muestras)`:** moverlo dentro de un `<details className="disclosure">` cerrado por defecto (*«Prueba de voz local · F5-TTS-Russian (3 muestras de referencia GPU)»*), manteniendo intactos los 3 `<audio controls>` y `sample.f5StressText`.
2. **`Phase0Lab.tsx` (`07`):**
   - Eliminar la caja externa; dejar `0.1` / `0.2` como `tablist` subrayado limpio y los 4 grupos cirílicos como píldoras compactas suaves.
   - **Rejilla de letras (`.grid-letters`):** `1fr` en móvil, `repeat(2, minmax(0, 1fr))` en `>= 42rem`, `repeat(3, minmax(0, 1fr))` en `>= 64rem`. Así, el Grupo 1 (5 letras) forma `3 + 2` equilibrado y el Grupo 2 (6 letras) forma `3 × 2` perfecto sin tarjeta huérfana al 75 % vacío.
   - **Botones de ejemplo reproducibles:** añadir `<SpeakerIcon />` antes de `<span lang="ru">{ex.word}</span>` con borde interactivo `.btn-audio-chip` para que se perciban instantáneamente como botones de audio.
   - Radio cards del drill (`.drill-choice`) usan `--accent-soft` + borde `--accent` cuando están seleccionados (`:has(input:checked)`).
3. **`ReaderView.tsx`, `SrsQueueView.tsx`, `PiTrainerView.tsx`, `MetricsView.tsx`:**
   - Eliminar la `.card` exterior redundante en los 4 componentes para unificar la densidad visual con `Ruso conversacional`.
   - En `ReaderView.tsx`: usar `.reader-layout` (`minmax(0, 1.35fr) minmax(19rem, 1fr)` en `>= 56rem`) en lugar de `.grid-2` para dar más anchura al texto ruso y `position: sticky` al `Inspector morfológico`; reemplazar los `<select>` compactos de cabecera o asegurar `.select-inline` válido; añadir `<SpeakerIcon />` a `Escuchar frase`.
   - En `SrsQueueView.tsx`: aplicar el fix de `.btn-primary .muted` (`color: inherit; opacity: 0.9`) en la calificación recomendada `Bien` para evitar pérdida de contraste; añadir `<SpeakerIcon />` a `Escuchar frase`.
   - En `PiTrainerView.tsx`: usar `.btn-choice.is-selected` en filtros (`Todos`, `Referenciales`, `Afectivos`); añadir `<SpeakerIcon />` a `Escuchar frase`; feedback con icono + borde semántico (`--ok`, `--danger`).
   - En `MetricsView.tsx`: mantener `.grid-4` para KPIs y `.grid-2` (2 columnas reales) para tablas `Four Strands` y `Precisión PI`, sobre superficies `--surface` limpias con números KPI destacados.

---

## 5. Plan ejecutable archivo por archivo para el Ejecutor (Wave 3)

### 5.1 Lista de archivos a modificar (y alcance exacto)

1. **[`index.html`](file:///C:/Users/Abraham/orca/workspaces/learn-russian/moray/index.html)**
   - Verificar `<meta name="color-scheme" content="light dark" />` (ya presente) y ajustar `<title>` inicial a `moray · Estudio de ruso`.
2. **[`src/styles/app.css`](file:///C:/Users/Abraham/orca/workspaces/learn-russian/moray/src/styles/app.css)**
   - Actualizar `:root` en `@layer theme` con la paleta editorial cálida (claro marfil / oscuro pizarra cálida), tokens `--accent-soft*`, `--speaker-f*`, `--speaker-m*`, `--ok-bg`, `--warn-bg`, `--danger-bg` y paridades `light-dark(...)` + `@media (prefers-color-scheme: dark)`.
   - Rediseñar `@layer components`:
     - `.app-shell`: `max-inline-size: 78rem`, `padding-block: 0.75rem 3rem`, `gap: 1rem`.
     - `.app-header`, `.section-switcher`, `.header-utilities`, `.subnav-strip` (una línea compacta en desktop, 2 compactas en móvil).
     - `.workspace-grid` con `container: workspace / inline-size` y `main` con `container: main-pane / inline-size`.
     - Separar `.btn-primary` (CTA sólido) de `.btn-choice.is-selected` / `.btn-active` (lavado `--accent-soft` + borde `1.5px solid var(--accent)`) y de `[role='tab'][aria-selected='true']` / `.nav-pill[aria-current='page']` (pestaña con barra inferior `2.5px` en `::after`, sin cambiar tamaño).
     - Añadir `.btn-primary .muted` y `.btn-active .muted` / `.is-selected .muted` con contraste WCAG ≥ 6:1.
     - Corregir orden de cascada colocando `.select-inline { inline-size: auto; }` **después** de `.select`.
     - Añadir `.segmented-control` para `1.0x | 0.85x` y `15m | 30m`.
     - Añadir `.rail-scroll` (una sola fila horizontal con `overflow-x: auto; scroll-snap-type: inline proximity; scrollbar-width: none` en `< 48rem` + fade sutil).
     - Corregir `.grid-2` a `repeat(2, minmax(0, 1fr))` desde `48rem` (`1fr` en móvil); añadir `.grid-letters` (2 cols en `>= 42rem`, 3 cols en `>= 64rem`) y `.reader-layout` (`1.35fr 1fr` en `>= 56rem`).
     - Estilizar `.dialogue-turn`, `.speaker-avatar`, `[data-speaker="female"]` / `[data-speaker="male"]` (sangría alterna en `>= 48rem`), `.pron-guide` (itálica suave sin `<code>`), `.tile-btn` compacto (2 líneas máx.), `.combinator-stage`, `.file-picker`, `.surface-card` y `@container main-pane` para convivencia fluida con `TutorDrawer`.
     - Mantener `@media (pointer: coarse)` (`44×44 px`) y actualizar `@media (forced-colors: active)` cubriendo `.btn-choice.is-selected`, `.segmented-control button[aria-pressed='true']` y `.dialogue-turn`.
3. **[`src/App.tsx`](file:///C:/Users/Abraham/orca/workspaces/learn-russian/moray/src/App.tsx)**
   - Unificar `<header className="topbar">` + `<nav aria-label="Secciones principales">` en una única cabecera semántica compacta (`moray`, switcher `Ruso conversacional | Gramática`, utilidades `Tabla de casos`, `Ajustes y respaldo`, `Tutor MiniMax` usando `.btn-utility` en lugar de `.btn-primary`).
   - Convertir `<nav aria-label="Módulos de gramática">` en `.subnav-strip` sin caja contenedora `.nav-subtabs`.
   - Mantener `id="main-content"` con `container` CSS para adaptar el contenido al abrir `TutorDrawer`.
4. **[`src/components/ConversationalView.tsx`](file:///C:/Users/Abraham/orca/workspaces/learn-russian/moray/src/components/ConversationalView.tsx)**
   - Quitar la `.card` exterior (`<section aria-labelledby="conv-heading" className="view-stack">`).
   - Compactar cabecera (`h1`, subtítulo `.conv-lead` oculto en `< 48rem`, toggle `Fonética fácil` + botón `? Guía` con `popover="auto"` / fallback React para `PRONUNCIATION_GUIDE_ES`).
   - Aplicar `.rail-scroll` al grupo de unidades + `Combinador libre` y al `tablist` de los 4 modos (manteniendo roving `tabIndex` + flechas `ArrowLeft`/`ArrowRight`/`Home`/`End`).
   - En `Diálogo (2 voces)`: sustituir `<select id="conv-dialogue-rate">` por `.segmented-control` (`1.0x` | `0.85x`), añadir avatar monograma `А` / `М` y `data-speaker`, renderizar `pronEs` con `.pron-guide` (no `<code>`).
   - En `Bloques clave`: tarjetas `.surface-card.chunk-card` en `.grid-2` real, pie con `Preguntar al Tutor` alineado al fondo (`margin-block-start: auto`), `pronEs` con `.pron-guide`.
   - En `Constructor de oraciones`: compactar fichas `.tile-btn` (línea 1 cirílico, línea 2 `pronEs · glossEs` en texto ligero), `.tile-slot` con `.is-selected` suave.
   - En `Escucha → Responde`: etiquetar `1. Pregunta` y `2. Tu turno`, pasar `targetLabel="Referencia esperada"` a `<PronunciationRecorder>`, y envolver `Respuesta modelo` en `<details key={\`model-\${activeTurn.id}\`} className="disclosure">` cerrado por defecto + marca discreta tras evaluar.
   - En `Combinador libre`: aplicar `.btn-choice.is-selected` a comienzo y complemento activos, `.combinator-stage` destacado para la frase resultante y `.pron-guide` suave.
5. **[`src/components/PronunciationRecorder.tsx`](file:///C:/Users/Abraham/orca/workspaces/learn-russian/moray/src/components/PronunciationRecorder.tsx)**
   - Añadir prop opcional `targetLabel?: string` (por defecto `'Objetivo:'` discreto antes del icono `[🔊]`) y ajustar la clase del contenedor para integrarse limpiamente sin doble borde cuando va anidado dentro de tarjetas. Conservar al 100 % grabación, timer, A/B, regrabación 1 clic (`handleReRecord`), evaluación local y `aria-live`.
6. **[`src/components/TutorDrawer.tsx`](file:///C:/Users/Abraham/orca/workspaces/learn-russian/moray/src/components/TutorDrawer.tsx)**
   - Reemplazar el botón redundante `"Ocultar"` por un botón compacto `✕` (`btn-icon`, `aria-label="Cerrar Tutor MiniMax"`).
   - Cambiar los botones de modo (`Corregir mi ruso`, `Explicar duda`) a `.btn-choice.is-selected` y aplicar `.tutor-panel` sticky en escritorio.
7. **[`src/components/ReferenceDialog.tsx`](file:///C:/Users/Abraham/orca/workspaces/learn-russian/moray/src/components/ReferenceDialog.tsx)**
   - Reemplazar `<input type="file">` visible en inglés por un botón en español (`Seleccionar archivo JSON…`) + `<input ref={...} className="visually-hidden" tabIndex={-1} ... />` + estado legible en español (`Ningún archivo seleccionado` o nombre de archivo).
   - Aplicar pestañas subrayadas en la cabecera del diálogo y jerarquía visual diferenciada entre `Ritmo y motor FSRS` y `Respaldo local`.
8. **[`src/components/TodayDashboard.tsx`](file:///C:/Users/Abraham/orca/workspaces/learn-russian/moray/src/components/TodayDashboard.tsx)**
   - Quitar `.card` exterior; usar `.grid-2` real (2 × 2) con pies alineados (`margin-block-start: auto`).
   - Corregir `"91 clips"` → `"199 clips y 3 muestras"`.
   - Envolver `Prueba de voz local · F5-TTS-Russian (3 muestras)` en `<details className="disclosure">` colapsado por defecto.
9. **[`src/components/Phase0Lab.tsx`](file:///C:/Users/Abraham/orca/workspaces/learn-russian/moray/src/components/Phase0Lab.tsx)**
   - Quitar `.card` exterior; usar `.grid-letters` para las tarjetas de letras y añadir `<SpeakerIcon />` en cada botón de ejemplo (`ма́ма (mamá)`).
10. **[`src/components/ReaderView.tsx`](file:///C:/Users/Abraham/orca/workspaces/learn-russian/moray/src/components/ReaderView.tsx), [`SrsQueueView.tsx`](file:///C:/Users/Abraham/orca/workspaces/learn-russian/moray/src/components/SrsQueueView.tsx), [`PiTrainerView.tsx`](file:///C:/Users/Abraham/orca/workspaces/learn-russian/moray/src/components/PiTrainerView.tsx), [`MetricsView.tsx`](file:///C:/Users/Abraham/orca/workspaces/learn-russian/moray/src/components/MetricsView.tsx)**
    - Quitar `.card` exterior redundante en los 4 archivos para mantener coherencia espacial con `ConversationalView`; aplicar `.reader-layout` en `ReaderView`, `<SpeakerIcon />` en botones `Escuchar frase` y verificación de contraste en botones FSRS/PI.

### 5.2 Checklist de cero regresiones funcionales
Antes de dar por cerrada Wave 3, el Ejecutor debe verificar:
- [ ] `npm test` (Vitest `tests/domain.test.ts`) y `npm run build` (`tsc` + `vite build`) pasan en verde sin errores ni warnings TypeScript.
- [ ] Los `202` MP3 (`108` conversacionales + `94` gramaticales), velocidad `0.85x`/`1.0x`/`1.15x`, bucle en lector y secuencia de diálogo completa (`350 ms` entre turnos + `Detener`) funcionan igual que antes.
- [ ] `PronunciationRecorder` conserva A/B (`Mi voz`), evaluación `/api/pronunciation` y regrabación inmediata en 1 clic (`Grabar de nuevo`).
- [ ] `TutorDrawer` (`GET /api/health`, `POST /api/tutor`), `ReferenceDialog` (`Exportar` / `Restaurar respaldo JSON` sobre Dexie `moray_ru_v1`), `showPhonetics` persistente y `onLogStrand` siguen operativos.
- [ ] Navegación por teclado (`Tab`, `ArrowLeft`/`ArrowRight`/`Home`/`End` en `tablist`, `Esc` en `<dialog>` y `popover`) e idioma 100 % español (excepto cirílico).

### 5.3 Criterios exactos de verificación visual para Wave 4 (`orca screenshot`)
1. **`1440×900` Diálogo (`conv-u1`):** se ven **≥ 3 turnos completos** de `А́нна` y `Макси́м` con sangría alternada, avatares monograma `А`/`М`, control de velocidad `1.0x | 0.85x` en 1 fila, sin `<select>` roto ni doble caja exterior.
2. **`390×844` Móvil (`--mobile`):** se ven claramente **≥ 1–2 turnos completos en ruso** (`А́нна` y `Макси́м`) *above the fold*, sin wrap de 3 filas en unidades ni en pestañas de modo, con todos los botones icono ≥ `44×44 px` y cero scroll horizontal de página.
3. **`1440×900` Bloques clave:** retícula exacta **2 × 3** (2 columnas reales), pies `Preguntar al Tutor` alineados al fondo.
4. **`1440×900` Constructor de oraciones:** consigna, zona de fichas, banco completo y botones `Comprobar oración` + `Limpiar` **100 % visibles encima de `900 px`** sin scroll.
5. **`1440×900` Escucha → Responde:** `Respuesta modelo` **oculta** dentro de `<details>` cerrado al cargar el intercambio; clara distinción entre `1. Pregunta` y `2. Tu turno`.
6. **`1440×900` Combinador libre:** texto secundario `(Ya ja-chú …)` y `(kó-fe)` en botones seleccionados totalmente legible (contraste verificado ≥ 6.2:1 en claro y oscuro) y escenario final visible.
7. **`1440×900` Gramática (`Hoy` y `Fase 0`):** `Hoy` en 2 × 2 con texto `199 clips` y bloque `F5-TTS-Russian` colapsado en `<details>`; `Fase 0` en 3 columnas equilibradas con `<SpeakerIcon />` en los ejemplos.
8. **`1440×900` Tutor abierto y Modal Ajustes:** sin doble botón `Ocultar` en el panel del Tutor, barra principal íntegra sin fragmentarse, y selector de archivo en `Ajustes` **100 % en español** sin `"Choose File / No file chosen"`.

---

## 6. Referencias de Modern Web Guidance

- **`content-first-noise-reduction`**: Eliminación de marcos apilados, cabecera única compacta y ocultación de contenido secundario (`Guía fonética`, `Respuesta modelo`, muestras técnicas `F5-TTS`) bajo `popover` / `<details>` ("Keep every fixed or sticky bar under 12% of the viewport height. Use a single row, and don't stack several sticky bars... Collapse secondary content with `details`").
- **`color`**: Separación de indicador de estado respecto al color solo (forma + barra inferior + monograma de hablante), tokens explícitos para texto secundario en superficies activas con contraste ≥ 4.5:1 y bordes de control ≥ 3:1 ("Maintain 4.5:1 for normal text... Maintain a minimum contrast ratio of 3:1 for user interface component boundaries and states").
- **`dark-mode`**: Esquema dual claro/oscuro desde `:root` (`color-scheme: light dark`, `light-dark(...)` con respaldo `@media (prefers-color-scheme: dark)`) evitando flashes y desajustes en controles nativos ("Apply the `color-scheme` property to the `html` element or the `:root` pseudo-class").
- **`tabs`**: Subrayado de pestaña activa sin cambiar dimensiones del botón, prohibición de envolver pestañas en múltiples filas usando scroll horizontal fluido en móvil ("Keep tabs on a single row. DO NOT wrap them onto multiple rows... Style the selected tab from `aria-selected`... Draw the underline with a border on a pseudo-element").
- **`css-layout` y `form-factor-adaptation`**: Rejillas explícitas de 2 y 3 columnas en lugar de `auto-fit` impredecible, objetivos táctiles de `44×44 px` en `@media (pointer: coarse)`, y `@container` queries en `<main>` al convivir con `TutorDrawer` ("Use container queries instead of viewport-width media queries for component layout, so a component adapts wherever it is placed").
- **`improve-text-layout-and-legibility`**: Aplicación selectiva de `text-wrap: balance` en encabezados y fichas cortas, y `text-wrap: pretty` en párrafos de explicación ("Apply `text-wrap: balance` to short headings... and `text-wrap: pretty` to body text... DO NOT apply either property to `*`").
- **`forms` y `accessibility`**: Reemplazo del `<input type="file">` nativo en inglés mediante `.visually-hidden` (`clip-path: inset(50%)`, nunca `display: none`) disparado por botón accesible en español, manteniendo un único `<h1>` por vista, landmarks claros y regiones `aria-live` centralizadas ("hide inputs visually using the canonical `.visually-hidden` recipe (`clip-path: inset(50%)` with 1px dimensions) — NOT `display: none`").
