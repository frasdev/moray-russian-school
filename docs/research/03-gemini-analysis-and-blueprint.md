# 03 — Auditoría crítica de la investigación y blueprint pedagógico, de producto y técnico

**Documento de análisis y diseño · Proyecto "moray"**  
**Rol:** Revisión científica (SLA), arquitectura pedagógica (ES L1 + FR/EN B1–B2 → Ruso) y arquitectura de producto/ingeniería previa al código.  
**Insumos auditados:** `docs/research/01-sla-science-and-pedagogy.md` (`01`) y `docs/research/02-russian-polyglot-and-resources.md` (`02`).  
**Estado:** Fase de diseño previo a implementación. Ninguna línea de código de aplicación ha sido escrita todavía.

> **Convención tipográfica:** Los ejemplos en ruso incluyen marca de acento tónico con acento agudo combinante (`U+0301`, p. ej. `молоко́`, `за́мок` vs. `замо́к`) salvo en monosílabos inequívocos o palabras con `ё` (siempre tónica en ruso estándar, p. ej. `всё`, `пришёл`). Las transcripciones fonéticas usan AFI entre corchetes `[...]`.

---

## 0. Veredicto ejecutivo

La investigación previa (`01` y `02`) construye una base sólida en ciencia de la SLA y localiza un buen ecosistema de recursos abiertos para el ruso, pero **no puede convertirse en especificación de producto sin una limpieza crítica previa**:

1. **Lo sólido (que debe regir el producto):** el marco de los *Four Strands* de Nation (como presupuesto de equilibrio, no dogma rígido), *Processing Instruction* / *Structured Input* (PI/SI) rompiendo el *First Noun Principle*, la práctica de recuperación espaciada con **FSRS**, el entrenamiento fonético perceptual de alta variabilidad (**HVPT**) temprano, la adquisición de casos por **colocación** en orden empírico y métricas basadas en cobertura léxica, procesamiento morfológico sin pistas posicionales y producción real.
2. **Lo defectuoso en los insumos (que debe corregirse antes de diseñar):**
   - `02` contiene **errores lingüísticos graves** sobre español, francés y ruso (afirma que español y francés carecen de artículo y tienen cópula cero; niega que `/x/` exista en español; clasifica `ж/ш/ц` como pares duros/blandos; invierte la regla del imperativo negativo y el par `о́рган/орга́н`; confunde imperfectivo secundario con `поде́лать`; asigna género al plural de adjetivos; empareja mal `ходи́ть` con `прийти́` y acentúa mal `что́-то`). Si esos errores pasaran al currículo o a la UI, la app enseñaría ruso incorrecto.
   - `01` tiene **dos contradicciones internas importantes**: (a) prescribe **FSRS** en R7 (intervalos adaptativos crecientes) mientras prohíbe los intervalos *expanding* en R8 por una mala extrapolación de Latimier et al. (2021); y (b) describe el español como de "orden rígido" y el DOM español como facilitador en §0 para luego citar a Madariaga et al. (12,04 % de acierto en DOM ruso) demostrando lo contrario.
   - Ambos reportes **chocan entre sí** en marcas de acento (`01` las relega a avanzados, `02` las exige siempre), *shadowing* (temprano con ASR en `02` vs. perceptual HVPT primero en `01`) y peso de Refold/inmersión.
   - La arquitectura técnica propuesta en `02` (Next.js + FastAPI + `pymorphy3` + `ruaccent` + `russtress` + `Stanza` + `faster-whisper` + 3 motores TTS + dumps de 2,5 GB) cae en **sobreingeniería para un MVP personal**: el riesgo número 1 es pasar meses manteniendo un microservicio NLP/ML en vez de estudiar ruso.
3. **La dirección correcta para "moray":** una web app minimalista, **local-first**, con **ETL offline en Python** que precompila un paquete léxico-morfológico limpio y acentuado + audio pre-generado en caché, centrada en 5 módulos de alto retorno: **(1) Laboratorio HVPT + Cirílico**, **(2) Lector/Reproductor graduado con acentos conmutables e inspector morfológico/puente ES-FR-EN**, **(3) Cola contextual `ts-fsrs` con presupuesto anti-deuda**, **(4) Entrenador de *Processing Instruction* para casos y aspecto**, y **(5) Panel de métricas reales**.

---

## 1. Auditoría crítica de la investigación (`01` y `02`)

### 1.1 Hallazgos con respaldo empírico fuerte (pilares no negociables)

Estos hallazgos cuentan con metaanálisis robustos o evidencia convergente específica del ruso y deben gobernar las decisiones de producto:

| Pilar | Evidencia verificada en `01` / `02` | Decisión obligatoria de diseño |
|---|---|---|
| **Efecto de prueba + espaciado real** | Rowland (2014, $g=0.50$; con feedback $g=0.73$; $\ge 1$ día $g=0.69$); Latimier et al. (2021, espaciado vs. masificado $g=0.74\text{–}1.01$); Roediger & Karpicke (2006). | Recuperación activa con pista progresiva (nunca relectura ni reconocimiento pasivo puro) con feedback inmediato cuando el acierto inicial sea bajo. |
| **FSRS sobre algoritmos heurísticos** | `srs-benchmark` (350 M de repasos): FSRS-5/7 supera claramente a HLR, ACT-R y Ebisu en Log Loss, RMSE y AUC; retención objetivo parametrizable. | Usar `ts-fsrs` como único motor de programación de memoria y exponer estabilidad/retención real en lugar de rachas. |
| **Processing Instruction (PI) / Structured Input (SI)** | Shintani (2015, receptivo $d=2.60$, productivo $d=2.03$, superior en adultos); Pouresmaeil & Wang (2026); Comer & deBenedette (2011, específicamente en ruso locativo/destinativo). | Construir ejercicios de casos y aspecto donde **solo** la morfología resuelve el significado (rompiendo el *First Noun Principle*), antes de pedir producción libre. |
| **No-configuracionalidad del ruso y orden de casos** | Artoni & Magnani (SVO solo ~47 % en habla oral nativa; transición posicional → funcional); Cherepovskaia et al. (2022: orden Nom → Loc/Prep → Acus → Gen → Inst → Dat); Kempe & MacWhinney (1998, aprendizaje asociativo guiado por validez de pistas). | Introducir casos de forma incremental, por **colocación verbo/preposición + caso**, y entrenar con orden OVS/OV desde temprano. Prohibir tablas 6×6 como ejercicio. |
| **HVPT para desbloqueo fonético** | Uchihara et al. (2025, 79 estudios, $g=0.67\text{–}0.92$, generalización real a estímulos no entrenados); Yao et al. (2025, $d=0.762$, perceptual > producción); Chrabaszcz et al. (2017, en ruso la calidad vocálica/duración pesan y el tono casi no cuenta). | Incluir entrenamiento perceptual multivoz con pares mínimos (`ы/и`, duras/blandas, ubicación del acento) y audio con reducción vocálica real desde la Fase 0. |
| **Equilibrio de los *Four Strands* y cobertura léxica** | Nation (2020) y Nation & Macalister (2026); Hu & Nation (2000); Webb et al. (2023, incidental $g=1.14$, pero solo 9–18 % por encuentro → requiere volumen); Sangers et al. (2025, lectura extensiva $d=0.41$). | Acotar el estudio deliberado (*language-focused learning*) a $\le 25\%$ una vez superada la Fase 0; calcular cobertura léxica real por texto y separar lectura asistida ($i$ / $i+1$) de práctica de fluidez ($i-1$, 100 % conocido). |
| **Sesgo de métricas y daño de recompensas extrínsecas** | Norris & Ortega (2000) + comentario de Rod Ellis (caída $>50\%$ en *free constructed response*); Deci et al. (1999, recompensas por finalización $d=-0.36$, rendimiento $d=-0.28$, feedback informativo $d=+0.33$); Philpott & Son (2022); Koriat & Bjork (2006). | Cero rachas, cero XP, cero *leaderboards*. Medir comprensión, procesamiento morfológico sin pistas posicionales y producción, no clics de opción múltiple. |
| **Intercalado selectivo (no universal)** | Brunmair & Richter (2019: global $g=0.42$, pero en palabras sueltas el agrupamiento gana con $g=-0.39$); Libersky et al. (2025). | **Intercalar** categorías morfológicas confusas (p. ej. casos que compiten o perfectivo vs. imperfectivo), pero **no** intercalar artificialmente listas de vocabulario heterogéneo. |

---

### 1.2 Afirmaciones débiles, anecdóticas o sobrevaloradas (tratar con cautela)

1. **Refold / Mass Immersion como "el método más adecuado" (`02`, §2.3):** `02` lo etiqueta como el mejor método para el usuario pese a reconocer que su evidencia es **puramente testimonial**, que fue diseñado para japonés (donde el obstáculo dominante es un sistema logográfico de miles de kanji, no la flexión morfológica de casos/aspecto) y que produce dos modos de fallo crónicos: **deuda de Anki** (*review burnout*) y **posposición indefinida del output**. Además, `02` cita un blog personal anónimo (`acquiringrussianthenaturalway`) afirmando que "Anki de recall aporta ~0", lo cual contradice frontalmente los metaanálisis de Rowland (2014) y Roediger & Karpicke (2006). **Veredicto:** adoptar solo sus piezas validadas (input graduado + minado contextual acotado), rechazar el dogma de silencio prolongado y el minado masivo sin tope.
2. **Versión extrema de "cero explicación explícita antes de PI" (`01`, R3):** `01` extrapola VanPatten & Oikkenon (1996) y Pouresmaeil & Wang (2026) —que concluyen que la información explícita (EI) *no es necesaria* para que SI funcione— hasta prohibir explicar antes de practicar. Sin embargo, el propio `01` cita a Norris & Ortega (2000) confirmando la eficacia de la instrucción explícita, y el usuario es un adulto analítico trilingüe. En la práctica, una **micro-nota de 2–3 líneas orientada a forma-significado** (no una lección magistral ni una tabla 6×6) antes o en paralelo al *Structured Input* reduce la frustración y acelera el *noticing* (Schmidt).
3. **Shadowing temprano en semana 1 + ASR como evaluador fonético/aspectual (`02`, §1.2.3, §2.3, §3.3):**
   - `01` (§2.4.3, Whitworth & Rose, 2025; Hamada, 2019) demuestra que el efecto del shadowing en rasgos **segmentales** es inconcluyente y que su valor real es **suprasegmental** (ritmo, entonación, fluidez). Hacer shadowing rápido en semana 1 sin haber entrenado el oído en `ы`, palatalización y reducción vocálica hace que el alumno repita a ciegas con fonemas españoles.
   - Evaluar pronunciación o aspecto con **Whisper (`faster-whisper`) o Web Speech API** (`02`, línea 395) es un **riesgo técnico serio**: los modelos ASR neuronales modernos incorporan un potente decodificador de lenguaje que **autocorrige** errores del aprendiz hacia la forma rusa más probable (falsos positivos: dices mal un caso o una consonante blanda y Whisper escribe la palabra correcta igualmente) o **alucina** ante acentos extranjeros (falsos negativos). Para pronunciación real se necesitaría alineación forzada fonémica (*GOP / Goodness of Pronunciation*), fuera de alcance del MVP.
4. **Cobertura estricta del 98 % desde el primer día (`01`, R2):** Hu & Nation (2000) estudiaron lectores con >2.000 familias de palabras en inglés sin diccionario. Exigir 98 % de cobertura en A0–A1 (cuando el aprendiz conoce 100–400 lemas) haría imposible leer casi cualquier texto con interés real. Además, en ruso el conteo por *word families* del inglés no se traslada 1:1 debido a la riqueza flexiva y prefijal (como el propio `01` reconoce honestamente en §5.3). **Ajuste pragmático:** diferenciar **lectura/escucha asistida** (90–95 % de cobertura de lemas + glosa/audio al clic en A1–A2) de **práctica de fluidez y lectura extensiva libre** ($\ge 98\text{–}100\%$ de cobertura).
5. **Métricas de ingeniería de FSRS mostradas como métricas pedagógicas (`01`, R7 y §4.2):** Log Loss, RMSE (bins) y AUC miden la **calibración estadística del modelo** (solo tienen sentido tras acumular cientos o miles de repasos para evaluar el optimizador). Mostrar "Log Loss: 0.36" en el panel principal del estudiante confunde telemetría del algoritmo con progreso lingüístico.
6. **Cifra atípica de Liu et al. (2025) para gramática (`01`, §1.1):** la tabla reporta `g = 1.973 (n.s.)`, un tamaño del efecto desmesurado pero no significativo (señal clásica de muy pocos estudios con enorme varianza). Conviene no sobreinterpretarla más allá de su conclusión general: las apps gamificadas no demuestran transferencia robusta a gramática ni producción.
7. **Estimación optimista de horas B2 en `02`:** en `02` hay inconsistencia interna: la tabla §2.1.3 estima **750–1.000 h** hasta B2, mientras la tabla curricular §2.4 promete **B2 (ТРКИ-2) en 450–650 h acumuladas**. Dado que el FSI calcula ~1.012 h de clase + ~748 h de autoestudio (= 1.760 h totales) para ILR 3 (~B2+) y que el hispanohablante ahorra en sintaxis/aspecto pero **no** en fonética ni en léxico eslavo profundo, **450–650 h para B2 es irreal**. Una expectativa honesta para este perfil es: **A1 en 100–140 h**, **A2 en 220–300 h**, **B1 en 420–550 h**, y **B2 sólido en 800–1.100 h**.

---

### 1.3 Errores factuales, contradicciones y huecos críticos detectados

#### A. Errores lingüísticos y factuales en `02` (corrección obligatoria antes de diseñar contenidos)

| Ubicación en `02` | Afirmación errónea en `02` | Realidad lingüística verificada |
|---|---|---|
| Líneas 11, 104, 283 | "Tanto el español como el francés carecen de artículo definido" | **Falso.** Español (*el/la/los/las, un/una*), francés (*le/la/les, un/une*) e inglés (*the/a*) **tienen** artículos. El ruso es el que carece de ellos. No hay transferencia positiva de "ausencia". |
| Línea 105 | "Cópula cero en presente (*Он врач*) — el español lo hace de forma nativa (*Habla español*) y el francés (*Il est médecin*) también" | **Falso.** Confunde **sujeto tácito (*pro-drop*)** con **cópula cero**. En español (*Él **es** médico*) y francés (*Il **est** médecin*) la cópula en presente es obligatoria. En ruso no existe en presente (`Он врач`), pero sí en pasado (`Он был врачо́м`) y futuro (`Он бу́дет врачо́м`). |
| Línea 32 | "`/x/` (`х`) no existe en español" | **Falso.** El fonema `/x/` **sí existe** en español estándar (`j`, `g+e/i`: *jamón, gente*). La trampa es puramente **ortográfica** (`Х` cirílica parece `X` latina `[ks]`), no fonémica. Es una ventaja del hispanohablante frente a francófonos y anglófonos. |
| Líneas 30 y 36 | Contradicción sobre reducción vocálica y ritmo silábico | `02` afirma que el español es silábico y a la vez que el alumno "transferirá correctamente la tendencia a reducir vocales átonas". Quien aporta el ancla de reducción vocálica (*stress-timed*, schwa `[ə]`) es el **inglés B1–B2**, mientras que el español genera interferencia negativa. |
| Líneas 33 y 146 | Lista `ж/жь`, `ш/шь`, `ц/ць` como "pares duros/blandos" | **Falso.** En ruso estándar, **`ж`, `ш`, `ц` son SIEMPRE DURAS** (`ь` tras `ж`/`ш` en `мышь`, `чита́ешь` es solo marca morfológica/ortográfica, no palataliza) y **`ч`, `щ`, `й` son SIEMPRE BLANDAS**. |
| Línea 55 | "El infinitivo ruso no marca aspecto... es siempre imperfectivo en forma" | **Falso y autocontradictorio.** Todo infinitivo ruso pertenece inherentemente a un aspecto: `де́лать` (impf.) vs. `сде́лать` (perf.). |
| Línea 57 | Prohibición puntual con imperativo negativo perfectivo (*Не сде́лайте э́того*) | **Invertido/erróneo.** La prohibición estándar (tanto general como puntual) usa el **imperfectivo** (`Не открыва́й окно́!`, `Не де́лайте э́того!`). El imperativo negativo **perfectivo** se reserva casi exclusivamente para **advertencias de actos involuntarios** (`Не забу́дь!` "¡no te olvides!", `Не упади́!` "¡cuidado, no te caigas!"). |
| Línea 59 | "`жени́ться` (solo imperfectivo)"; "`сказа́ть`, `взять` solo perfectivos" | **Impreciso/falso.** `жени́ться` es **biaspectual**; `сказа́ть` y `взять` son las mitades perfectivas de pares supletivos (`говори́ть/сказа́ть`, `брать/взять`), no verbos sin pareja. |
| Línea 61 | "Imperfectivo secundario: `де́лал` → `по-де́лал`" | **Falso.** `поде́лать` es un **perfectivo delimitativo** ("hacer un rato"). El imperfectivo secundario se forma sufijando un verbo prefijado perfectivo con `-(ы)ва-`/`-а-`: `переписа́ть` (perf.) → `перепи́сывать` (impf. sec.); `откры́ть` → `открыва́ть`. |
| Líneas 69 y 176 | Adjetivos en plural con 3 o 4 formas de género | **Falso.** El ruso **neutraliza completamente el género en plural** (`краси́вые дома́ / кни́ги / о́кна`). Solo distingue **animado vs. inanimado** en acusativo plural (`краси́вых друзе́й` vs. `краси́вые дома́`). |
| Líneas 150, 157, 159, 162, 168, 177, 186, 196 | Errores en ejemplos rusos puntuales | • `судья́/суд` y `до́ма/Домна` no son pares mínimos de palatalización (usar `мат/мать`, `брат/брать`, `лук/люк`, `был/бил`).<br>• `о́рган/орга́н` están **invertidos**: `о́рган` = órgano anatómico/estatal; `орга́н` = instrumento musical.<br>• `ко́нус/кону́с` es un mal ejemplo (usar `му́ка/мука́`, `пла́чу/плачу́`, `до́ма/дома́`).<br>• `на воду́` no es el locativo de `вода́` (es `на воде́`); usar `ру́ки` (nom. pl.) vs. `руки́` (gen. sg.) o `узна́ю` vs. `узнаю́`.<br>• En `чита́я кни́гу`, `кни́гу` es **acusativo**, no genitivo.<br>• El perfectivo de `ходи́ть` no es `прийти́` (que es par de `приходи́ть`), sino `сходи́ть`/`походи́ть`.<br>• `что́-то` / `кто́-то` llevan acento en la primera sílaba (`[ˈʂtotə]`), nunca `[ʂtəˈto]`.<br>• Error aritmético en tabla TRKI (línea 259: A2 aparece como 160–200 h acumuladas **y** 160–200 h desde A1) y artefactos de redacción (`Целый vs. vacío`, carácter coreano `일상`). |

#### B. Errores e inconsistencias en `01`

1. **Contradicción R7 (FSRS) vs. R8 ("no expanding"):** En `01` (§2.3.2 y R8), se interpreta Latimier et al. (2021) y Karpicke & Roediger (2007) como prueba contra los intervalos crecientes. Es un error de interpretación metodológica: esos experimentos fijaron un **número constante de repasos en una ventana fija** antes de un examen único (p. ej. días 1-3-6 vs. 3-6-9), donde retrasar el primer repaso aumenta la dificultad deseable inicial. En aprendizaje multianual con **FSRS** (R7), los intervalos **deben crecer exponencialmente** a medida que crece la Estabilidad $S$ del ítem; lo que debemos rescatar de Latimier et al. es simplemente **no programar el primer repaso de un ítem recién aprendido demasiado cerca** (evitar repasar a los 10 segundos y creer que ya está aprendido), no desactivar el crecimiento adaptativo de FSRS.
2. **Tipología errónea de español e inglés:** `01` afirma que el inglés es una lengua silábica (línea 263: falso, el inglés es *stress-timed*) y que el español es de "orden rígido" (líneas 16 y 402: impreciso; el español es significativamente más flexible que inglés/francés, con órdenes VSO/OVS pragmáticos, aunque recurre a clíticos y a la preposición *a*).
3. **Autocontradicción sobre el DOM español:** en §0 (línea 16) dice que el DOM español "hace el DOM ruso más fácil de lo que se suele decir", pero en §3.1 (líneas 348–353) demuestra con Madariaga et al. que los hispanohablantes logran apenas un **12,04 %** de convergencia completa en DOM ruso. **Conclusión real:** el concepto semántico de animacidad es familiar, pero la **realización morfológica** (acusativo animado = genitivo en masc. sg. y en todos los plurales) sigue siendo un punto ciego que requiere práctica explícita.
4. **Imprecisiones menores:** `01` menciona un caso "ablativo" en ruso (línea 328: no existe; son 6 casos canónicos + subcasos marginales como segundo locativo/partitivo) y atribuye en referencias (#67) los textos de **Nick C. Ellis** (University of Michigan, psicolingüística basada en construcciones) a **R. Ellis** (Rod Ellis).

#### C. Contradicciones y riesgos técnicos entre `01` y `02`

| Tema | Postura de `01` | Postura de `02` | Resolución de arquitectura para "moray" |
|---|---|---|---|
| **Marcas de acento (`ударение`)** | Hacking (2016, $n=8$ vs. 8) sugiere que *escribir* tildes al inicio no ayuda; posponer exigencia de producción de acento. | Mostrar acento **siempre** desde el día 1. | **No son incompatibles:** mostrar marcas de acento **conmutables** en el *input* escrito (activas por defecto en palabras nuevas/A0–A2, ocultables en modo fluidez/prueba para evitar dependencia visual) y **no** obligar al principiante a teclear tildes. |
| **Precisión de acentuación y homógrafos** | No aborda NLP técnico. | Propone `ruaccent` (~96–97 % exactitud) + `russtress` (sin contexto). | Un 3–4 % de error significa **9–12 palabras mal acentuadas en un texto de 300 palabras**. Solución: lookup determinista en diccionario para formas inequívocas + `ruaccent` solo en homógrafos/OOV + **revisión/validación fija del corpus curado del MVP** (cero errores de acento en el material base). |
| **Calidad de TTS y SSML** | Exige audio nativo con reducción vocálica real. | Pone `edge-tts` como motor principal en runtime. | `edge-tts` es un endpoint no oficial sin SLA y **sin SSML** (no permite forzar acento en homógrafos y el carácter `U+0301` debe limpiarse antes de sintetizar). Solución: **audio pre-generado y cacheado** (Google Cloud TTS Neural2 con cuota gratis + SSML o Silero v5 con auto-acento integrado), y **audio nativo real** para pares HVPT críticos. |
| **Shadowing y ASR** | HVPT primero; shadowing solo para fluidez/suprasegmental; evidencia segmental inconcluyente. | Shadowing desde semana 1 con `faster-whisper` / Web Speech API. | **HVPT primero (Fase 0)**. Posponer shadowing a frases ya comprendidas y decodificadas (A1 medio / A2). **Fuera del MVP** el ASR como evaluador automático de pronunciación/aspecto por sesgo de autocorrección de Whisper. |
| **Licencias de datasets** | No audita licencias. | Advierte sobre `CC BY-NC` (Zaliznyak, Silero principal, НКРЯ). | Mantener el núcleo de datos en **CC BY-SA / MIT / CC0** (Kaikki, OpenRussian, OpenCorpora, Tatoeba) y aislar cualquier recurso NC únicamente si se confirma uso estrictamente privado. |

---

## 2. Modelo pedagógico personalizado (ES L1 + FR B1–B2 + EN B1–B2 → Ruso)

### 2.1 Mapa de transferencia: qué explotar y qué neutralizar

| Dimensión | Activo desde ES / FR / EN | Interferencia negativa a neutralizar | Estrategia concreta en "moray" |
|---|---|---|---|
| **Fonética consonántica** | **ES:** vibrante múltiple `[r]` (`р`), fricativa velar `[x]` (`х`), pares sorda/sonora.<br>**FR/EN:** fricativa `[z]` (`з`), `[v]` (`в`), `[ʃ]`/`[ʒ]` aproximados. | **ES:** neutralización `b/v` (confunde `б/в`), articulación dental apical en `т/д/н`, inexistencia de palatalización sistemática y de `ы` `[ɨ]`.<br>**ES/FR/EN:** falsos amigos cirílicos (`В, Н, Р, С, У, Х`). | Laboratorio HVPT en Fase 0 enfocado en **exactamente 4 contrastes**: (1) duras vs. blandas (`брат/брать`, `лук/люк`), (2) `ы` vs. `и` (`был/бил`, `мыл/мил`), (3) `б` vs. `в` y ensordecimiento final (`код/кот`), (4) `ш/щ` y `ж/ш` siempre duras. |
| **Prosodia y vocales** | **ES:** 5 vocales base claras para sílabas tónicas.<br>**EN:** intuición de lengua *stress-timed* y vocal neutra schwa `[ə]` en sílabas átonas. | **ES/FR:** ritmo silábico (pronunciar toda `о` átona como `[o]` pleno, destruyendo el *аканье*: `молоко́` `[məɫɐˈko]`, no `*[moloko]`).<br>**FR:** tendencia a acentuar siempre la última sílaba (Ganzha, 2025). | Explicar la reducción vocálica rusa **desde el inglés** (como *photograph / photography*), nunca desde el español. Entrenar identificación auditiva de sílaba tónica en palabras de 2–4 sílabas. |
| **Aspecto verbal** | **ES:** pretérito vs. imperfecto (*leí / leía*).<br>**FR:** *passé composé* vs. *imparfait* (*j'ai lu / je lisais*). Ancla conceptual "evento delimitado vs. proceso/hábito" ya instalada. | Creer que el infinitivo es neutro, olvidar aspecto en **futuro** (`Я бу́ду чита́ть` vs. `Я прочита́ю`), usar perfectivo en **imperativo negativo** (`*Не сде́лайте`), o sobreusar perfectivo en contextos iterativos/negativos (Apresjan, 2024). | Presentar todo verbo de acción como **pareja léxica** (`чита́ть / прочита́ть`). Entrenar 4 zonas de divergencia explícitas en Fase 2: futuro, imperativo negativo (`Не открыва́й!` vs. `Не забу́дь!`), verbos modales/negación e imperfectivos secundarios (`переписа́ть → перепи́сывать`). |
| **Casos, género y orden** | **ES/FR:** género gramatical y concordancia sustantivo–adjetivo; dativo experimentante (*me hace falta / il me faut* ↔ `Мне ну́жно`, `Мне хо́лодно`).<br>**ES:** orden tema-rema flexible. | Aplicar el *First Noun Principle* (creer que el primer sustantivo es sujeto). Fallar en **DOM animado** (`Я ви́жу бра́та` vs. `Я ви́жу стол`). Omitir concordancia neutra (`мо́ре`, `окно́`). Usar verbo *ser* en presente. | Orden empírico de casos (Nom → Prep → Acus → Gen → Inst → Dat). Ejercicios PI con OVS (`Кни́гу купи́л брат`, `Сы́на лю́бит ма́ма`). Colocaciones fijas (`занима́ться + Inst`, `у меня́ нет + Gen`). |
| **Léxico y falsos amigos** | **FR:** capa masiva de galicismos con casi igual significado y acento predecible (`эта́ж`, `тротуа́р`, `портфе́ль`, `пляж`, `кошма́р`, `биле́т`, `бага́ж`, `костю́м`, `экра́н`, `сюже́т`, `абонеме́нт`, `магази́н`).<br>**EN:** capa tecnológica/moderna (`подка́ст`, `онла́йн`, `ко́д`, `интерне́т`, `диза́йн`).<br>**ES/FR/EN:** léxico grecolatino (`физи́ка`, `меха́ника`, `пробле́ма`, `ситуа́ция`). | Falsos amigos semánticos trilingües: `фами́лия` (= apellido, no familia `семья́`), `магази́н` (= tienda como FR *magasin*, no EN *magazine*), `журна́л` (= revista, no periódico `газе́та`), `репети́ция` (= ensayo como FR *répétition*), `актуа́льный` (= vigente como FR *actuel*, no EN *actual*), `дека́да` (= 10 días). | Mostrar en el inspector del lector una etiqueta **"Puente FR/EN/ES"** solo cuando el cognado sea auténtico, y una alerta roja **"Falso amigo"** cuando exista trampa semántica. |

---

### 2.2 Secuencia de adquisición modular (realista y verificable)

#### Fase 0 — Desbloqueo fonético y ortográfico (~15–25 horas | Semanas 1–3)

*Objetivo:* Decodificar el alfabeto cirílico impreso sin fricción, eliminar los falsos amigos visuales y calibrar el oído a la fonología rusa **antes** de acumular vocabulario o intentar lectura rápida/shadowing.

- **Bloque 0.1 — Alfabeto en contexto (nunca letras sueltas):**
  - Grupo 1: verdaderos amigos (`А, К, М, О, Т`).
  - Grupo 2: **falsos amigos visuales** tratados con atención explícita (`В` `[v]`, `Н` `[n]`, `Р` `[r]`, `С` `[s]`, `У` `[u]`, `Х` `[x]`).
  - Grupo 3: letras nuevas y sibilantes (`Б, Г, Д, З, И, Й, Л, П, Ф, Э` + siempre duras `Ж, Ш, Ц` + siempre blandas `Ч, Щ`).
  - Grupo 4: vocales iotizadas (`Я, Е, Ё, Ю` como pares de `А, Э, О, У`), vocal `Ы` `[ɨ]` y signos `Ь / Ъ`.
  - Palabras ancla de lectura inmediata usando galicismos y cognados para dar retorno cognitivo instantáneo (`метро́`, `рестора́н`, `кофе`, `биле́т`, `бага́ж`, `экра́н`, `пляж`, `тротуа́р`).
- **Bloque 0.2 — Laboratorio perceptual HVPT (oído antes que boca):**
  - Pares mínimos grabados por múltiples voces (mínimo 2–4 hablantes distintos, hombre/mujer) con feedback inmediato:
    - Palatalización: `мат / мать`, `брат / брать`, `лук / люк`, `у́гол / у́голь`, `нос / нёс`.
    - Vocal `ы` vs. `и`: `был / бил`, `мыл / мил`, `выть / вить`.
    - Reducción vocálica (*аканье/иканье*) y localización del acento: oír `молоко́`, `хорошо́`, `за́мок / замо́к`, `до́ма / дома́` y marcar en pantalla qué sílaba lleva el acento.
- **Criterio de salida de Fase 0:** $\ge 90\%$ de precisión en lectura de palabras familiares con falsos amigos cirílicos y $\ge 80\text{–}85\%$ en discriminación perceptual HVPT de `ы/и`, palatalización y posición del acento. *(Nota: cursiva manuscrita fuera de esta fase; es opcional y solo si el usuario planea escribir a mano).*

---

#### Fase 1 — A1 funcional (~100–140 horas acumuladas | ~750–900 lemas)

*Objetivo:* Comprender y producir enunciados cotidianos reales, romper la estrategia posicional del español/inglés mediante *Processing Instruction* y consolidar el núcleo de alta frecuencia con marcas de acento.

- **Progresión de casos por orden empírico y función comunicativa (Cherepovskaia et al., 2022):**
  1. **Nominativo** (sujeto, identidad, cópula cero en presente: `Он врач`, género masc./fem./neutro y concordancia básica).
  2. **Preposicional / Locativo** (ubicación y tema: `в Москве́`, `на рабо́те`, `говори́ть о...` — morfológicamente el más regular y muy rentable).
  3. **Acusativo inanimado** (objeto directo básico: `Я чита́ю кни́гу`, `Я ви́жу стол`; dirección con `в/на`: `в магази́н`). *Dejar la animacidad/DOM para el cierre de A1 o inicio de A2 para no sobrecargar.*
  4. **Genitivo de alta frecuencia** (posesión/existencia negada: `У меня́ нет вре́мени`, `из Испа́нии`, cantidades `2–4`, origen).
  5. **Instrumental funcional** (compañía `с дру́гом`, profesión/pasado `Он был врачо́м`, colocaciones `занима́ться спо́ртом`).
  6. **Dativo funcional** (destinatario `дать дру́гу`, edad `Мне три́дцать лет`, construcciones impersonales ancladas en ES/FR: `Мне хо́лодно`, `Мне ну́жно`, `Мне нра́вится`).
- **Processing Instruction (PI) en cada caso:**
  - En cuanto se introduce Acusativo, mezclar frases SVO y OVS donde **solo la desinencia decide quién actúa**: `Кни́гу купи́л брат` ("¿Qué se compró y quién lo compró?"), `Сы́на лю́бит ма́ма` vs. `Ма́му лю́бит сын`.
  - Actividades **referenciales** (verificación factual) + **afectivas** ("¿Cuál de estas frases es verdadera para ti?").
- **Aspecto verbal en Fase 1 (semilla sin sobrecarga):**
  - Introducir el concepto de **pareja léxica** en los 20–30 verbos de mayor frecuencia (`де́лать/сде́лать`, `чита́ть/прочита́ть`, `писа́ть/написа́ть`, `говори́ть/сказа́ть`, `брать/взять`, `покупа́ть/купи́ть`).
  - Contrastar en pasado apoyándose en el puente ES/FR (*leía* = `чита́л` vs. *leí/terminé* = `прочита́л`).
- **Input graduado y fluidez inicial:**
  - 30–50 microhistorias y diálogos de 80–250 palabras con audio nativo/neuronal natural (con reducción vocálica real), acentos visibles por defecto y glosa morfológica al clic.
  - **Producción guiada desde Fase 1 (sin esperar 6 meses):** dictado corto de frases ya vistas, cloze contextual de caso/colocación y respuestas breves escritas/orales de 1–3 frases con marcos conocidos.

---

#### Fase 2 — Puente A2 → B1 (~220–500 horas acumuladas | ~1.300 → 2.500 lemas)

*Objetivo:* Superar el "techo de aula" (Rifkin, 2005), automatizar el sistema aspectual y los verbos de movimiento, pasar a lectura/escucha extensiva real ($\ge 95\%$ de cobertura) y escalar la producción hacia narración conectada.

- **Aspecto verbal completo (atacando las zonas de divergencia ES/FR → Ruso):**
  1. **Telicidad vs. proceso** (Vendler) y sufijos de **imperfectivización secundaria** (`-(ы)ва-`/`-а-`: `переписа́ть → перепи́сывать`, `откры́ть → открыва́ть`).
  2. **Futuro aspectual:** `Я прочита́ю э́ту кни́гу` (lo terminaré) vs. `Я бу́ду чита́ть ка́ждый день` (proceso/hábito).
  3. **Imperativo positivo y negativo:** regla correcta — prohibición estándar con imperfectivo (`Не открыва́й окно́!`), advertencia de accidente con perfectivo (`Не забу́дь ключи́!`, `Не упади́!`).
  4. **Trampas de nivel intermedio (Apresjan, 2024):** usos obligatorios de imperfectivo tras verbos fasales (`нача́ть чита́ть`, `переста́ть кури́ть`), iterativos y contextos negativos donde el aprendiz avanzado suele sobreusar el perfectivo.
- **DOM animado y plural completo:**
  - Contrastes sistemáticos animado vs. inanimado en masculino singular (`Я ви́жу бра́та` vs. `Я ви́жу стол`) y en plural (`Я ви́жу друзе́й` vs. `Я ви́жу дома́`), aprovechando el contraste con la *a* personal española para mostrar qué coincide (semántica) y qué cambia (morfología).
- **Verbos de movimiento (bloque progresivo):**
  - Paso 1: pares básicos sin prefijo — unidireccional (`идти́`, `е́хать`, `лете́ть`) vs. multidireccional (`ходи́ть`, `е́здить`, `лета́ть`) + inceptivo (`пойти́`, `пое́хать`) y viaje redondo (`сходи́ть`, `съе́здить`).
  - Paso 2: 6 prefijos espaciales nucleares (`в-/вы-`, `при-/у-`, `под-/от-`, `пере-`) enseñados como **pares aspectuales reales** (`приходи́ть/прийти́`, `уходи́ть/уйти́`, `выходи́ть/вы́йти`).
- **Input extensivo, minado acotado y salida (*output*):**
  - Subir hacia textos y podcasts graduados de 300–800 palabras (estilo *Russian with Max* / *Comprehensible Russian* / historias graduadas propias) con cobertura $\ge 95\%$ (y relectura/reescucha al 98–100 % para el *fluency strand*).
  - **Sentence mining N+1 con presupuesto:** extraer solo frases donde el usuario comprende el resto y hay 1 lema o colocación nueva de alto valor (tope diario estricto para evitar deuda SRS).
  - **Output y fluidez:** narración breve de 1–2 minutos (escrita u oral) sobre la historia recién leída (*retelling*, excelente para detectar distribución aspectual real según Martelle & Shirai, 2023) + *shadowing* **únicamente** sobre audios ya comprendidos al 100 % para trabajar prosodia y velocidad.

---

## 3. Arquitectura de producto de la web app (minimalista, sin relleno tipo Duolingo)

### 3.1 Principio rector: una mesa de trabajo, no una máquina tragaperras

La interfaz debe parecerse más a un **estudio limpio de lectura, escucha y entrenamiento cognitivo** (estilo Notion/Linear/LingQ minimalista) que a un videojuego móvil. Toda pantalla debe responder a una pregunta pedagógica concreta: *¿qué habilidad real del ruso mejora este bloque y bajo qué strand de Nation cae?*

### 3.2 Bucle diario de estudio (30–60 minutos) alineado con los *Four Strands*

No tiene sentido forzar un 25/25/25/25 rígido desde el día 1 (en Fase 0, sin leer cirílico ni oír `ы`, no existe el *fluency strand* ni el output libre). La app debe usar un **presupuesto adaptable por fase** y un flujo secuencial limpio en cada sesión:

```mermaid
flowchart LR
    A["1. Calentamiento / Recuperación FSRS\n(8-12 min · Language-Focused)"] --> B["2. Foco en Forma: HVPT o PI\n(7-10 min · Language-Focused)"]
    B --> C["3. Input Graduado + Minado acotado\n(12-20 min · Meaning-Focused Input)"]
    C --> D["4. Fluidez + Micro-Output\n(8-15 min · Fluency & Output)"]
```

| Bloque diario | Sesión 30 min | Sesión 60 min | Strand de Nation | Qué ocurre exactamente |
|---|---|---|---|---|
| **1. Cola `ts-fsrs`** | 8 min | 12 min | *Language-focused* | Repaso contextual de tarjetas debidas (cloze de caso/aspecto, audio→significado, producción con pista). Tope estricto de tarjetas nuevas (máx. 8–12/día). |
| **2. Entrenamiento dirigido (HVPT en F0 / PI en F1–F2)** | 6 min | 10 min | *Language-focused* | 1 micro-sesión de 10–15 ítems: pares mínimos auditivos (F0) o *Structured Input* sin pistas posicionales para el caso/aspecto activo (F1–F2). |
| **3. Lector/Reproductor graduado** | 10 min | 23 min | *Meaning-focused input* | Leer + escuchar 1 texto/diálogo con cobertura conocida (90–95 % asistida; $\ge 95\%$ en F2). Clic para inspeccionar morfología y puente ES/FR/EN. Minar máx. 3–5 frases N+1. |
| **4. Fluidez + Micro-Output** | 6 min | 15 min | *Fluency* + *Meaning-focused output* | (a) Reescuchar/releer sin acentos visibles un texto de hace 3–7 días al 100 % de cobertura (con cronómetro opcional de velocidad lectora); (b) 2–4 frases de respuesta/resumen o reconstrucción oral/escrita sobre el texto del día. |

> **Regla de presupuesto:** En Fase 0 el reparto es ~60 % fonética/ortografía + 40 % micro-input con cognados. A partir de Fase 1 avanzada, el panel audita que el tiempo semanal en *Language-focused* (Bloques 1 + 2) **no supere el 30–35 %** (convergiendo hacia el 25 % ideal de Nation conforme crece el volumen de lectura/escucha).

---

### 3.3 Módulos del MVP (Fase 1 de ingeniería — solo lo indispensable)

Cinco módulos bien ejecutados cubren todo el ciclo pedagógico sin inflar el producto:

#### Módulo 1 — Laboratorio Fonético y Ortográfico (Fase 0 + calibración continua)
- **Guía interactiva de cirílico en contexto:** agrupación por transferencia (amigos reales → falsos amigos `В, Н, Р, С, У, Х` → nuevas → vocales parejas + `ь/ъ`), con audio real y palabras puente acentuadas.
- **Motor HVPT (High-Variability Phonetic Training):** sesiones rápidas de 12–15 ensayos de identificación A/B (*¿oíste `брат` o `брать`? ¿`был` o `бил`? ¿en qué sílaba cayó el acento de `молоко́`?*) rotando entre **múltiples voces** y dando feedback visual+auditivo inmediato tras cada ensayo.

#### Módulo 2 — Lector y Reproductor de Input Graduado (núcleo diario)
- **Texto enriquecido con marcas de acento conmutables** (3 modos: *Siempre visibles* / *Solo en palabras nuevas o en aprendizaje* / *Ocultas* para práctica de fluidez).
- **Audio sincronizado por oración:** botón de reproducción continua, bucle de frase individual y control de velocidad (`0.85x / 1.0x / 1.15x` con preservación de tono).
- **Inspector morfológico al clic (popup minimalista):**
  - Forma encontrada (con acento e IPA) + lema canónico.
  - Etiqueta gramatical en lenguaje humano (p. ej. *"Acusativo femenino singular"* o *"Perfectivo, pasado masculino — par de `чита́ть`"*).
  - Glosa breve en español + **badge de puente FR/EN** o **alerta de falso amigo** si aplica.
  - Estado léxico del usuario (*Desconocida / Aprendiendo / Conocida*) — actualizado con 1 clic para recalcular cobertura real.
- **Medidor de cobertura del texto antes de empezar:** muestra p. ej. *"94 % de lemas conocidos · 6 palabras nuevas · Ideal para lectura asistida"*.
- **Botón "Minar esta frase" (1 clic):** envía la oración completa + su clip de audio + el foco morfológico a la cola FSRS (respetando el cupo diario).

#### Módulo 3 — Cola de Recuperación Contextual (`ts-fsrs`)
- **Tres plantillas de tarjeta, todas contextuales (prohibidas las tarjetas palabra↔palabra suelta):**
  1. **Cloze morfológico/colocacional:** `Она́ занима́ется [______] (му́зыка)` + audio posterior + feedback del caso requerido (`му́зыкой` — Instrumental).
  2. **Contraste aspectual en micro-contexto:** elegir o producir la forma correcta (`чита́л` vs. `прочита́л`) según pista temporal/semántica de la frase.
  3. **Comprensión auditiva / frase minada (N+1):** primero suena el audio (con opción de ver texto con/sin acento), el aprendiz recupera significado/forma y califica en escala FSRS de 4 botones (*Again / Hard / Good / Easy*).
- **Motor `ts-fsrs` (v6, FSRS-6/7):** retención objetivo configurable (recomendado `0.88–0.90` por defecto), **límite diario de nuevas tarjetas** y alerta suave si la cola de repasos supera 15 min ("prioriza repasar y leer antes de minar más").
- **Intercalado inteligente en morfología:** cuando hay tarjetas debidas de categorías que se confunden (p. ej. casos cercanos o pares aspectuales), la cola las mezcla entre sí en vez de agruparlas por caso.

#### Módulo 4 — Entrenador de *Processing Instruction* (Casos y Aspecto)
- **Actividades referenciales sin pistas posicionales:** frases diseñadas específicamente para romper el *First Noun Principle* (OVS/OV, tópicos desplazados, animacidad/DOM). Ejemplo:
  - Estímulo (audio + texto): `Ма́му лю́бит сын.` → Pregunta: *¿Quién siente el cariño?* (`El hijo` / `La mamá`).
  - Estímulo aspectual: `Вчера́ ве́чером А́нна чита́ла но́вую кни́гу.` → Pregunta: *¿Sabemos con certeza que terminó el libro?* (`Sí` / `No necesariamente`).
- **Actividades afectivas:** 3–4 frases cortas con la estructura objetivo donde el alumno marca *"Verdadero para mí / Falso para mí"* procesando el significado real.
- **Micro-explicación colapsable (*"¿Por qué?"*):** 3 líneas claras + 2 ejemplos contrastivos + enlace a tabla de referencia de solo consulta. Nunca bloquea ni precede obligatoriamente al ejercicio.

#### Módulo 5 — Panel de Métricas Reales (cero métricas vanidosas)
Cuatro indicadores honestos y accionables:
1. **Cobertura léxica y vocabulario consolidado:** número de lemas con estabilidad FSRS $S \ge 21$ días (y $S \ge 90$ días) + % de cobertura estimada sobre el mínimo léxico TRKI A1 (780), A2 (1.300) y B1 (2.300).
2. **Precisión de procesamiento morfológico (PI):** % de acierto en ítems **sin pistas posicionales** (OVS/OV) y en contraste aspectual/DOM, desglosado por caso.
3. **Fluidez y comprensión real:** palabras por minuto (PPM) en modo fluidez (sin acentos visibles) **solo contabilizadas si se aprueba el chequeo de comprensión** ($\ge 80\text{–}90\%$), más tasa de discriminación HVPT en Fase 0.
4. **Balance de *Four Strands* y salud de memoria:** distribución real de minutos de los últimos 7 días (Input / Output / Language-Focused / Fluency) + retención empírica observada en FSRS (vs. objetivo 90 %).

---

### 3.4 Qué queda fuera del MVP (Fase 2+)

Mantener el MVP pequeño y usable en semanas (no meses) exige aplazar deliberadamente:

- **ASR / Evaluador oral automático (`faster-whisper` / Web Speech API):** alto riesgo de falsos positivos/negativos en fonética y complejidad de infraestructura. En Fase 1, la producción oral se apoya en **grabación local + auto-comparación lado a lado con el audio de referencia** (técnica de bajo coste y cero alucinaciones).
- **Tutor conversacional LLM en vivo / corrección libre de ensayos:** introduce latencia, coste continuo y riesgo de explicaciones gramaticales imprecisas. Evaluar en Fase 2 solo con prompts estrictamente acotados al nivel del alumno.
- **Importador libre de texto arbitrario, YouTube o Netflix:** requiere NLP en vivo (`pymorphy3` + `ruaccent` en servidor) y gestión de derechos/subtítulos. El MVP usa un **corpus curado y preprocesado** de altísima calidad; el importador libre entra en Fase 2 si realmente hace falta.
- **Simulador completo de exámenes TRKI B1/B2** y **escritura cursiva manuscrita**.
- **Optimizador automático de parámetros FSRS** (`@open-spaced-repetition/binding`): FSRS con pesos por defecto ya funciona muy bien; optimizar pesos propios solo aporta beneficio estadístico tras **$\ge 1.000$ repasos reales**.

---

### 3.5 Antipatrones prohibidos explícitamente

1. **Rachas punitivas (*streaks*), corazones/vidas, XP, ligas o medallas** (degradan la motivación intrínseca y empujan al cumplimiento superficial).
2. **Traducción literal palabra-por-palabra descontextualizada** (interrumpe la conexión forma-significado en ruso e induce calcos del español).
3. **Ejercicios de rellenar tablas de declinación aisladas (6×6)** (las tablas existen únicamente como *referencia de consulta* bajo demanda, nunca como drill).
4. **Opción múltiple como única medida de progreso** (infla artificialmente la competencia percibida en $>50\%$ respecto a la producción real).
5. **Audio hiperarticulado "de principiante" sin reducción vocálica** (fosiliza un oído incapaz de entender ruso real).
6. **Texto ruso sin marcas de acento para principiantes sin audio** (induce la memorización permanente de acentos erróneos).
7. **Sentence mining ilimitado sin presupuesto diario** (conduce casi inevitablemente a la "deuda de Anki" y al abandono).

---

## 4. Propuesta de arquitectura técnica y datos (pragmática y mantenible)

### 4.1 Comparativa de opciones arquitectónicas

| Criterio | **Opción A (Recomendada MVP): Local-first TS + ETL offline Python** | Opción B (Propuesta de `02`): Next.js + FastAPI NLP/ML en vivo | Opción C: Full Cloud + APIs (LLM + TTS en vivo) |
|---|---|---|---|
| **Runtime diario** | **Solo 1 runtime** (Web app TypeScript; opcionalmente SQLite local o IndexedDB). | 2 runtimes (Node + Python/FastAPI) + modelos ML cargados en RAM. | Web app + múltiples APIs externas. |
| **Complejidad y mantenimiento** | **Mínima.** El pipeline Python solo corre cuando añades/actualizas corpus o diccionario. | Alta (versionado Python, ONNX/PyTorch, Whisper, latencia de arranque, 1–2 GB RAM). | Media-baja, pero acoplada a red, cuotas y cambios de API. |
| **Exactitud de acentos y morfología** | **Máxima (~100 % en corpus curado):** precomputado con diccionario + `ruaccent` + validación en build. | ~96–97 % en texto libre (3–4 % errores en directo sin revisión). | Variable (LLMs cometen errores sutiles de acento ruso). |
| **Audio (TTS)** | **Pre-generado y cacheado** (archivos `.mp3`/`.opus` estáticos con marcas por frase). Latencia 0 ms y funciona offline. | Síntesis en vivo con `edge-tts` (frágil, sin SLA, sin SSML) o Silero local. | Buena calidad (Google Neural2 / OpenAI), requiere internet. |
| **Análisis de textos externos pegados al vuelo** | No en MVP (se añade fácil luego pasando por el script o levantando un endpoint local). | Sí desde el día 1. | Sí desde el día 1. |
| **Coste mensual** | **$0** (local o hosting estático/barato + capa gratuita Google TTS para pre-generación). | $0 local / $15–30/mes si va a VPS con RAM suficiente. | $0–15/mes según volumen LLM/TTS. |

**Veredicto de ingeniería:** Elegir la **Opción A** para el MVP. Cumple el principio de mínima arquitectura que resuelve el 100 % del problema pedagógico y evita el antipatrón clásico de los proyectos personales de idiomas: pasar 3 meses depurando Docker/FastAPI/Whisper y 0 horas aprendiendo ruso. Si en Fase 2 se desea pegar artículos arbitrarios de internet, el mismo script ETL de Python se envuelve en un endpoint FastAPI de 50 líneas sin cambiar el contrato de datos del frontend.

---

### 4.2 Stack concreto recomendado (MVP)

```mermaid
flowchart TD
    subgraph ETL["Pipeline ETL Offline (Python · solo en build/curación)"]
        D1["Kaikki ruwiktionary\n(formas, acentos, IPA, etimología)"] --> P["scripts/build_db.py\npymorphy3 + ruaccent + validador"]
        D2["OpenRussian + Freq2011 (ruTS)\n(glosas ES, frecuencias, TRKI)"] --> P
        D3["Corpus curado A0-A2\n(JSON/Markdown + ítems PI/HVPT)"] --> P
        P --> OUT1["Base léxica compacta\n(SQLite / JSON particionado ~8-15 MB)"]
        P --> TTS["Pre-generación audio + caché\n(Google Neural2 SSML / Silero v5 / nativos HVPT)"]
        TTS --> OUT2["Assets estáticos de audio\n(.opus/.mp3 + timestamps por frase)"]
    end

    subgraph APP["Web App Local-First (TypeScript)"]
        UI["React + TypeScript (Vite o Next.js)\nLector · HVPT · PI · Cola SRS · Métricas"]
        FSRS["ts-fsrs (v6 · FSRS-6/7)"]
        STORE["Persistencia usuario\n(IndexedDB/Dexie o SQLite local + Export JSON)"]
        UI <--> FSRS
        UI <--> STORE
        OUT1 --> UI
        OUT2 --> UI
    end
```

1. **Frontend / Aplicación:**
   - **TypeScript + React** (con **Vite** si se elige uso 100 % local/estático ultra-ligero, o **Next.js App Router** si se quiere despliegue web + sincronización multi-dispositivo).
   - **`ts-fsrs` (v6.x, licencia MIT):** atención a la nota de `02` — requiere **Node $\ge 24$** en entornos Node modernos y su API v6 (`DefaultScheduler`, `defineScheduler`) rompe con ejemplos antiguos de v4/v5. En navegador funciona directamente como lógica pura de TS.
   - **Persistencia local-first:** **IndexedDB** (vía `Dexie.js`) para estado del usuario (estado léxico por lema, tarjetas FSRS, `revlog`, resultados PI/HVPT, tiempo por *strand*) + **exportación/importación en un archivo JSON de respaldo** (o SQLite en backend ligero si se sincroniza entre PC y móvil).
2. **Pipeline de datos léxicos y NLP (Python offline):**
   - **No cargar los 2,5 GB de Kaikki en la app.** Un script offline (`scripts/build_lexicon.py`) filtra los **10.000 lemas rusos más frecuentes** (cruzando **Freq2011** de Lyashevskaya & Sharoff vía `ruTS` + mínimos léxicos TRKI A1–B2), extrae de **Kaikki** (`ru-extract.jsonl`) sus formas flexionadas con acento, IPA y etimología (etiquetando préstamos del francés/latín/inglés), y cruza traducciones al español desde **OpenRussian** (dumps CC BY-SA).
   - **Resolución segura de acentos y morfología para textos del corpus:**
     1. Tokenización + análisis morfológico con **`pymorphy3`**.
     2. Acentuación y restauración de `ё` en dos niveles: lookup determinista en diccionario de formas inequívocas + **`ruaccent`** para homógrafos contextuales (`за́мок/замо́к`, `до́ма/дома́`, `у́же/уже́`).
     3. El script **marca explícitamente cualquier homógrafo o token de baja confianza** en un reporte de build para validación rápida antes de publicar una lección. Así el corpus A0–A2 tiene **0 % de errores de acento**.
3. **Estrategia de audio (sin depender de APIs no oficiales en vivo):**
   - **Corpus de lectura y tarjetas:** pre-generar archivos `.opus`/`.mp3` (por frase, no solo un bloque gigante, lo que regala sincronización exacta sin necesitar alineación forzada compleja) con **Google Cloud TTS Neural2 (`ru-RU`)** aprovechando su **cuota gratuita de 1 millón de caracteres/mes** (suficiente para generar cientos de horas de corpus A0–B2 a coste $0, con API oficial, soporte SSML y múltiples voces masculinas/femeninas).
   - **Alternativa 100 % local offline:** **Silero v5** (`v5_6_ru`, que incluye auto-acento de homógrafos y 5 voces: `aidar`, `baya`, `kseniya`, `xenia`, `eugene`; nota de licencia: uso personal no comercial por `CC BY-NC 4.0`, o `v5_cis_base` bajo MIT). **Piper** solo como respaldo ultra-ligero.
   - **Laboratorio HVPT (pares mínimos de Fase 0):** priorizar **grabaciones de hablantes nativos reales** (Tatoeba con licencia verificada o grabaciones abiertas de Wiktionary/Wikimedia Commons) combinadas con 3–4 voces distintas para garantizar reducción vocálica y palatalización 100 % auténticas.
   - **Descartar `edge-tts` como dependencia crítica de producción:** se puede usar solo de forma auxiliar en scripts offline si se desea, pero nunca como servicio en vivo del que dependa la app.
4. **Higiene de licencias:**
   - Núcleo limpio reutilizable (CC BY-SA / MIT / CC0): **Kaikki/Wiktionary**, **OpenRussian**, **OpenCorpora**, **Tatoeba**, `pymorphy3`, `ruaccent`, `ts-fsrs`.
   - Evitar acoplar el núcleo a **Zaliznyak** (`CC BY-NC`), **НКРЯ** (no comercial) o **Silero principal** (`CC BY-NC`) salvo que se decida explícitamente que el proyecto será siempre estrictamente privado/no comercial.

---

## 5. Decisiones abiertas para revisar con el usuario antes de programar

Antes de escribir la especificación técnica y la primera línea de código, conviene cerrar estas **7 decisiones concretas**:

1. **¿Cuál es tu punto de partida exacto hoy en ruso?**
   - *Opciones:* (a) Cero absoluto (no leo cirílico todavía); (b) Reconozco el alfabeto despacio, sin vocabulario ni casos; (c) Ya tengo nociones de A1.
   - *Impacto:* Decide si construimos primero el **Módulo 1 completo (Fase 0: Cirílico + HVPT)** o arrancamos directamente en Fase 1 con una calibración fonética breve.

2. **¿Cuánto tiempo realista quieres dedicar al día y cuántos días por semana?**
   - *Opciones:* (a) ~30 min/día (ritmo sostenible de 3–4 h/semana); (b) 45–60 min/día (5–7 h/semana); (c) Variable según la semana.
   - *Impacto:* Calibra el bucle diario por defecto, el cupo máximo de tarjetas nuevas FSRS (para evitar deuda de repasos) y el horizonte realista hacia A1/A2.

3. **¿Dónde y cómo quieres usar la app: solo en tu PC o también desde el móvil?**
   - *Opciones:* (a) **Local-first en PC** (Vite + IndexedDB/SQLite local + export JSON, despliegue cero y máxima simplicidad — *recomendada para arrancar rápido*); (b) **Web desplegada con sincronización** (Next.js + Postgres/SQLite remoto para estudiar en móvil y escritorio).
   - *Impacto:* Define si necesitamos autenticación, backend de sincronización y diseño *mobile-first* desde el día 1.

4. **¿Qué estrategia de audio prefieres para el corpus y el laboratorio HVPT?**
   - *Opciones:* (a) **Pre-generación con Google Cloud TTS Neural2** (capa gratuita oficial de 1 M chars/mes, varias voces, SSML) + audios nativos de Wikimedia/Tatoeba para pares HVPT (*recomendada*); (b) **100 % offline local** con Silero v5 (uso estrictamente personal, licencia `CC BY-NC`); (c) **Incluir enlaces/incrustación** de creadores nativos externos (*Comprehensible Russian*, *Russian with Max*) como catálogo integrado.
   - *Impacto:* Define el pipeline de generación de audio y si necesitas crear una cuenta gratuita de Google Cloud o instalar modelos locales.

5. **¿Qué papel quieres que tengan los LLMs (IA generativa) en tu escuela?**
   - *Opciones:* (a) **MVP 100 % determinista y local en tiempo de estudio** (sin costes recurrentes ni riesgo de errores gramaticales de IA; los LLMs solo podrían ayudarnos *offline* a redactar borradores de historias graduadas que luego validamos con `pymorphy3` + `ruaccent` — *recomendada*); (b) **Integrar API de LLM en la app** para generar explicaciones dinámicas o corregir output abierto desde el MVP.
   - *Impacto:* Determina costes operativos, arquitectura de seguridad/API keys y el diseño del módulo de micro-output.

6. **¿Cómo prefieres nutrir el contenido inicial de lectura/escucha (A0–A2)?**
   - *Opciones:* (a) **Biblioteca inicial curada y validada** dentro del repo (p. ej., 20–30 microhistorias/diálogos progresivos A0–A1 + bancos de ítems PI y HVPT, con 100 % de exactitud de acentos — *recomendada para MVP*); (b) **Añadir desde el MVP un importador de textos propios** (requiere levantar microservicio Python `pymorphy3` + `ruaccent` en local).
   - *Impacto:* Decide si el backend Python es solo un script offline de build o un servicio activo desde la versión 1.

7. **¿Cómo prefieres presentar los puentes trilingües (ES + FR + EN) en la interfaz?**
   - *Opciones:* (a) **Interfaz y glosas principales en español**, mostrando una insignia discreta *"Puente FR / EN"* o *"Falso amigo"* únicamente cuando aporte un ancla real de memoria (*recomendada*); (b) Mostrar glosas simultáneas en español + francés/inglés en todas las palabras.
   - *Impacto:* Evita ruido visual en el lector y define el esquema de la base léxica construida en el ETL.
