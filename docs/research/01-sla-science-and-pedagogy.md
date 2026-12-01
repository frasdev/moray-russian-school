# 01 — Ciencia de la SLA, psicología cognitiva y diseño instruccional para una escuela digital de ruso

**Documento de investigación · Proyecto "moray"**
**Alcance:** estado del arte verificable en Adquisición de Segundas Lenguas (SLA), psicología cognitiva de la memoria y diseño instruccional, aplicado al aprendizaje de **ruso** por un adulto hispanohablante con nivel B1–B2 en dos Lenguas Europeas (francés, inglés).
**Fecha de redacción:** sesión de investigación con búsqueda web vía Exa MCP (2026). Todas las cifras citadas proceden de las fuentes listadas en la §5 y llevan la URL/DOI consultado. Cuando no he podido verificar un dato exacto, lo digo explícitamente en el propio punto y en §5.4.

> **Convenciones.** Los términos técnicos y los títulos de los estudios se conservan en su forma original (inglés/ruso) para que el lector pueda localizarlos. Los nombres de autores, años y títulos son los verificados en la fuente consultada.

---

## 0. Resumen ejecutivo

1. **El problema de Duolingo no es "gamificación" en abstracto, es diseño instruccional superficial.** La evidencia es decidedly mixta (hay estudios con ganancias significativas), pero el patrón que emerge de la revisión sistemática de Shortt et al. (2021) es: actividades repetitivas, sobrecarga de traducción literal, exceso de habilidades receptivas sobre productivas, y una disonancia total entre el progreso que la app mide y el uso real de la lengua.
2. **El marco de diseño correcto es (a) comprehensible input + Processing Instruction/Structured Input, (b) los Cuatro Pilares de Nation en equilibrio 25/25/25/25, (c) recuperación espaciada con FSRS, (d) entrenamiento fonético perceptual, (e) focus on form dentro de input/output significativo.** Cada uno de los cinco pilares tiene metaanálisis con tamaños del efecto medidos.
3. **El ruso no es "ruso con más vocabulario": es una lengua donde la estrategia posicional por defecto del aprendiz (first-noun principle) falla sistemáticamente.** La evidencia de Artoni & Magnani y de Cherepovskaia et al. muestra que el aprendiz marca el caso *por posición* primero y solo después *por función*, y que el orden de adquisición es nominativo → locativo → acusativo → genitivo → instrumental → dativo.
4. **El español tiene ventajas que deben explotarse y una trampa que debe anticiparse.** Ventajas: el español ya tiene preposiciones (análogos de caso), concordancia de género y un sistema de DOM animático/inanimático (lo que hace el DOM ruso más fácil de lo que se suele decir). Trampa: el español es de orden de palabras rígido y rígido-caso, así que el aprendiz transfiere la asociación caso↔posición del español al ruso, donde esa asociación **no existe** (SVo ocurre solo el 47 % de las veces en habla nativa).
5. **Las métricas de verdad son medibles hoy**: cobertura léxica (activa/pasiva) con las listas léxicas mínimas del ТРКИ, umbral de 98 % de cobertura para comprensión no asistida, velocidad de lectura con criterio de comprensión, precisión de marca de caso *sin pistas posicionales*, log-loss/RMSE/AUC de FSRS sobre el historial real de repasos, y fluidez de producción medida en output espontáneo. Rachas, XP y medallas no son ninguno de estas cosas.

---

## 1. Por qué las apps gamificadas fracasan o estancan al aprendiz adulto

### 1.1 Lo que dice la evidencia empírica sobre Duolingo (y apps similares)

**Revisión sistemática de la literatura de Duolingo (2012–2020).** Shortt, Tilak, Kuznetcova, Martens & Akinkuolie (2021) revisaron 367 registros y seleccionaron 35 estudios. Sus hallazgos son certeros para cualquier diseño alternativo:

- La mayoría de la investigación es **centrada en el diseño**, cuantitativa, con **muestras no probabilísticas**. Es decir: se estudia el *producto*, no el *aprendizaje*.
- Los tamaños muestrales de los estudios que miden logro fueron de **1 a 44 participantes** (la excepción es Rachels & Rockinson-Szapkiw, 2018, con n = 167). En la mayoría no se controló el rendimiento previo: "los resultados... son en gran medida debatibles" (Shortt et al., 2021).
- **Loewen et al. (2019)**: tras 34 horas de uso de Duolingo para aprender turco, **solo un participante** alcanzó un nivel de aprobado según los estándares universitarios.
- **Rachels & Rockinson-Szapkiw (2018)** (n = 167, 12 semanas, tercer y cuarto grado, diseño cuasiexperimental con grupo control no equivalente; ANCOVA) y **James & Mayer (2019)** (n = 64, 7 sesiones): sin diferencias significativas frente a las condiciones de control (respectivamente: clase presencial de español L1/L2; una presentación de diapositivas en línea).
- Los propios participantes describen las actividades como "demasiado repetitivas y demasiado dependientes de la traducción y de las habilidades receptivas (escucha y lectura) frente a las productivas (escritura y habla)" (Loewen et al., 2019, citado en Shortt et al., 2021).
- **Dificultad de los usuarios para traducir su propio progreso a uso real de la lengua** (Shortt et al., 2021, citando Loewen et al., 2019).
- Diagnóstico final de los autores: la gamificación "no puede compensar" cuando desaparece el efecto novedad, y siguen vigentes las decisiones de diseño que priorizan *competición sobre colaboración*, *repetición y traducción sobre feedback contextualizado* y *habilidades receptivas pasivas sobre habilidades activas* (Shortt et al., 2021).

**Evidencia cuantitativa de la transferencia a producción.** Liu, Zhang & Dai (2025), metaanálisis de 38 estudios (cuasi)experimentales con 4 102 participantes sobre *mobile games* en aprendizaje de lenguas, halló un efecto global grande (**g = 0.962**, IC 95 % [0.688–1.235]) **pero con una distribución muy desigual**:

| Resultado medido | Tamaño del efecto | Significatividad |
|---|---|---|
| Vocabulario | g = 1.251 | p < .001 |
| Pronunciación | g = 0.619 | p < .001 |
| Mezcla de resultados | g = 0.971 | p < .01 |
| Gramática | g = 1.973 | **n.s.** |
| Habla | g = 0.509 | **n.s.** |
| Lectura | g = −0.106 | **n.s.** |
| Escritura | g = 0.226 | **n.s.** |

*(fuente: Liu, Zhang & Dai, 2025, §4.3.6)*

Esto es exactamente el patrón que el aprendiz adulto experimenta: mejora en reconocimiento de vocabulario y en pronunciación —que es donde las apps invierten el esfuerzo— y **ninguna** mejora significativa en gramática, habla, lectura o escritura, es decir, en las competencias transferibles. Nótese además que el efecto es mayor para L2 que para L1 (g = 1.123 vs. g = 0.354), lo que confirma que el problema no es el medio digital sino el diseño de la tarea.

**Estudio longitudinal con el propio Duolingo.** Sudina & Plonsky (2024) analizaron 287 aprendices de español y francés durante seis meses: el total de minutos de uso se correlacionó con las ganancias **escritas pero no con las orales**; los correlatos más fiables fueron las medidas de **frecuencia y de avance en el currículo**, no el tiempo bruto. Es decir: *dosis* no es lo que predice el progreso; lo que predice el progreso es la **exposición espaciada y estructurada**.

**Evidencia contradictoria (hay que ser honesto).** Smith, Jiang & Peters (2024) evaluaron el curso de español de Duolingo para anglófonos en modo independiente (n = 48, ~27 horas) y encontraron mejoras significativas en todas las medidas (proficiencia general, lectura, escritura, escucha, habla, vocabulario, gramática, pronunciación). Es un contra-dato real. Pero sigue siendo: n = 48, 27 horas, sin grupo control, autorreporte de experiencia positiva correlacionando con el crecimiento — exactamente el patrón metodológico que Shortt et al. (2021) señalan como no concluyente. La conclusión honesta es: **Duolingo produce ganancias pequeñas y reales en vocabulario receptivo; no hay evidencia robusta de que produzca comprensión auditiva, producción espontánea ni dominio gramatical.**

**James & Mayer (2019, online 2018)** — el estudio de referencia sobre el mecanismo psicológico: 64 estudiantes universitarios aprendieron italiano, o jugando a Duolingo o viendo una presentación de diapositivas, durante 7 sesiones. Sin diferencias en logro, pero el grupo de Duolingo lo encontró **más agréable** (d = 0.77), **más atractivo** (d = 1.17), **menos difícil** (d = 0.51) y **más dispuesto a continuar** (d = 1.39). Es la demostración canónica de que la gamificación afecta a la *afectividad y a la intención de permanencia*, no al aprendizaje.

### 1.2 Frases aisladas y descontextualizadas, y escasez de input comprensible prolongado

Nation (2020, «The four strands») establece las condiciones sin las cuales la *strand* de input centrado en el significado **no existe como strand**:

1. Que la mayor parte de lo leído/escuchado sea ya familiar.
2. Que al aprendiz le interese el input y quiera entenderlo.
3. Que solo una **pequeña proporción** de los elementos lingüísticos sea desconocida — en vocabulario, **95–98 % de las palabras en uso** deben estar dentro del conocimiento previo (Hu & Nation, 2000).
4. Que el aprendiz pueda recuperar algo de los elementos desconocidos por pistas de contexto y conocimiento de fondo.
5. Que haya **grandes cantidades** de input.

Y su diagnóstico es demoledor: *"Learning from meaning-focused input is fragile because there are usually only small gains with each meeting with a word [...] Because of this, large quantities of input are needed for this strand to work well."* (Nation, 2007/2020).

La app de frases sueltas invierte exactamente las cinco condiciones: material no familiar (100 % nuevo), sin contexto, sin volumen, sin interés intrínseco, y con una proporción de palabras desconocidas del 100 %.

La evidencia cuantitativa de lo poco que se aprende por	input*con significado* es el metaanálisis de Webb, Uchihara & Yanagisawa (2023) sobre **adquisición léxica incidental** (24 estudios primarios, 29 tamaños del efecto, N = 2 771):

- Efectos globales **g = 1.14** en el postest inmediato y **g = 0.93** en el postest de seguimiento.
- Proporción media de palabras objetivo aprendidas: **9–18 %** (inmediato) y **6–17 %** (diferido).
- Por modo de input: lectura **17 %**, escucha **15 %**, lectura mientras se escucha **13 %**, visionado **7 %** (inmediato) / **5 %** (diferido).
- Para *form recognition*, ~18 % aprendido de inmediato, pero la retención cae a **6 %**.
- Moderador crítico: el condicionamiento **espaciado** (g = 1.51) superó al **masificado** (g = 0.97), y la diferencia se acentuó en el postest diferido (1.71 vs. 0.58; Q = 6.22, p = .013).

Traducción al diseño: el input disperso en frases sueltas tiene el perfil de éxito del peor caso posible — bajo, no espaciado y sin volumen.

### 1.3 La ilusión de competencia

Es un fenómeno documentado en la literatura de memoria, no una retórica:

- **Koriat & Bjork (2006)** describen la **"illusion of competence"** producida por un sesgo de previsión (*foresight bias*): durante el estudio, la respuesta está *presente* (se estudia "¿Cuál es la capital de Bélgica?" + "Bruselas"), mientras que en el test se *solicita*. Esa asimetría hace que el aprendiz se autoevalúe muy por encima de lo que la realidad sostiene, y que el feedback correctivo durante el estudio no compense el sesgo.
- En el contexto de las apps de idioma, el mismo mecanismo opera sobre la **traducción literal**: el ítem "es" = "el" + "correcto" = "se", y la comparación se hace contra la forma L1, no contra el significado. La sensación de "saber la palabra" no se transfiere a "saber usar la palabra".
- **Norris & Ortega (2000)** con su metaanálisis de 49 estudios, y el comentario de Rod Ellis (recogido en *Instructed Second Language Acquisition*), señalan el problema de la métrica: el efecto de la instrucción medida con *selected response* y *constrained constructed response* es enorme, pero **cae a menos de la mitad cuando se mide con *free constructed response***. Es decir: **la mitad de la "competencia" que mide una app es artefacto del formato de la pregunta**. Una app que solo hace multiple-choice está midiendo, por construcción, el extremo más fácil de medir y el menos transferible.

Corolario de diseño: cualquier métrica de progreso que solo mida reconocimiento (correct/incorrect) medirá el input de bajo coste, no el output. Y por eso el bucle de recompensa de Duolingo funciona: la app necesita que el usuario **sienta** que progresa.

### 1.4 Sobrecarga de traducción literal L2↔L1

Evidencia directa:

- Shortt et al. (2021) recogen la crítica de Loewen et al. (2019): actividades "over-reliant on translation"; además, "the usefulness of feedback is limited by lack of grammatical explanations" (Marques-Schafer & da Silva Orlando, 2018, en Shortt et al., 2021).
- El marco de Input Processing de VanPatten explica por qué la traducción literal es activamente dañina: el principio de **Primacy of Meaning** establece que el aprendiz atiende primero al significado y solo después a la forma; la traducción *interrumpe* ese proceso porque desplaza la atención hacia la forma L1 en el momento en que debería construirse la conexión forma–significado en L2. De ahí que el input estructurado (*structured input*) deba construirse para que la comprensión del significado **sea el camino** hacia la forma, y no algo a lo que se acceda después de una traducción.
- Los datos de *adquisición léxica incidental* (Webb et al., 2023) muestran que el input que realmente enseña es el que llega por *comprensión*, no el que llega por *traducción*: la proporción aprendida con lectura (17 %) y escucha (15 %) no es comparable con la de un drill de traducción, que por definición es *language-focused learning* y, según Nation (2020), no debe superar **una cuarta parte** del tiempo total del curso.
- Y para el español como L1 hay un riesgo añadido y específico: el español tiene preposiciones (a/de/en/con/por) y un sistema de doblado de objeto directo/indirecto; el español ↔ ruso es un par de lenguas que se "prestan" mutuamente false friends a nivel sintáctico (§3).

### 1.5 Efectos de la gamificación extrínseca (rachas, XP, leaderboards) sobre motivación y retención

- **Sailer & Homner (2019)**, metaanálisis de la gamificación en aprendizaje: efectos **pequeños** y estables solo en lo cognitivo (**g = .49**, k = 19, N = 1 686); **g = .36** en lo motivacional (k = 16, N = 2 246) y **g = .25** en lo conductual (k = 9, N = 951), y el análisis de subgrupes de alta rigurosidad muestra que los efectos motivacionales y conductuales **son los menos estables**.
- **Deci, Koestner & Ryan (1999)**, metaanálisis de 128 estudios: las recompensas contingentes con la participación (**d = −0.40**), con la finalización (**d = −0.36**) y con el rendimiento (**d = −0.28**) **degradan** la motivación intrínseca de elección libre; los feedback positivos, en cambio, la aumentaban (**d = 0.33** en conducta, **d = 0.31** en interés autoinformado). Traducción directa al diseño de una app: el *streak* es una recompensa contingente con la finalización; el *XP* es contingente con el rendimiento. El feedback informativo es lo único de la lista que tiene efecto positivo.
- **Philpott & Son (2022)**, estudio cuasiexperimental de 14 semanas en un curso EFL con *leaderboard* en una clase y sin él en otra: el rendimiento se elevó hasta el **umbral de recompensa** y se detuvo allí; el uso de puntos, rango y comparación social forzada desplazó la motivación intrínseca hacia una motivación extrínseca anclada externamente, **debilitando** la motivación intrínseca por la lengua.
- **Mogavi, Guo, Zhang, Haq & Hui (2022)** ("When Gamification Spoils Your Learning"): análisis de contenido de nueve años de foros de Duolingo + 15 entrevistas a usuarios internacionales; documenta *gamification misuse* —el usuario se fija en las recompensas, pierde de vista el aprendizaje y desperdicia tiempo— y lo relaciona con patrones de comportamiento compulsivo hacia la recompensa.
- **Zhang & Hasim (2022)**, revisión sistemática de la investigación empírica en EFL/ESL: "Gamification is a double-edged sword [...] for students who are already motivated to learn, gamified learning activities might harm [them]".
- Los estudios de usuario sobre Duolingo publicados en tesis y preprints (p. ej., Wang et al., 2025) describen el patrón que los usuarios nombran: el *streak* funciona como único motivo de uso diario (9 de 12 participantes), pero **7 de esos 9 reportan estrés, culpa o participación superficial** para mantenerlo; y las mecánicas de penalización se asocian a **menor motivación y ansiedadevitable** al equivocarse.

**Conclusión de la §1:** el problema de Duolingo no es la gamificación en sí, sino que (i) sustituye input abundante por ítems descontextualizados, (ii) confunde reconocimiento con producción, (iii) mide con formatos que no transfieren, y (iv) pone una economía de recompensa extrínseca por delante de la retroalimentación formativa. La evidencia muestra que la gamificación **no es el problema**, pero tampoco es la solución: es un acelerador de un diseño que ya es malo.

---

## 2. Pilares científicos con mayor evidencia empírica en SLA para adultos

### 2.1 Input comprensible (*i+1*) y Processing Instruction / Structured Input

#### 2.1.1 Krashen: input comprendido, con sus límites

Krashen (2017, «The case for comprehensible input», *Language Magazine*) sostiene que se aprende cuando se comprende, y que el constructo que compite con el input —la "Skill-Building Hypothesis" (aprender reglas, automatizarlas, corregir errores)— "nunca ha ganado" en las comparaciones con métodos basados en input comprensible.

**Pero el *input* de Krashen no basta por sí solo, y la propia literatura lo matiza:**

- La *Input Hypothesis* "ha sido criticada por ser no testeable — Krashen no ha clarificado cómo operacionalizar *i+1*" (Sangers et al., 2025).
- Yang, Chu & Tseng (2021) (§2.1.1) compararon *graded readers* en nivel *i−1* vs. *i+1* con grupo control: el grupo **i−1 mejoró significativamente en comprensión lectora** (d = 0.93 frente a control), mientras que el grupo *i+1* **no** significativamente. El *i+1* solo mostró su superioridad en **motivación** y autoeficacia.
- Nguyen (2025) («Beyond comprehensible input: a neuro-ecological critique of Krashen's hypothesis in language education») sostiene que *i+1* no describe bien la acquisition adulta.
- Swan (2006, IATEFL Conference Selections, pp. 45–54) — la crítica más lúcida: un curso necesita **input abundante** + **input intensivo** (muestras pequeñas, repetidas, memorizables) + **input analizado** (reglas, ejemplos, listas), y lo mismo en la salida. Swan es explícito: "no attempt is made to specify what learners will learn, only how they will learn" es una actitud "profundamente equivocada"; el curso debe contener los ingredientes que hacen que funcione. Y su tabla final (input/output × abundante/intensivo/analizado) es, de hecho, un mapa de diseño que es compatible con los Cuatro Pilares de Nation y con el Processing Instruction.

**Regla de diseño que se deriva:** *i+1* debe ser un principio de **curación de material**, no un formulario. El input principal (los 4 pilares input/output/fluency) debe estar en *i−1*/*i* (comprensión no asistida ≈ 98 % de cobertura), y el *i+1* se gestiona en el strand de **language-focused learning** con input intensivo, no en el input principal.

#### 2.1.2 VanPatten: Processing Instruction (PI) y Structured Input (SI)

El marco de **Input Processing** (VanPatten, 1996, 2004, 2015) afirma que el obstáculo principal de la adquisición no es la exposición, sino el **procesamiento defectuoso** del input: el aprendiz no establece conexiones forma–significado durante la comprensión en tiempo real.

**Los principios (VanPatten, 1999; Pouresmaeil & Wang, 2026):**

- **Primacy of Meaning Principle (PMP)** — subprincipios: *Primacy of Content Words*; *Lexical Preference*; *Preference for Nonredundancy*; *Meaning before Nonmeaning*.
- **First Noun Principle (FNP)** — los aprendices asignan el rol de agente/sujeto al **primer sustantivo o pronombre** que encuentran; se atenúa por *Lexical Semantics*, *Event Probability* y *Contextual Constraint*.
- **Sentence Location Principle (SLP)** — los elementos en posición inicial se procesan antes que los finales, y estos antes que los mediales.

**Qué es PI.** Intervención centrada en la forma que exige al aprendiz **procesar input estructurado** para promover la conexión forma–significado. Tiene dos elementos: *structured input* (SI) y, opcionalmente, información explícita (EI). Dos tipos de actividades SI: **referenciales** (respuesta factual verificable) y **afectivas** (respuesta personal/opinión).

**La evidencia (es la más sólida de todo el documento):**

| Estudio | Diseño | Hallazgo verificado |
|---|---|---|
| VanPatten & Oikkenon (1996) | 59 sujetos, 3 grupos (PI / solo explicación / solo SI), Español (pronombre objeto y orden de palabras) | Los beneficios se deben a las **actividades de structured input**, *no* a la información explícita |
| Shintani (2015), *Applied Linguistics* 36(3): 306–331, DOI 10.1093/applin/amu067 | Metaanálisis de 42 experimentos en 33 estudios | PI: receptivo **d = 2.60** (k = 42), productivo **d = 2.03** (k = 37); PI > *production-based instruction* en receptivo; PI más eficaz **en adultos** que en adolescentes; y — crítico para el ruso — *"both PI and PB proved more effective in the production tests when the instruction focused on the **meaning primacy principle** than the **first noun principle**, while no differences were found in the receptive tests"* |
| Shintani, Li & Ellis (2013), *Language Learning*, DOI 10.1111/lang.12001 | 35 proyectos en 30 estudios (CBI vs. PBI) | Ambos grandes efectos; la ventaja inicial de CBI "se debe en gran medida al Processing Instruction"; en postest diferido, PBI > CBI en producción |
| DeKeyser & Prieto Botana (2015), *Applied Linguistics* 36(3): 290 | Revisión narrativa | PI favorece comprensión; PB favorece producción; matiz: los efectos dependen de si el comprehension practice es *task-essential* y de si la PB es comunicativa |
| Lee & Benati (2023), *Ampere*, DOI 10.1016/j.amper.2023.100136 | Revisión crítica de PI y SI | — |
| Pouresmaeil & Wang (2026), *Education Sciences* 16(2): 295 | Revisión de 30 años de PI | *"SI is the main causative factor accounting for the effectiveness of PI"*; la información explícita "no es necesaria ni rutinariamente beneficiosa"; añadir feedback correctivo o realzamiento visual/auditivo durante SI no aporta beneficios adicionales |

**Por qué la *Structured Input* es crucial en una lengua con morfología de casos y orden libre:**

1. La estrategia por defecto (FNP: "el primer sustantivo es el sujeto") solo es fiable cuando la forma es **posicionalmente predecible**. En ruso **no lo es**: el orden canónico SVo aparece **solo en el 47 %** de la producción oral nativa (Timberlake, 2004, citado en Artoni & Magnani), de modo que "case-marked GFs are not positionally predictable" (Artoni & Magnani).
2. En consecuencia, el Processing Instruction con *meaning primacy* (no con *first noun*) es lo que permite al aprendiz construir el mapa caso→función→constituyente **independientemente del orden**. Shintani (2015) muestra empíricamente que las tareas PI diseñadas bajo *meaning primacy* rinden más en producción que las diseñadas bajo *first noun*.
3. El modelo predictivo del procesamiento es coherente con la evidencia de Artoni & Magnani (§3.1): el aprendiz empieza marcando *por posición* (noM preverbal, no-noM postverbal) y solo más tarde puede "assign case to GFs irrespectively of position" (Traducción de Artoni & Magnani: "solo cuando los aprendices pueden activar los recursos morfológicos del S-procedure pueden liberar la rigidez de las restricciones de orden canónico").

**Consecuencias de diseño para el ruso (específicas):**
- Todas las actividades de PI sobre casos deben construirse sobre **significado**, nunca sobre posición: pedir "¿quién hizo qué?" sobre una frase con el sujeto pospuesto, con topicalización, con dativo en posición no canónica.
- La EI (explicación de reglas) es **accesible pero no necesaria**: sirve para acelerar el criterio en estructuras con conexiones forma–significado poco transparentes (caso instrumental y preposicional), no para reemplazar el trabajo de procesamiento.
- El ciclo PI debe preceder a la producción: input estructurado primero (el aprendiz *procesa*), output después (el aprendiz *nota la brecha*).

### 2.2 Los Cuatro Pilares (*Four Strands*) de Paul Nation

**El principio (Nation, 2020, «The four strands», DOI 10.26686/wgtn.12552167; cap. 4 en Nation, 2007):** *"A course should include a roughly even balance of meaning-focused input, meaning focused output, language-focused learning, and fluency development activities that cover the same language features."* Cada strand ≈ **25 %** del tiempo del curso.

| Strand | Contenido | Condiciones de existencia |
|---|---|---|
| **Meaning-focused input** (25 %) | Escuchar y leer para comprender | Material familiar; interés real; **95–98 % de cobertura léxica**; recuperación por pistas de contexto; **grandes cantidades** de input |
| **Meaning-focused output** (25 %) | Hablar y escribir para comunicar | Material familiar; el objetivo es transmitir el mensaje; pocos elementos desconocidos; estrategias de comunicación/diccionario para rellenar huecos; muchas oportunidades |
| **Language-focused learning** (25 %) | Estudio deliberado de pronunciación, ortografía, vocabulario, gramática, discurso | Atención deliberada; procesamiento profundo; **oportunidades de atención espaciada y repetida**; rasgos (*features*) simples y no dependientes de conocimiento que el aprendiz todavía no tiene; y que los rasgos estudiados **aparezcan a menudo en los otros tres strands**. No debe superar **un cuarto** del tiempo |
| **Fluency development** (25 %) | Rapidez y fluidez sobre lo ya conocido | **100 % de cobertura léxica**; foco en el mensaje; **presión para ir más rápido**; gran cantidad de práctica; sin elementos desconocidos |

**Evidencia de la cobertura léxica:**

- **Hu & Nation (2000)** — texto narrativo de 633 palabras, cuatro versiones con 100 %, 95 %, 90 % y 80 % de cobertura; sujetos no nativos con vocabulario por encima de las 2 000 palabras más frecuentes. Resultado: con 80 % **nadie** logró comprensión adecuada; con 90 % solo una minoría; con 95 % "unos pocos más" pero aún minoría; con 100 % la mayoría. El modelo de regresión muestra que **se necesita 98 % de cobertura** (1 palabra desconocida de cada 50) para que la mayoría alcance comprensión adecuada. Además: "the density of unknown words strongly influences their impression of text difficulty" — es decir, el aprendiz **siente** correctamente la dificultad, y una app que oculta esa dificultad genera una falsa sensación de dominio.
- **Nation (2006)** («How large a vocabulary is needed for reading and listening?», DOI 10.26686/wgtn.12552221): si se necesita 98 % de cobertura, hacen falta **8 000–9 000 word families** para comprensión escrita y **6 000–7 000** para la oral.
- **Laufer & Ravenhorst-Kalovski (2010)**, *Reading in a Foreign Language* 22(1): 15–30: dos umbrales — **óptimo**: 8 000 word families → 98 % de cobertura, predictivo de independencia funcional en lectura; **mínimo**: 4 000–5 000 word families → 95 %, que permite leer con guía y conduce a lectura independiente tras 56 horas.

**Evidencia de la adquisición incidental:** ver §1.2 (Webb, Uchihara & Yanagisawa, 2023), más:

- **de Vos, Schriefers, Nivard & Lemhöfer (2018)**, *Language Learning*, DOI 10.1111/lang.12296: 105 tamaños del efecto, 32 estudios, N = 1 964; **g = 1.05** para aprendizaje incidental desde input hablado; **adultos > niños**; **tareas interactivas > no interactivas**; **reconocimiento > recuerdo**.
- **Yanagisawa & Webb (2021)**, *Language Learning*, DOI 10.1111/lang.12444: 398 tamaños del efecto, 42 estudios, N = 4 628; el *Involvement Load Hypothesis* (ILH) explica el **15.0 %** de la varianza en postest inmediato y el **5.1 %** en diferido; la **evaluación** aporta más que el **need**, y el *search* no aporta nada.
- **Sangers, van der Sande, Welie, Dobber & van Steensel (2025)**, *Educational Psychology Review*, DOI 10.1007/s10648-025-10068-6: 73 estudios, 82 intervenciones; **d = 0.41** global, con efectos positivos en todos los dominios (comprensión lectora, vocabulario, decodificación/fluidez, motivación, escritura, competencia oral, competencia general). Moderadores: **limitar la elección del texto** y **alguna forma de accountability** aumentan el efecto.
- **Nakanishi (2015)**, *TESOL Quarterly*, DOI 10.1002/tesq.157: pre-post **d = 0.71**; grupo control **d = 0.46**.
- **Jeon & Day (2016)**: 51 contrastes experimentales-vs-control (**d = 0.57**) y 20 pre-post (**d = 0.79**); **mayor efecto en adultos** que en niños y adolescentes.

**La versión actualizada que más directamente sirve al diseño:** Nation & Macalister (2026), «Revisiting the Four Strands», *International Journal of TESOL Studies* 8(1): 216–223, DOI 10.58304/ijts.260715 — las condiciones del *language-focused learning* ahora se enuncian explícitamente como "el uso de procesos como la **recuperación espaciada y repetida**, la **variación**, los **mnemotécnicos** y el **conocimiento metacognitivo**". Es decir: la integración de la ciencia de la memoria (§2.3) **dentro** del framework de Nation, no como añadido.

### 2.3 Ciencia de la memoria aplicada

#### 2.3.1 Efecto de prueba / práctica de recuperación (*retrieval practice*)

- **Roediger & Karpicke (2006)**, *Psychological Science* 17(3): 249–255, DOI 10.1111/j.1467-9280.2006.01693.x: dos experimentos con prosa; a los 5 minutos **repetir el estudio** mejoraba el recuerdo, pero a los 2 días y a la 1 semana **la prueba previa producía una retención sustancialmente mayor** que el estudio repetido — *"even though repeated studying increased students' confidence in their ability to remember the material."* Esto es el efecto de prueba en estado puro y la forma más directa de la ilusión de competencia.
- **Rowland (2014)**, «The effect of testing versus restudy on retention: A meta-analytic review of the testing effect», *Psychological Bulletin* 140(6): 1432–1463, DOI 10.1037/a0037559: 159 tamaños del efecto de 61 estudios (1975–2013). Media ponderada **g = 0.50** (IC 95 % [0.42–0.58]); **g = 0.69** con intervalos de retención ≥ 1 día vs. **g = 0.41** por debajo de 1 día; **g = 0.73 con feedback** vs. **g = 0.39 sin**; **recuerdo con pista g = 0.61** vs. **reconocimiento g = 0.29**; y — dato crítico de diseño — *"with no feedback and initial test performance of 50 % or below, the effect was about zero (g = 0.03)"*. Publicación: publicados 0.58 vs. no publicados 0.25 (sesgo de publicación; Rowland advierte cautela).
- **Bjork & Kroll**, «Desirable difficulties in vocabulary learning» (PMC4888598): "retrieving targeted information can create retrieval-induced forgetting"; y la lista canónica de manipulaciones "deseables": variación de condiciones, distribución del estudio, usar tests en lugar de presentaciones, **reducir el feedback**, e **interferencia contextual** (intercalar en lugar de agrupar).

**Directriz de diseño derivada, que es contraintuitiva y verificable:**
1. La práctica debe ser **recuperación** (producir la respuesta), no reconocimiento (reconocerla).
2. La recuperación inicial debe tener **éxito alto** (>50 %), o el feedback debe ser inmediato — si no, el efecto es ~0.
3. La separación temporal entre repeticiones debe ser **real**; el beneficio crece con el retraso (≥1 día).
4. El **recall con pista** (p. ej., dar la primera letra, el marco gramatical, o el contexto) es más eficiente que el reconocimiento, pero no sustituye a la producción libre: hay que escalar hacia ella.
5. Hay que **reducir el feedback** en las repeticiones tardías para que la dificultad siga siendo "deseable".

#### 2.3.2 Dificultades deseables e intercalado (*interleaving*)

- **Brunmair & Richter (2019)**, «Similarity matters: A meta-analysis of interleaved learning and its moderators», *Psychological Bulletin* (PubMed 31556629): 59 estudios, 238 tamaños del efecto, 158 muestras. Efecto global moderado del intercalado **g = 0.42**. Moderadores: fuerte con pinturas (g = 0.67), pequeño con tareas matemáticas (g = 0.34), ambiguo con textos expositivos, y — **dato crítico, y conviene ser honestos al respecto** — **ventaja del agrupamiento (blocking) con palabras: g = −0.39**. Los autores concluyen que el intercalado "should be used with caution in certain conditions, especially for expository texts and words".
- **Libersky, Sobus, Slawny & Kaushanskaya (2025)**, «The effects of interleaving and rest on L2 vocabulary learning», *Studies in Second Language Acquisition*, DOI 10.1177/02676583251338768: adultos anglófonos aprendieron vocabulario en alemán o polaco; el experimento 1 mostró **beneficio del intercalado**; el experimento 2 (con un descanso a mitad) anuló la diferencia. Interpretación de los autores: el efecto del intercalado "may stem from a spacing effect".
- **Karpicke & Roediger (2007)**, «Expanding retrieval practice promotes short-term retention, but equally spaced retrieval enhances long-term retention» (Purdue Learning Lab PDF): el *expanding* (0-1-5-9) gana a corto plazo; el **igualmente espaciado** gana a los 2 días. "The important factor for promoting long-term retention is delaying initial retrieval to make it more difficult."
- **Latimier, Peyre & Ramus (2021)**, «A Meta-Analytic Review of the Benefit of Spacing out Retrieval Practice Episodes on Retention», *Educational Psychology Review* 33: 959–987, DOI 10.1007/s10648-020-09572-8: 29 estudios. Subconjunto 1 (espaciado vs. masificado): **g = 1.01** (IC 95 % [0.68–1.34]) con regresión robusta de varianza; tras trim-and-fill por sesgo de publicación, **g = 0.74** (IC [0.55–0.91]). Subconjunto 2 (**expanding vs. uniforme**): **g = 0.034** (IC [−0.10–0.17], p = 0.59), sin heterogeneidad. Conclusión literal de los autores: "these results support the advantage of spacing out the retrieval practice episodes [...] but do **not** support the widely held belief that inter-retrieval intervals should be progressively increased until a retention test."
- **Mettler, Massey & Kellman (2018)**, «A Comparison of Adaptive and Fixed Schedules of Practice» (PMC6028005): el espaciado **adaptativo** (ARTS: se basa en el tiempo de respuesta y la precisión) superó a los esquemas fijos de espaciado creciente y uniforme en las pruebas inmediatas y diferidas; la ventaja no se explicaba por el esquema de espaciado sino por la **adaptación al elemento y al aprendiz**.

**Lectura integrada para el diseño (no contradictoria):** el intercalado funciona cuando el material es **similar entre categorías pero distinto dentro de cada categoría** (es el caso de confusiones morfológicas del ruso: instrumental vs. preposicional, genitivo vs. acusativo en sustantivos inanimados, imperfectivo vs. perfectivo), pero **puede perjudicar en vocabulario de palabras**, donde el agrupamiento resulta incluso superior. Y el "expandir intervalos" **no** está soportado por la evidencia; lo que está soportado es (a) espaciar de verdad, (b) adaptar.

#### 2.3.3 Repetición espaciada moderna: **FSRS** frente a SM-2

**Modelos subyacentes.** FSRS (*Free Spaced Repetition Scheduler*, Jarrett Ye / MaiMemo) se apoya en el **DHP model** (variante del modelo de tres componentes de la memoria de Wixted–Wickelgren / DSR):

- **Retrievability (R)**: probabilidad de recuperar un ítem en un momento dado; depende del tiempo transcurrido y de la **Stability (S)**.
- **Stability (S)**: en FSRS-6 y anteriores, el tiempo (en días) que tarda R en caer de 100 % a 90 %. En **FSRS-7** se desdobla en **S_long** y **S_short**, y ese tiempo (S90) se calcula aparte.
- **Difficulty (D)**: complejidad inherente del ítem; determina con qué rapidez crece la estabilidad tras cada repaso.
- El "memory state" es individual por tarjeta; FSRS estima D y S con **machine learning** sobre el historial de repasos del usuario (FSRS-7: 34 parámetros, 11 de ellos controlan la forma de la curva del olvido).

**La comparación cuantitativa real** (open-spaced-repetition/srs-benchmark README, consultado): 9 999 colecciones de Anki, **349 923 850 repasos** evaluados (sin repasos del mismo día), métricas Log Loss, RMSE (bins) y AUC:

| Algoritmo | Log Loss ↓ | RMSE (bins) ↓ | AUC ↑ |
|---|---|---|---|
| FSRS-7 (con parámetros optimizados) | 0.3401 ± 0.0043 | 0.0634 ± 0.0011 | 0.7167 ± 0.0022 |
| FSRS-7 (parámetros por defecto) | 0.3620 ± 0.0045 | 0.0910 ± 0.0014 | 0.7029 ± 0.0022 |
| FSRS-5 | 0.3561 ± 0.0044 | 0.0742 ± 0.0012 | 0.7010 ± 0.0023 |
| HLR (Settles & Meeder) | 0.4694 ± 0.0074 | 0.1275 ± 0.0019 | 0.6369 ± 0.0026 |
| ACT-R | 0.4033 ± 0.0056 | 0.1074 ± 0.0019 | 0.5225 ± 0.0035 |
| Ebisu v2 | 0.4989 ± 0.0078 | 0.1627 ± 0.0022 | 0.6051 ± 0.0028 |
| RWKV-Instant (red neuronal) | 0.2773 ± 0.0036 | 0.02502 ± 0.00038 | 0.8329 ± 0.0018 |

FSRS-7 mejora claramente a HLR, ACT-R y Ebisu en las tres métricas, y es solo superado por modelos neuronales (RWKV) con 2.7 millones de parámetros. El usuario puede fijar una **retención objetivo** (rango recomendado 70–97 %); mayor retención → más repasos diarios.

> **Límite explícito / no verificado:** la versión **actual** del `srs-benchmark` **ya no incluye SM-2** en sus tablas (las versiones antiguas sí lo incluían). Las cifras de SM-2 que circulan en blogs (p. ej., log loss 0.72, RMSE 0.203, AUC 0.603) proceden de **resúmenes de terceros**, no del README actual que he leído; por tanto las marco como *no verificadas en fuente primaria en esta sesión*. Lo que **sí** está verificado en fuente primaria es que FSRS (v5/v6/v7) domina en log loss, RMSE (bins) y AUC a los algoritmos clásicos de la Scheduling (HLR, ACT-R, Ebisu, FSRS v1–v4) sobre 350 millones de repasos reales.

**El antecedente que hizo esto posible para el aprendizaje de lenguas:** Settles & Meeder (2016), «A Trainable Spaced Repetition Model for Language Learning», *ACL Anthology* P16-1174, sobre datos reales de Duolingo (12,9 millones de trazas de sesión): el modelo **Half-Life Regression (HLR)** obtuvo MAE 0.128 frente a 0.235 de **Leitner** (el algoritmo que Duolingo usaba en producción en ese momento), es decir **al menos un 45 % de reducción de MAE**, y es el único modelo con correlación de half-life positiva (CORh = 0.201). La idea central: la **vida media** (half-life) de un ítem se aprende de las características del ítem y del historial del estudiante, y se usa para planificar la revisión. Este es el modelo conceptual que FSRS generaliza (S, D, R en lugar de un único h).

**Por qué esto importa para una "escuela" y no solo para un mazo de tarjetas de repaso (*flashcards*):** FSRS da un modelo **calibrado** de retención por ítem, lo que permite (a) detectar ítems "en riesgo" antes de que se pierdan, (b) **descartar** ítems ya consolidados (liberando tiempo para input/output), y (c) reportar al aprendiz una métrica honesta: "probabilidad de recuerdo" y "vida media", no "racha".

### 2.4 Adquisición fonológica y percepción auditiva en adultos

#### 2.4.1 HVPT

- **Uchihara, Karas & Thomson (2025)**, «High-variability phonetic training (HVPT): A meta-analysis of L2 perceptual training studies», *Studies in Second Language Acquisition* (Cambridge Core, publicado en línea 4 jun. 2025): **79 estudios**, 99 grupos experimentales (comparación pre-post) y 35 con grupo control. Efecto pre-post **g = 1.02** (k = 99); tras *leave-one-out* **g = 0.92** (IC 95 % [.83, 1.00], k = 96); con corrección por sesgo de publicación (Egger t(94) = 8.36, p < .001; trim-and-fill) baja a **g = 0.71**. Control vs. grupo control: **g = 0.67** (IC [.55, .79]), con heterogeneidad baja (I² = 9.8 %). La mejora media fue **14.12 %** en estímulos entrenados y **12.96 %** en estímulos no entrenados → **generalización a estímulos nuevos**. La edad media de los participantes al test fue **21.4 años** (rango 7.9–38.8) — es decir, la evidencia es directamente relevante para adultos. La HVPT se define por tres rasgos: **variabilidad de hablante**, **variabilidad de contexto fonético** y **feedback trial-by-trial**.
- **Uchihara, Karas & Thomson (2024)**, *Applied Psycholinguistics*: metaanálisis de la conexión percepción–producción (31 estudios): ganancias de producción **+10.50 %** en ítems entrenados y **+4.50 %** en no entrenados; **g = 0.49** (within) y **g = 0.66** (between). La retención de producción es **débil**: g = 0.26 a los ~1.4 meses (p = .053). Correlación percepción–producción **negligible a nivel de participante**, moderada a nivel de estudio.
- **Yao, He, Chen & Zhu (2025)**, *Journal of Speech, Language, and Hearing Research*, DOI 10.1044/2024_JSLHR-24-00432: 65 estudios, **2 793 aprendices**, 223 tamaños del efecto: entrenamiento fonético **d = 0.762**; el entrenamiento **perceptual** supera al de producción y al combinado; mejora mayor en percepción que en producción.
- **Lee, Jang & Plonsky (2015)**, «Effectiveness of Second Language Pronunciation Instruction: A Meta-Analysis», *Applied Linguistics* 36(3): 345–366: 86 estudios únicos.

**Conclusión honesta:** la HVPT es la intervención con evidencia más fuerte para la **percepción** del input en L2, con generalización real; su traslación a producción es más pequeña y se atenúa con el tiempo. Por tanto: es la herramienta para **desbloquear la comprensión auditiva**, no para producir hablantes nativos.

#### 2.4.2 Memoria de trabajo / bucle fonológico

- **Papagno, Valentine & Baddeley (1991)**, «Phonological short-term memory and foreign-language vocabulary learning», *Journal of Memory and Language* 30(3): 331–347, DOI 10.1016/0749-596X(91)90040-Q: la **supresión articulatoria** (que bloquea el bucle fonológico) **disrumpe** el aprendizaje de vocabulario ruso por sujetos italianos, pero no el de pares asociativos en L1; los experimentos con sujetos ingleses replicaron el efecto cuando el material era poco asociado semánticamente (CVC-CVC, finsés). Conclusión: "el bucle fonológico se usa en la adquisición de vocabulario de lengua extranjera, pero puede ser evitado si el material permite crear asociaciones semánticas".
- **Martin & Ellis (2012)**, *Studies in Second Language Acquisition* 34(3): 379–413: en una lengua artificial, **PSTM y WM tienen efectos independientes** sobre el aprendizaje de vocabulario L2 y de gramática L2, algunos **mediados** por vocabulario y otros **directos**.
- **Kurokawa (2026)**, «Revisiting the effects of phonological short-term memory on second language vocabulary acquisition: A meta-analysis», *ITL* (John Benjamins; publicado en línea 20 ene. 2026): 52 tamaños del efecto de 18 estudios; **r = .31** (pequeño-medio); el **tipo de prueba** es moderador significativo (repetición de palabras/no-palabras > *digit span*); el contexto importa más (mayor influencia en aprendizaje **intencional** que incidental).
- **Karousou & Nerantzaki (2020/2022)**, *SSLA*, DOI 10.1177/0267658319898514: entrenamiento de memoria fonológica (33 sesiones de 15 min en 12 semanas, n = 50 experimental vs. 47 control) → **ganancias en vocabulario L2 productivo** (no receptivo) y evidencia de **entrenabilidad** de la PM.

**Implicación para un aprendiz hispanohablante:** el español y el francés y el inglés son todos lenguas **sílábicas** (el español es puramente silábico; el inglés tiene estructura silábica compleja; el francés es silábico). El objetivo fonético del ruso es más "agudo" (con reducción vocálica en tres etapas) y la **longitud de palabra** es la clave. La literatura muestra que la dificultad con palabras largas y la percepción del acento se asocian con **la ausencia de reducción vocálica** (Stinchkum, 2025: "the absence of vowel reduction – especially the full realization of the vowel /o/ – plays a key role in how learners perceive stress"). Consecuencia de diseño: **el input auditivo en ruso debe incluir reducción vocálica real y no reducciones "de principiante"**, o el aprendiz nunca logra internalizar la prosodia.

#### 2.4.3 *Shadowing* y entrenamiento auditivo

- **Whitworth & Rose (2025)**, «A Systematic Review of Research on the use of Shadowing for Second Language Pronunciation Teaching» (Taylor & Francis, DOI 10.1080/29984475.2025.2546827; pp. 239–269): **44 estudios**, seis bases de datos, síntesis narrativa. Conclusiones: el *shadowing* puede mejorar **comprensibility, intelligibility y accentedness**, y ciertos aspectos del control **suprasegmental** (fluidez, prosodia); en el control **segmental** los resultados son **inconcluyentes**. Advertencias metodológicas explícitas del propio artículo: exceso de dependencia de tareas de habla controlada, y falta de conexión entre medición acústica y juicio de oyentes reales. Valoraciones del alumnado: interesante, agradable y eficaz.
- **Hamada (2019)**, «Shadowing: What is It? How to Use It. Where Will It Go?», *Language Teaching Research*, DOI 10.1177/0033688218771380: el *shadowing* se ha introducido en la enseñanza de lenguas extranjeras en los años 90; su efecto sobre la comprensión auditiva está reconocido; su efecto sobre la pronunciación **sigue sin estar claro**.
- **Hamada (2018)**, «Shadowing for Pronunciation Development: Haptic-Shadowing and IPA-Shadowing», *Asia Pacific Journal of Language Teaching*, DOI 10.18823/asiatefl.2018.15.1.11.167: 58 estudiantes, 15 clases; *haptic-shadowing* mejoró en las tres dimensiones (comprensibility, segmentales, suprasegmentales), *IPA-shadowing* en dos; efectos grandes en comprensibility y segmentales, medianos en suprasegmentales.

**Postura de diseño honesta:** el *shadowing* es una técnica de **alto valor operacional, evidencia moderada** (segmental: inconcluyente; suprasegmental y comprensibility: favorable). Debe usarse como **práctica de fluidez y de output** (integrándola en el strand de *meaning-focused output*), no como el motor principal del entrenamiento fonético, que debe ser la HVPT.

#### 2.4.4 Por qué la percepción fonémica temprana acelera todo lo demás

La cadena de evidencia:
1. **HVPT produce aprendizaje perceptual real y con generalización** (Uchihara et al., 2025: 14.12 % vs. 12.96 % en estímulos no entrenados). Es, por tanto, una intervención de alta eficiencia y bajo coste.
2. **El entrenamiento fonético tiene un efecto grande en la competencia fonética global** (Yao et al., 2025: d = 0.762 sobre 2 793 aprendices).
3. **La comprensión lectora y la comprensión oral dependen del reconocimiento rápido de palabras**, que es un problema de decodificación perceptual: la reducción vocálica y la prominencia silábica son la "ortografía" del habla rusa.
4. **El input que da resultado es el input con significado** (Webb et al., 2023), y para *comprender* el input oral hay que *oír* las palabras. Si el sistema perceptual no resuelve la palabra, el input no se convierte en intake (Krashen) ni en fuente de aprendizaje incidental.
5. **El movimiento es asimétrico**: de la percepción a la producción hay poco recorrido (Uchihara et al., 2024), pero al revés también poco. La percepción es la puerta de entrada y también la salida (comprensión).

### 2.5 Focus on Form, *Noticing Hypothesis*, *Output Hypothesis* e interacción

#### 2.5.1 Noticing (Schmidt)

Richard Schmidt, «Attention, awareness, and individual differences» (NFLRC, Hawaii) — documento de trabajo institucional:
- La *Noticing Hypothesis*: "input does not become intake for language learning unless it is noticed, that is, consciously registered" (Schmidt, 1990, 2001).
- Origen empírico: Schmidt & Frota (1986), su propio aprendizaje del portugués en Brasil — formas frecuentes en el input que **no** se adquirieron hasta ser conscientemente notadas; y un resultado que no se esperaba: *"although I was frequently corrected for my grammatical errors in conversation with native speakers, in many cases this had no effect because I was unaware that I was being corrected."* De ahí el principio de **"noticing the gap"**.
- Distinción técnica: *noticing* = registro consciente de instancias específicas; *understanding* = generalización. Conclusión: "**noticing is necessary for SLA, and understanding is facilitative but not required**".
- Evidencia citada: **Leow (1997, 2000)** — los que mostraban mayor *awareness* aprendían más; los que *noticaban* sin generalizar, aprendían algo; **sin noticing, no había aprendizaje**. **Mackey (2006)** — más *noticing* con feedback → más desarrollo. **Izumi (2002)** — más *noticing* y más aprendizaje que el control; el *enhanced input* produjo más *noticing* pero no más aprendizaje.

#### 2.5.2 Output (Swain)

Swain (1997), «Collaborative dialogue: its contribution to second language learning», *Revista Canaria de Estudios Ingleses*, 34: 115–132 (PDF en el repositorio de la Universidad de La Laguna), que recupera y analiza el estudio de Swain y Lapkin (1995) con *think-aloud*:
- Base empírica: en immersion en francés de 6–7 años, el francés hablado y escrito de los estudiantes contenía "numerous grammatical and syntactic deviations from native-speaker usage" — input abundante sin output → input insuficiente.
- Cuatro funciones del output: (1) **noticing/triggering** (elevación de conciencia), (2) **hipótesis** (probar), (3) **metalingüística** (reflexiva), y (4) eficiencia/fluidez.
- El estudio de Swain y Lapkin (1995), reanalizado en Swain (1997), con *think-aloud* en *eighth graders* de immersion: "**OUTPUT LED TO NOTICING**" y los alumnos se comprometen con procesos cognitivos (extender conocimiento L1 a L2, extender L2 a nuevos contextos, formular y probar hipótesis).
- Swain (1985; 1995): el output "empuja" al aprendiz del procesamiento semántico abierto al procesamiento gramatical completo; por eso el output puede tener un papel específico en el desarrollo de sintaxis y morfología.

#### 2.5.3 Focus on form y la evidencia cuantitativa

- **Norris & Ortega (2000)**, «Effectiveness of L2 Instruction: A Research Synthesis and Quantitative Meta-analysis», *Language Learning* 50(3): 417–528, DOI 10.1111/0023-8333.00136: 250 estudios identificados, 77 pasaron el cribado, **49** con datos suficientes. Resultados: la instrucción produce **grandes ganancias** orientadas al objetivo; **explícita > implícita**; **focus on form ≈ focus on forms** (ambos grandes); efectos **duraderos**; el tipo de medida afecta la magnitud observada. Los grupos de control/exposición perdieron un 18 % pre-post. Efecto global citado en la literatura: **d = 0.96**.
- **La advertencia crítica de Rod Ellis** (comentario al mismo trabajo, recogido en *Instructed Second Language Acquisition*): las medidas de *selected response* y *constrained constructed response* dan 1.46 y 1.20, pero **solo 8 estudios** incluían *free constructed response*, donde el efecto "se reduce a menos de la mitad". Y: la ventaja de la instrucción explícita puede ser un artefacto, porque en el 90 % de los estudios el conocimiento se midió con respuestas elicitadas, no en uso comunicativo, y los tratamientos implícitos se operacionalizaron de forma restrictiva.
- **Ellis (2016)**, «Focus on form: A critical review», DOI 10.1177/1362168816628627: matiza que *focus on form* ≠ "atención a la forma aislada" sino atención a la **form-meaning mapping**; y que *focus on form* y *focus on forms* son extremos de un continuo, no categorías disjuntas.

#### 2.5.4 Chunks, colocaciones y construcciones

- **Ellis (2017)**, «Cognitive Approaches to Second Language Acquisition» (Cambridge University Press, cap. 2, PDF en University of Michigan): "Learning a language involves the learning of **constructions**, which are the conventionalized form–meaning mappings used in a speech community"; las construcciones incluyen morfemas, palabras, colocaciones y marcos sintácticos, cada una con función semántica, pragmática y discursiva. Consecuencia: una oración es "the product of combining a number of constructions [...] in a particular way", no "the product of applying a rule that strings a number of words in a particular order". Y: "**L2 learners will acquire constructions first in the contexts of the constructions with which they most often co-occur in the input** before they gradually expand the repertoire of combinations".
- **Ellis & Wray**, «Form-meaning relationships in language learning» (capítulo, PDF en University of Michigan): la metáfora del *kit* de construcciones (Lego/Meccano): "chunks of language much larger than the analytic units of morphemes or words are the usual units of storage and processing"; los morfemas gramaticales son los "ladrillos más pequeños", "mucho menos salientes" que las construcciones mayores — lo que explica por qué un aprendiz adulto con español L1 tiene dificultad con la morfología rusa: **el chunking es la estrategia de procesamiento preferida, y las flexiones del ruso son justamente los "ladrillos" sin estructura*.
- **Le-Thi, Rodgers & Pellicer-Sánchez (2018)**, «Teaching Formulaic Sequences in an English-Language Class: The Effects of Explicit Instruction Versus Coursebook Instruction», DOI 10.18806/tesl.v34i3.1276.

**Consecuencia directa para el ruso:** los "chunk" son **colocaciones con caso fijo** (говорить о (+preposicional), зависеть от (+genitivo), интересоваться чем (+instrumental)). Estas colocaciones son *la* unidad de aprendizaje del caso: convierten un caso abstracto en un morfema ligado a un marco fijo, lo que satisface la necesidad de "elementos con alta saliencia de pista" (Kempe & MacWhinney) y reduce la carga de decisión morfosintáctica.

---

## 3. Qué cambia cuando la lengua meta es el ruso

### 3.1 El sistema de casos: datos de adquisición

**Orden de adquisición.** Cherepovskaia, Slioussar & Denissenko (2022), «Acquisition of the nominal case system in Russian as a second language», *Language Teaching Research*, DOI 10.1177/0267658320988058, a partir de textos escritos de estudiantes de distintos niveles:

> "We established the order in which cases were acquired (**nominative, locative, accusative, genitive, instrumental, and dative**), as well as certain characteristics of their acquisition trajectories. We argue that the order of acquisition is determined by two groups of factors: **how essential a given case is for successful language use and how complex it is, both semantically and morphologically**. Many important differences between first and second language acquisition were identified."

Y el hallazgo más importante para el diseño: **la maduración se observa en el número de formas correctas *y* en las tasas de error**, y con el aumento de proficiency "la incidencia de los distintos tipos de error disminuyó, y la frecuencia relativa de los errores más característicos de la adquisición de L1 aumentó".

**El desarrollo posicional → funcional (la pieza clave).** Artoni & Magnani, «Acquiring case marking in Russian as a second language: an exploratory study on subject and object», *EuroSLA Monographs Series 3*, «Grammatical development in second languages», cap. 5, pp. 177–194 (PDF en eurosla.org/monographs/EM03/5Russian.pdf):

- El reto estructural: en ruso hay **seis casos** (nominativo, genitivo, dativo, acusativo, instrumental, preposicional/locativo y ablativo) *fusionados* con número, género, **animacidad** y clase.
- **"because of Russian nonconfigurationality, SVo occurs only 47 % of the time in native oral production (Timberlake 2004). This means that case-marked GFs are not positionally predictable."**
- Trayectoria: en la fase de *category procedure*, el aprendiz distingue **noM frente a no-noM** y produce "canonical strings with a preverbal nnoM and a postverbal nnon-noM" — es decir, **marca el caso por posición**. En la fase de *phrasal procedure*, la evidencia de progreso es la **unificación V–oBJ** (p. ej., *она занимается музыкой*, instrumental donde el default sería acusativo). En la última fase, el aprendiz puede "assign case to GFs irrespectively of position" (p. ej., *вилку принесла балерина*).
- Hallazgo transversal: "**trouble begins when V lexically requires a nondefault match between GF and case, and when discourse-pragmatic requirements place GFs other than SUBJ in the prominent first position**".
- Datos: uso incorrecto del marcador nominativo en el objeto: media **31.48 %**; acierto del acusativo -у/-ю cuando el objeto lleva un caso no-nominativo: **93.24 %**.
- Conclusión literal: "marking SUBJ and oBJ by case in Russian is **no mean feat** for L2 learners".

**Aprendizaje asociativo, no basado en reglas.** Kempe & MacWhinney (1998), «The acquisition of case marking by adult learners of Russian and German» (media.talkbank.org/open/years/1998/rgL2.pdf), con *picture-choice task* computerizada que variaba pistas de marcado de caso, configuración del sustantivo y **animacidad**:

- Aunque el sistema ruso es más complejo que el alemán, **los aprendices de ruso usan el marcado de caso mucho antes** que los de alemán, y los aprendices de alemán dependen mucho más de la **animacidad** para suplir la señal de caso más débil.
- "These findings support the view that adult L2 learning is **associative and driven by the validity of cues in the input**."

→ **Implicación de diseño directa:** en ruso hay que enseñar el caso **con su pista completa** (morfema + animacidad + régimen verbal/preposicional + contexto semántico), porque el aprendiz no va a deducirlo de una regla; y las **colocaciones** (verbo/preposición + caso) son la unidad didáctica natural, porque son la señal de mayor validez de pista.

**Variabilidad de tipo y "masa crítica".** Brooks, Kempe & Sionov (2006), «The role of learner and input variables in learning inflectional morphology», *Language Learning*, DOI 10.1017/S0142716406060243: 60 adultos anglófonos aprendieron a declinar sustantivos rusos masculino y femenino en nominativo, dativo y genitivo; al variar el **tamaño del vocabulario de entrenamiento** (variabilidad de tipo) manteniendo constante el número de ensayos, solo los participantes con puntuación **Cattell's Culture-Fair IQ Test** por encima de la mediana mostraron el efecto de "masa crítica" (mejor generalización a sustantivos nuevos con vocabulario de entrenamiento mayor). Conclusión: "individual differences in central executive functioning and attention allocation capacity can affect adult second language learning". Brooks, Kempe & Donachie (2011), «Second language learning benefits from similarities in word endings: Evidence from Russian», *Language Learning* 61: 1142–1172.

**DOM y hablantes de español.** Madariaga, Gerasimova & Lyutikova, «Russian differential object marking in Spanish speakers learning Russian as a second language», *Russian Language Studies* (RUDN), journals.rudn.ru/russian-language-studies/article/view/47697: experiment con aprendices adultos jóvenes de español L1 en España frente a nativos en Rusia, con construcciones de **DOM** (objeto directo animado) frente a otras posiciones de caso:

| Posición | Solo posición sintáctica correcta | Posición **y** morfema correctos | Incorrecto |
|---|---|---|---|
| Objetos DOM | 45.83 % | **12.04 %** | 42.13 % |
| Otras posiciones | 57.34 % | **29.17 %** | 13.49 % |

Los autores concluyen que "**Spanish-speaking L2 learners experience significant difficulties while acquiring Russian case, especially with regard to the DOM**" y que "L2 acquisition is vulnerable in contexts where the syntactic–morphological interface is not the same in the two languages".

→ Nota de perfil para nuestro aprendiz: el español **sí** tiene DOM (a personal / para personal), pero lo hace con preposiciones, no con morfema; la interfaz sintáctico-morfológica del DOM ruso (que exige un caso acusativo animado, un genitivo "causativo", un instrumental, o una dativa) es cualitativamente distinta.

**Otros errores frecuentes en hispanohablantes.** Ogneva (2020), «Análisis de errores e interferencias interlingüísticas en ruso como LE por aprendices hispanohablantes», *Revista Electrónica de Lingüística Aplicada* (RELA): el análisis de corpus muestra que los errores **sintácticos son más frecuentes que los léxicos**, y los dos más frecuentes son la **concordancia de género gramatical** y el **aspecto verbal**. Quero Gervilla (2003), «Análisis de errores en la enseñanza del caso en ruso a hispanohablantes» (Dialnet, tesis 142591): "la dificultad no sólo radica en la asimilación de un grupo bastante amplio de terminaciones que varían de un caso a otro, sino también en la adquisición por parte del alumno de los significados que expresa cada uno de estos casos".

### 3.2 El aspecto verbal (imperfectivo/perfectivo)

**La distinción que hay que enseñar primero.** El estado del arte (Heritage Language Journal 16(2), 2019, DOI 10.46538/hlj.16.2.4) separa:
- **Aspecto léxico** (*lexical aspect*, clase de situación / *Aktionzart*): según Vendler (1957), *states* (знать), *activities* (писать), *achievements* (умереть), *accomplishments* (написать). Determina telicidad.
- **Aspecto gramatical** (*grammatical aspect*, aspecto de viewpoint): perfectivo = evento *encuadrado desde fuera* como conjunto completado; imperfectivo = evento *desde dentro*, sin límite final.

**Por qué es difícil.** La misma revisión (Mikhaylova, 2019): el aprendiz debe aprender "that more than a dozen idiosyncratic and polysemantic prefixes serve as markers of lexical aspect (and compositionally impart telicity to the root that is not specified for telicity in the lexicon)", además del sufijo **imperfectivizante -(ы)ва-**, y además que un accomplishment dinámico puede participar en **dos** pares aspectuales (читать/перечитать — перечитывал/перечитал).

**Hipótesis del aspecto y bilingüismo.** Martelle & Shirai (2023), «The Aspect Hypothesis and L2 Russian», *Frontiers in Language Sciences*, DOI 10.3389/flang.2023.1119026: 42 narraciones escritas + 42 orales de aprendices de ruso de varios niveles. La Hipótesis del Aspecto se sostiene "to varying degrees depending on the task": la tarea **oral** (menor planificación) la apoya más que la escrita; y la producción de los principiantes "is not consistent with certain predictions of the Aspect Hypothesis". Discusión: Martelle (2011) encuentra que los principiantes **prefieren el imperfectivo en pasado** con independencia de la telicidad, probablemente porque el imperfectivo es el mecanismo **más regular** y se enseña antes, y lo usan como equivalente del *simple past* inglés.

**Errores en niveles avanzados (Apresjan, 2024).** «Errors in foreign language acquisition as a multifaceted phenomenon: the case of Russian aspect», *Russian Linguistics*, DOI 10.1007/s11185-023-09287-8, sobre el *Russian Learner Corpus* y un mini-corpus de aprendientes avanzados con inglés L1: en niveles bajos dominan las **sustituciones perfectivo→imperfectivo** (*Я наконец делала уроки* por *сделала*), posiblemente por la mayor simplicidad morfológica del imperfectivo y su instrucción más temprana; en niveles altos **aumenta** la sustitución **imperfectivo→perfectivo** (*Я не хочу купить ему подарок* por *покупать*), "irrespectively of the morphological complexity", en casos donde el imperfectivo está exige por **regla gramatical** (iterativos, negativos) y no por semántica: "learners are guided by the aspectual semantics (lexical aspect) and disregard the grammatical rules when they contradict it (morphological aspect)".

**La evidencia específica con hablantes de español.** Barros Garcia, Sánchez-Gómez & Megía-Céspedes, «Acquisition and Preference in the Usage of Verbal Aspect in Russian as a Foreign Language by Spanish L1 Learners», *Círculo de Lingüística Aplicada a la Comunicación*: **51 aprendices con L1 español** de nivel B1/B2 en el Grado de Traducción e Interpretación de la Universidad de Granada (2021–2024), con cuestionario propio. Resultado: sin diferencia estadísticamente significativa en la *preferencia* imperfectivo/perfectivo, pero **sí** tendencias en categorías gramaticales, léxicas y pragmáticas; el artículo concluye que "nuevos usos o reglas que los aprendices no encontraron en las etapas iniciales, o que de algún modo contradicen o no se alinean bien con las reglas y asociaciones formadas en esas primeras etapas de aprendizaje" son un problema central, y recomienda "further data-based research on the tense-aspect acquisition in Russian as a Foreign Language to optimize the organization and design of materials, **task sequencing and planning**".

**Secuencias y prácticas recomendadas (derivadas):**
1. Enseñar primero el **aspecto léxico / telicidad** (pares como писать–написать, умирать–умереть) porque es semántico y marca el límite del evento.
2. Enseñar después el **aspecto gramatical** (imperfectivización con -(ы)ва- y con el imperfectivo en contextos iterativos, negativos y con «хотеть».
3. Exigir **producción** del par en contexto, no reconocimiento de la tabla.
4. Usar **narración oral** (menor planificación) como medida de progreso: es donde el sesgo de distribución emerge (Martelle & Shirai) — es decir, donde el error real está.
5. Evaluar la **aspectual appropriateness** (no solo la forma morfológica): Apresjan muestra que la producción sin error no garantiza comprensión, y que las sustituciones son **context-dependientes** (menos frecuentes en contextos finitos y factuales, más frecuentes en no finitos/no factuales). Por tanto la prueba de progreso debe variar el contexto.

### 3.3 El acento léxico móvil (ударение)

**El problema tipológico.** El ruso es una lengua de **acento léxico** (Kijak, 2009): la posición del acento es una propiedad de la representación léxica, no fonológicamente especificada; el aprendiz debe aprenderla **elemento a elemento**. La consecuencia es que un error de acento es un error de **palabra**, no de regla.

**La evidencia perceptual.** Chrabaszcz, Winn, Lin & Idsardi (2017), «Acoustic Cues to Perception of Word Stress by English, Mandarin, and Russian Speakers» (PMC5503100): la **calidad vocálica** fue la pista dominante para todos los grupos; el **tono** fue la segunda para anglófonos y mandarinos pero fue **prácticamente descartado por los nativos de ruso**; la **duración** y la **intensidad** pesaron mucho más para los nativos de ruso. En ruso, las vocales acentuadas duran ~1,5–2 veces más que las átonas; la reducción vocálica es el correlato principal; el tono tiene un papel mínimo en el acento de palabra (su función es la prominencia de frase).

**El caso específico del aprendiz hispanohablante/francófono.** Dos estudios independientes, ambos con francófonos, convergen:
- **Ganzha (2025)**, «Rôle de l'environnement linguistique dans l'apprentissage d'une langue étrangère : perception de l'accent lexical russe par les francophones» (HAL hal-05049111): 12 francófonos (17–36 años) con 3 meses de ruso; corpus de 100 palabras de 2–4 sílabas. Resultado: **1 150 de 1 200 respuestas correctas (95,8 %)**. Los 50 errores se concentran en: (a) **palabras desconocidas**; (b) **cuadrisílabas**; y (c) de forma reveladora, **las palabras oxytonas** (29 de los 50 errores) — porque en francés el acento es fijo y final, y una sílaba final acentuada no "rompe" el ritmo, mientras que el acento no final sí llama la atención.
- **Stinchkum (2025)**, «Acquisition de l'accent lexical du russe langue étrangère : perception et production chez les apprenants francophones débutants» (HAL dumas-05608543): dificultad particular para percibir el acento en **sílaba final** y en **sílaba medial de trísilabos**; tiempos de reacción más largos para acento medial y final que inicial; y en producción los aprendices **no usan la duración** para marcar el acento, pese a que es una pista prosódica mayor en ruso — la causa señalada es la **ausencia de reducción vocálica** (realización plena de la /o/).

**Intervención pedagógica y su límite.** Hacking (2016), «Pedagogical practice and the acquisition of Russian stress: Does writing stress marks help?» (University of Toronto, SLS 2016): cuestionario a 86 docentes de ruso para anglófonos (26 % exige marcas de acento en la escritura de principiantes); comparación de **8 vs. 8** estudiantes de primer año de un programa que dejó de exigir marcas de acento, manteniendo todo lo demás constante: **ambos grupos muestran patrones comparables y los mismos problemas** — en particular, "often produced words with no discernable primary stress". Conclusión de la autora: "writing stress marks may not produce the intended benefit". Brattos (2012, tesis de maestría, BYU) encontró el resultado contrario en una muestra de **avanzados**: el grupo expuesto a palabras con el acento premarcado mostró el mayor incremento. → Interpretación: **las marcas de acento ayudan tarde (en niveles avanzados) y no en la etapa inicial**; el problema inicial no es el símbolo, es la percepción y la producción prosódica.

**Secuencias y prácticas recomendadas:**
1. Antes de exigir acento, hay que **entrenar la percepción** con HVPT (no con ejercicios de escritura).
2. Usar **el mismo material escrito y auditivo** (texto + audio nativo con reducción vocálica real) desde el principio.
3. Retrasar la exigencia de producción del acento hasta el nivel B1–B2; antes, priorizar **reconocimiento auditivo** del acento (es más rentable: 95,8 % de acierto a los 3 meses en palabras aisladas, según Ganzha).
4. Diseñar el entrenamiento de acento **por palabra**, con recuperación espaciada a nivel de ítem (cada palabra tiene su acento; es un caso arquetípico de "cada ítem con su D y su S en FSRS").

### 3.4 El orden de palabras y la pragmática

- **Ionin, T. & Luchkina, T. (2026)**, «The Acquisition of Russian as a Second Language: A Research Overview» (Routledge, Serie *Second Language Acquisition Research Series*; PDF de vista previa): "Russian is a free word order language, but 'free' does not mean that 'anything goes'"; el orden de palabras está relacionado con restricciones morfosintácticas, con la **estructura informacional** (tema–foco) y con la **prosodia** (entonación y acento); "mastering this flexible yet rule-governed system presents a significant challenge" para hablantes de lenguas de orden rígido como el inglés. Además, la competencia pragmática en ruso incluye la **distinción T–V** (*ты* / *вы*).
- **La cifra clave:** Artoni & Magnani → **SVo solo el 47 %** de la producción oral nativa; Timberlake (2004) es la fuente primaria citada por ellos para ese dato, **no verificada directamente** en esta sesión.
- **Los casos de movimiento de constituyentes** (topicalización de sujeto, objeto desplazado) son precisamente donde Artoni & Magnani ven aparecer la fosilización: "only intermediate learners will start marking oBJ by the nondefault InST case, and only the most proficient ones can mark the GFs morphologically even when sentences display noncanonical word order".

**Implicación para el español:** el español es de orden de palabras **rígido** y con correlación caso↔posición fuerte ("el perro muerde al niño" vs "al niño lo muerde el perro"). El aprendiz hispanohablante **hereda la pauta "el primer sustantivo preverbal es el nominativo"** y la extiende al ruso, donde es falsa en más de la mitad de los casos. De ahí la importancia capital de PI bajo *meaning primacy* (§2.1.2).

### 3.5 Secuencias y tipos de práctica para evitar la fosilización temprana

Síntesis accionable (derivada de la evidencia citada; es una recomendación de diseño, no un hallazgo):

1. **No enseñar los seis casos a la vez.** Respetar el orden empírico (nominativo → locativo → acusativo → genitivo → instrumental → dativo) y la lógica de Cherepovskaia et al. (utilidad + complejidad semántica y morfológica).
2. **Enseñar caso por *colocación*, no por tabla de declinación.** La tabla de 6×6 es la forma de presentación que más se asocia al aprendizaje mecánico y a la fosilización por lectura mecánica de tabla; la colocación (verbo/preposición + caso + significado) es la unidad que la evidencia de Kempe & MacWhinney (asociatividad, validez de pista) y la de Brooks et al. (variabilidad de tipo) respaldan.
3. **Diseñar todas las tareas de caso con *meaning primacy* y con señales de posición deliberadamente rotas** (sujeto pospuesto, topicalización, objeto en zona no canónica), porque la evidencia muestra que ahí es donde el aprendiz se congela.
4. **Separar el input con significado de la práctica de forma** según el principio de VanPatten: PI/SI primero, output después.
5. **Practicar con retrieval, con intercalado de confusiones reales**, y con programación FSRS: los ítems que se confunden (instrumental vs. preposicional; genitivo vs. acusativo en inanimados; imperfectivo vs. perfectivo) deben aparecer **mezclados** y con **intervalos expanding→uniform** (no expanding, que la evidencia no apoya), con **adaptación** al desempeño individual.
6. **Medir con ítems sin pistas posicionales** (ver §4) y con **narración oral** para el aspecto.
7. **Dar cantidades de input real** con 98 % de cobertura, con reducción vocálica, con acento real, y con shadowing como práctica de output y fluidez.

---

## 4. Principios de diseño instruccional y métricas reales de progreso

### 4.1 Doce reglas de diseño (accionables)

**R1 — Arquitectura del curso en cuatro strands (25/25/25/25).**
Cada sesión/unidad de la "escuela" se etiqueta en uno de los cuatro strands de Nation y el tiempo se audita trimestralmente contra la cuota 25/25/25/25. El *language-focused learning* (drills, tablas, análisis) **no puede exceder el 25 %**, y la *fluency development* exige 100 % de cobertura léxica y presión de velocidad.

**R2 — Todo input principal se curate al 98 % de cobertura léxica; el *i+1* vive en el strand de language-focused learning.**
Los materiales del strand input (lecturas, audio) se instrumentan con una herramienta de cobertura léxica; si la cobertura baja del 98 %, el material no entra. Se sigue la evidencia de que *i−1* maximiza comprensión y *i+1* maximiza motivación (Yang et al., 2021) → se usa *i−1* para comprensión y *i+1* para la mini-tarea de language-focused learning.

**R3 — Cero gramática descontextualizada; los modelos gramaticales se explican *después* de haberlos hecho procesar.**
Secuencia obligatoria por cada estructura: (1) input comprensible con la estructura en contexto → (2) actividades de **structured input** orientadas a significado (referenciales y afectivas) → (3) output significativo con presión de Meaning Primacy → (4) solo entonces, explicación metalingüística explícita como *feedback* focalizado (EI), no como punto de partida. Basado en VanPatten & Oikkenon (1996), Shintani (2015), Pouresmaeil & Wang (2026).

**R4 — El input de Processing Instruction se construye con *meaning primacy*, nunca con *first noun*.**
Para cada caso/estructura se generan actividades donde la posición del sujeto es **no canónica** y donde el significado determina la respuesta. Prohibido: "¿quién es el sujeto?" sobre frases con sujeto en primera posición.

**R5 — La evaluación de progreso usa, por defecto, **producción** y no reconocimiento.**
Mínimo: (a) producción escrita;(b) producción oral (grabada, con *shadowing* como ensayo); (c) comprensión incidental sin glosario. Tests de reconocimiento solo como diagnóstico. Justificación: Norris & Ortega (2000) y el comentario de Ellis sobre el desplome del efecto con *free constructed response*.

**R6 — Recuperación, no reexposición.**
Toda la revisión de vocabulario y estructuras se hace con **recall** (con pista en las primeras repeticiones, producción libre después), nunca relectura. Condiciones: éxito inicial > 50 % o feedback inmediato; separación real ≥ 1 día entre repeticiones; **reducir el feedback** en repeticiones tardías. Base: Roediger & Karpicke (2006), Rowland (2014), Bjork & Kroll.

**R7 — Programación de repasos con FSRS, con retención objetivo declarada y métricas de calibración propias.**
El scheduler es FSRS (no SM-2): se registran los parámetros optimizados por el usuario cuando haya historial suficiente; se fija una *desired retention* declarada (p. ej., 0,90 para vocabulario de alta frecuencia, 0,85 para morfología difícil); se reporta **Log Loss, RMSE (bins) y AUC** del modelo sobre el historial real, y se expone al aprendiz la **probabilidad de recuerdo** y la **vida media** de cada ítem en lugar de una racha. Base: srs-benchmark, awesome-fsrs, Settles & Meeder (2016).

**R8 — Espaciado real, **no** "expanding".**
Intervalos uniformes con adaptación al desempeño (no expansion) — Latimier et al. (2021) no encuentran diferencia entre expanding y uniforme (g = 0.034, n.s.), y Mettler et al. (2018) muestran que lo que funciona es la **adaptación**, no el esquema.

**R9 — Intercalar confusiones, agrupar lo que no se confunde.**
Práctica intercalada entre categorías que el aprendiz confunde de verdad (instrumental/preposicional; imperfectivo/perfectivo; acusativo con objeto animado vs. inanimado). Para vocabulario de alta frecuencia con **disimilitud alta** y fuerte carga semántica, el intercalado **puede empeorar** (Brunmair & Richter, g = −0.39 para palabras): agrupar ahí e intercalar en morfología.

**R10 — Adiestramiento fonético perceptual temprano (HVPT) + reducción vocálica real en el audio.**
El corpus de audio debe ser nativo y con **reducción vocálica completa**; un corpus "de principiante" con vocales plenas impide internalizar la prosodia (Stinchkum). Se implementa un bloque HVPT (variabilidad de hablante + variabilidad de contexto + feedback) en la fase de percepción, y *shadowing* como práctica de output/fluidez. Base: Uchihara et al. (2025, 2024), Yao et al. (2025), Whitworth & Rose (2025), Hamada (2018, 2019).

**R11 — Caso y aspecto por *colocación* y por *colocación semántica*, con progresión por dificultad empírica.**
Orden de casos: nominativo → locativo → acusativo → genitivo → instrumental → dativo (Cherepovskaia et al., 2022). El DOM (animacidad) se aísla y se trabaja **tarde**, porque es el punto donde los hispanohablantes fallan (Madariaga et al.: 12,04 % de convergencia completa). Aspecto: primero telicidad, después aspecto gramatical; evaluación con **narración oral** (Martelle & Shirai) y con variación de contexto (Apresjan).

**R12 — El vocabulario se aprende por *input* con significado Y por *recall* espaciado; y se mide por cobertura.**
Los mínimos léxicos son la columna vertebral: una lista base (frecuencia del ruso), y las listas léxicas mínimas del ТРКИ como hitos por nivel. Se mide cobertura de textos/audio reales del curso.

### 4.2 Métricas reales de progreso (métricas de verdad)

| Métrica | Definición operativa | Cómo se mide | Referencia/umbral |
|---|---|---|---|
| **Cobertura léxica pasiva** | % de palabras en uso de un texto/audio que el aprendiz reconoce | Medición por perfil léxico sobre el material real del curso | ≥ 98 % para comprensión no asistida (Hu & Nation, 2000; Laufer & Ravenhorst-Kalovski, 2010) |
| **Cobertura léxica pasiva (lectura vs. oral)** | Igual, para texto escrito y para audio | Cobertura de corpus oral: más exigente | 8 000–9 000 word families (escrito) / 6 000–7 000 (oral) para 98 % (Nation, 2006) |
| **Cobertura léxica activa** | Nº de palabras que el aprendiz produce correctamente | Test de producción (no reconocimiento) | Hitos ТРКИ: B1 = 2 300; B2 = 6 000 activas / 10 000 pasivas; C1 = 7 000 / 12 000; C2 = 8 000 / 20 000 *(cifras de fuente secundaria: ruspeach.com; no verificadas en documento oficial RUDN en esta sesión)* |
| **Velocidad de lectura comprensiva** | Palabras/minuto **con comprensión ≥ 90 %** en test de comprensión del mismo texto | Timer + test de comprensión emparejado | Criterio de fluidez de Nation (2020): presión para ir más rápido + foco en el mensaje + 100 % de cobertura |
| **Velocidad de escucha comprensiva** | Ídem en audio | Ídem | — |
| **Precisión de marca de caso SIN pistas de posición** | % de aciertos de caso en ítems donde el sujeto/objeto **no** está en posición canónica y donde el caso lo exige un verbo o preposición | Batería de ítems tipo Artoni & Magnani / Kempe & MacWhinney (variar pista de caso, configuración y animacidad) | Progresión: primero posicional → luego funcional (Artoni & Magnani) |
| **Precisión de DOM (animacidad)** | % de aciertos con objeto directo animado | Ítems contrastivos | Punto crítico en hablantes de español (Madariaga et al., s. f.) |
| **Distribución aspectual en producción oral** | Distribución de perfectivo/imperfectivo por telicidad del predicado, en narración oral | Narración elicited, no test de opción múltiple | Distribución nativa como objetivo (Martelle & Shirai, 2023; Heritage Language Journal, 2019) |
| **Retención a largo plazo (FSRS)** | Probabilidad de recuerdo predicha por el modelo sobre el historial real de repasos | Log Loss, RMSE (bins), AUC del modelo sobre el historial del usuario | Referencia de calibración: FSRS-7 en srs-benchmark (LL 0.3401, RMSE 0.0634, AUC 0.7167 sobre 349 923 850 repasos) |
| **Vida media por ítem** | Half-life estimada | Modelo HLR/FSRS | Reportar por ítem y por dominio (Settles & Meeder, 2016) |
| **Velocidad de recuperación** | Tiempo de respuesta en la recuperación de ítems programados | Registro de eventos | Complementa la precisión (Rowland: recall con pista > reconocimiento) |
| **Fluidez de producción** | Tokens/min y ratio de pausas/reparaciones en habla espontánea; nº de turnos mantendidos | Grabación + transcripción | Strand de fluency development de Nation (2020) |
| **Comprensión incidental** | % de palabras nuevas captadas sin aviso | Test de vocabulario pre/post sobre material no ensayado | Baseline: 9–18 % inmediato / 6–17 % diferido (Webb et al., 2023) |
| **Percepción fonémica** | % de acierto en discriminación/identificación de contrastes fonéticos (con HVPT) | Test de identificación HVPT | Baseline: g = 0.92 (Uchihara et al., 2025); generalización a estímulos nuevos |
| **Transferencia al uso real del ruso** | Progreso en prueba externa estandarizada de ruso | ТРКИ / TORFL (6 niveles alineados con CEFR/ALTE: A1, A2, B1, B2, C1, C2) | Referencia externa al curso, no métrica interna |

### 4.3 Métricas vanidosas (a no usar como señal de progreso)

| Métrica vanidosa | Por qué no mide aprendizaje | Evidencia |
|---|---|---|
| **Racha (streak) / días consecutivos** | Recompensa contingente con la finalización; desplaza el foco del aprendizaje a la mecánica; genera culpa y ansiedad | Deci, Koestner & Ryan (1999) d = −0.36; Philpott & Son (2022) (rendimiento hasta el umbral y parada); Mogavi et al. (2022) |
| **XP / puntos / nivel** | No hay relación con cobertura, retención ni transferencia | Sailer & Homner (2019) g = .25 en resultados conductuales, inestable |
| **Medallas / logros** | Recompensa por la presencia, no por el recuerdo | Sailer & Homner (2019) |
| **Leaderboard / ranking social** | Competición forzada → motivación extrínseca; el desempeño se detiene en el umbral de recompensa | Philpott & Son (2022) |
| **"Lecciones completadas" / tiempo de app** | El tiempo se correlaciona con ganancia escrita pero **no** con la oral; los correlatos fiables son frecuencia y currículo | Sudina & Plonsky (2024) |
| **Puntuación de test de opción múltiple** | El efecto instruccional se reduce a menos de la mitad con *free constructed response* | Norris & Ortega (2000) + análisis de Ellis |
| **"Nivel de la app" / porcentaje de curso hecho** | La cobertura léxica real es el predictor de comprensión, no el avance lineal del currículo | Hu & Nation (2000); Nation (2006) |
| **Autoevaluación de "saber la palabra"** | *Foresight bias*: la respuesta estaba presente durante el estudio | Koriat & Bjork (2006); Roediger & Karpicke (2006) |

### 4.4 Qué mide un buen panel de progreso (síntesis)

1. **Comprensión real**: cobertura léxica del material real + velocidad con criterio de comprensión.
2. **Procesamiento morfológico**: precisión de caso y de aspecto sin pistas posicionales, en producción oral y escrita.
3. **Memoria**: retención calibrada por FSRS (log loss, RMSE bins, AUC) y vida media por ítem; y un *delayed post-test* de ítems a 30 y 90 días.
4. **Producción**: fluidez, velocidad y variedad de estructuras en habla espontánea.
5. **Percepción**: discriminación fonémica y del acento léxico.
6. **Intención de uso**: qué es el aprendiz *capaz* de hacer con la lengua (tareas reales), no qué puntos ha acumulado.

---

## 5. Referencias verificadas

### 5.1 Entradas con DOI / URL de editor verificados en esta sesión

| # | Autor(es) | Año | Título / fuente | Hallazgo clave verificado | URL / DOI consultado |
|---|---|---|---|---|---|
| 1 | Shortt, M., Tilak, S., Kuznetcova, I., Martens, B. & Akinkuolie, B. | 2021 | Gamification in mobile-assisted language learning: a systematic review of Duolingo literature from public release of 2012 to early 2020 (*Computer Assisted Language Learning*) | 367 registros → 35 estudios; mayoría centrada en diseño, no en aprendizaje; muestras 1–44 (excepción n = 167); Loewen et al. (2019): solo 1 participante aprobó tras 34 h; actividades "too repetitive and over-reliant on translation and receptive skills" | https://www.tandfonline.com/doi/full/10.1080/09588221.2021.1933540 |
| 2 | Liu, S., Zhang, S. & Dai, Y. | 2025 | Do mobile games improve language learning? A meta-analysis (*Computer Assisted Language Learning*) | 38 estudios, 4 102 participantes; g = 0.962 [0.688–1.235]; vocabulario g = 1.251 y pronunciación g = 0.619 significativos; gramática g = 1.973, habla g = 0.509, escritura g = 0.226, lectura g = −0.106 **no significativos** | https://www.tandfonline.com/doi/full/10.1080/09588221.2025.2528786 |
| 3 | Sudina, E. & Plonsky, L. | 2024 | The effects of frequency, duration, and intensity on L2 learning through Duolingo: A natural experiment (*Journal of Second Language Studies*, 7(1), 1–43) | N = 287, 6 meses; los minutos totales se correlacionan con ganancia **escrita pero no oral**; los correlatos fiables son frecuencia y currículo | https://doi.org/10.1075/jsls.00021.plo |
| 4 | James, K. K. & Mayer, R. E. | 2019 (online 2018) | Learning a second language by playing a game (*Applied Cognitive Psychology*, 33(4), 669–674) | n = 64, 7 sesiones: sin diferencia en logro; más enjoyable d = 0.77, appealing d = 1.17, less difficult d = 0.51, willing to continue d = 1.39 | https://doi.org/10.1002/acp.3492 |
| 5 | Smith, B., Jiang, X. & Peters, R. E. | 2024 | The effectiveness of Duolingo in developing receptive and productive language knowledge and proficiency | **Contra-dato**: n = 48, ~27 h, mejoras significativas en todas las medidas | https://doi.org/10.64152/10125/73595 |
| 6 | Rachels, J. R. & Rockinson-Szapkiw, A. J. | 2018 (online 2017) | The effects of a mobile gamification app on elementary students' Spanish achievement and self-efficacy (*Computer Assisted Language Learning*, 31(1–2), 72–89) | Cuasiexperimental pre-post con grupo control no equivalente, 12 semanas; ANCOVA: **sin diferencias significativas** en logro de español ni en autoeficacia académica frente a la instrucción presencial tradicional; n = 167 | https://www.tandfonline.com/doi/full/10.1080/09588221.2017.1382536 |
| 7 | Sailer, M. & Homner, L. | 2019 | The Gamification of Learning: a Meta-analysis (*Educational Psychology Review*) | Cognitivo g = .49 (k = 19, N = 1 686); motivacional g = .36 (k = 16, N = 2 246); conductual g = .25 (k = 9, N = 951); motivacional y conductual **menos estables** en subgrupes rigurosos | https://link.springer.com/article/10.1007/s10648-019-09498-w |
| 8 | Luo, Z. | 2023 | The Effectiveness of Gamified Tools for Foreign Language Learning (FLL): A Systematic Review | 21 estudios empíricos: resultados **mixtos** (positivos, negativos, nulos); limitaciones metodológicas | https://pmc.ncbi.nlm.nih.gov/articles/PMC10135444/ |
| 9 | Philpott, A. & Son, J.-B. | 2022 | Leaderboards in an EFL course: Student performance and motivation (*Computers & Education*, 190, 104605) | 14 semanas, 2 clases; el rendimiento sube hasta el **umbral de recompensa** y se detiene; la motivación intrínseca se desplaza a extrínseca y se debilita | https://doi.org/10.1016/j.compedu.2022.104605 |
| 10 | Mogavi, R. H., Guo, B., Zhang, Y., Haq, E.-U. & Hui, P. | 2022 | When Gamification Spoils Your Learning: A Qualitative Case Study of Gamification Misuse in a Language-Learning App (ACM Learning @ Scale) | 9 años de foros + 15 entrevistas: *gamification misuse*, desperdicio de tiempo, patrón compulsivo hacia la recompensa | https://dl.acm.org/doi/10.1145/3491140.3528274 |
| 11 | Zhang, S. & Hasim, Z. | 2022 | Gamification in EFL/ESL instruction: A systematic review of empirical research (*Frontiers in Psychology*) | "Gamification is a double-edged sword": puede dañar a quien ya está motivad | https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2022.1030790/full |
| 12 | Deci, E. L., Koestner, R. & Ryan, R. M. | 1999 | A meta-analytic review of experiments examining the effects of extrinsic rewards on intrinsic motivation (*Psychological Bulletin*, 125(6), 627–668) | 128 estudios; recompensas contingentes con participación d = −0.40, finalización d = −0.36, rendimiento d = −0.28; **feedback positivo** d = +0.33 (conducta) y +0.31 (interés) | https://doi.org/10.1037/0033-2909.125.6.627 |
| 13 | Koriat, A. & Bjork, R. A. | 2006 | Illusions of competence during study can be remedied by manipulations that enhance learners' sensitivity to retrieval conditions at test | *Foresight bias*: la respuesta presente en el estudio y ausente en el test produce confianza inflada | https://bjorklab.psych.ucla.edu/wp-content/uploads/sites/13/2016/07/Koriat_Bjork_2006_MC.pdf |
| 14 | Krashen, S. D. | 2017 | The Case for Comprehensible Input (*Language Magazine*, julio 2017) | Los métodos basados en input comprensible "nunca han perdido" frente a los de construcción de habilidades; el placer de leer es mejor predictor de competencia que las variables de skill-building | https://www.sdkrashen.com/content/articles/case_for_comprehensible_input.pdf |
| 15 | Swan, M. | 2006 | Two out of three ain't enough: The essential ingredients of a language course (IATEFL 2006 Conference Selections, pp. 45–54) | Un curso necesita input **abundante + intensivo + analizado**, y lo mismo en output; el autor matiza: "personal view, not based on empirical research" | https://mikeswan.net/wp-content/uploads/2017/08/Twooutof-three.pdf |
| 16 | Nguyen, Q. N. | 2025 | Beyond comprehensible input: a neuro-ecological critique of Krashen's hypothesis in language education (*Frontiers in Psychology*) | Crítica a la operacionalización de *i+1* | https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2025.1636777/pdf |
| 17 | Yang, Y.-H., Chu, H.-C. & Tseng, W.-T. | 2021 | Text difficulty in extensive reading: Reading comprehension and reading motivation (*Reading in a Foreign Language*, 33(1), 78–102) | *i−1* mejoró comprensión (d = 0.93 vs. control); *i+1* **no** significativamente en comprensión, sí en motivación y autoeficacia | https://files.eric.ed.gov/fulltext/EJ1296460.pdf |
| 18 | Shintani, N. | 2015 | The Effectiveness of Processing Instruction and Production-based Instruction on L2 Grammar Acquisition: A Meta-Analysis (*Applied Linguistics*, 36(3), 306–331) | 42 experimentos / 33 estudios; PI receptivo d = 2.60, productivo d = 2.03; PI > PB en receptivo; **más eficaz en adultos**; en producción, **meaning primacy > first noun principle** | https://doi.org/10.1093/applin/amu067 |
| 19 | Shintani, N., Li, S. & Ellis, R. | 2013 | Comprehension-Based Versus Production-Based Grammar Instruction: A Meta-Analysis of Comparative Studies (*Language Learning*) | 35 proyectos en 30 estudios; la ventaja inicial de CBI "se debe en gran medida al Processing Instruction"; en diferido, PBI > CBI en producción | https://onlinelibrary.wiley.com/doi/10.1111/lang.12001 |
| 20 | VanPatten, B. & Oikkenon, S. | 1996 | Explanation versus Structured Input in Processing Instruction (*Studies in Second Language Acquisition*) | 59 sujetos, 3 condiciones (PI / solo explicación / solo SI): los beneficios proceden de las actividades de **structured input**, no de la información explícita | https://www.cambridge.org/core/journals/studies-in-second-language-acquisition/article/abs/explanation-versus-structured-input-in-processing-instruction/CADC0357472A2FF7A8195A3A58A8E602 |
| 21 | Lee, J. F. & Benati, A. G. | 2023 | Processing instruction and structured input: A critical overview (*Ampere*) | Revisión crítica de PI/SI | https://doi.org/10.1016/j.amper.2023.100136 |
| 22 | Pouresmaeil, A. & Wang, X. | 2026 | A Review of Thirty Years of Research on Processing Instruction (*Education Sciences*, 16(2), 295) | "SI is the main causative factor accounting for the effectiveness of PI"; la EI "no es necesaria ni rutinariamente beneficiosa"; definición de PMP, FNP y SLP | https://www.mdpi.com/2227-7102/16/2/295 |
| 23 | DeKeyser, R. & Prieto Botana, G. | 2015 | Effectiveness of Processing Instruction in L2 Grammar Acquisition: A Narrative Review (*Applied Linguistics*, 36(3), 290) | PI favorece comprensión, PB producción; los efectos dependen de si el comprehension practice es *task-essential* | https://academic.oup.com/applij/article-abstract/36/3/290/2422464 |
| 24 | VanPatten, B. | 1999 | Processing instruction as form-meaning connections: Issues in theory and research | Definición del *first noun strategy*: "Learners possess a default strategy that assigns the role of agent (or subject) to the first noun (phrase) they encounter" | https://scholarspace.manoa.hawaii.edu/handle/102015/69550 (handle: http://hdl.handle.net/102015/69550) |
| 25 | Nation, P. | 2020 | The four strands (Victoria University of Wellington) | Equilibrio 25/25/25/25; condiciones por strand; 95–98 % de cobertura; *language-focused learning* ≤ 1/4 del tiempo | https://doi.org/10.26686/wgtn.12552167 |
| 26 | Nation, P. | 2007 | Learning Through Listening and Reading / The Four Strands (capítulo, wgtn.ac.nz) | "Learning from meaning-focused input is fragile"; grandes cantidades de input necesarias | https://www.wgtn.ac.nz/lals/resources/paul-nations-resources/paul-nations-publications/publications/documents/2007-four-strands.pdf |
| 27 | Nation, P. | 2006 | How large a vocabulary is needed for reading and listening? | 98 % de cobertura → 8 000–9 000 word families (escrito) y 6 000–7 000 (oral) | https://doi.org/10.26686/wgtn.12552221 |
| 28 | Hu, H.-C. M. & Nation, P. | 2000 | The effect of unknown word density on reading comprehension | 80 % → nadie comprende; 90 % → minoría; 95 % → pocos; **98 %** para la mayoría | https://ir.wgtn.ac.nz/items/d2bcfd28-7fb7-47c7-bfcf-cd6f266df41c/full |
| 29 | Laufer, B. & Ravenhorst-Kalovski, G. C. | 2010 | Lexical threshold revisited: Lexical text coverage, learners' vocabulary size and reading comprehension (*Reading in a Foreign Language*, 22(1), 15–30) | Umbral **óptimo** 8 000 familias → 98 %; **mínimo** 4 000–5 000 → 95 % | https://files.eric.ed.gov/fulltext/EJ887873.pdf |
| 30 | Nation, P. & Macalister, M. | 2026 | Revisiting the Four Strands (*International Journal of TESOL Studies*, 8(1), 216–223) | Condiciones actualizadas: *language-focused learning* con "spaced repeated retrieval, variation, mnemonic devices, metacognitive knowledge" | https://file.tesolunion.org/book/88c1d441-b382-4768-9e81-834c2a00df84.pdf |
| 31 | Webb, S., Uchihara, T. & Yanagisawa, A. | 2023 | How effective is second language incidental vocabulary learning? A meta-analysis (*Language Teaching*) | 24 estudios, 29 tamaños del efecto, N = 2 771; g = 1.14 / 0.93; 9–18 % inmediato, 6–17 % diferido; lectura 17 %, escucha 15 %, R+L 13 %, video 7 %/5 %; espaciado g = 1.51 vs. masificado 0.97 | https://www.cambridge.org/core/journals/language-teaching/article/how-effective-is-second-language-incidental-vocabulary-learning-a-metaanalysis/E38E3468FD2090B1FA3051051DE8E70C |
| 32 | de Vos, J. F., Schriefers, H., Nivard, M. G. & Lemhöfer, K. | 2018 | A Meta-Analysis and Meta-Regression of Incidental Second Language Word Learning from Spoken Input (*Language Learning*) | 105 tamaños del efecto, 32 estudios, N = 1 964; **g = 1.05**; adultos > niños; interactivo > no interactivo; reconocimiento > recuerdo | https://onlinelibrary.wiley.com/doi/full/10.1111/lang.12296 |
| 33 | Yanagisawa, A. & Webb, S. | 2021 | To What Extent Does the Involvement Load Hypothesis Predict Incidental L2 Vocabulary Learning? A Meta-Analysis (*Language Learning*) | 398 tamaños del efecto, 42 estudios, N = 4 628; ILH explica 15,0 % / 5,1 % de la varianza; **evaluación > need > search** | https://onlinelibrary.wiley.com/doi/10.1111/lang.12444 |
| 34 | Sangers, N. L., van der Sande, L., Welie, C., Dobber, M. & van Steensel, R. | 2025 | Learning a Language Through Reading: A Meta-analysis of Studies on the Effects of Extensive Reading (*Educational Psychology Review*) | 73 estudios, 82 intervenciones; **d = 0.41** global; moderadores: limitar la elección del texto y accountability | https://link.springer.com/article/10.1007/s10648-025-10068-6 |
| 35 | Nakanishi, T. | 2015 | A Meta-Analysis of Extensive Reading Research (*TESOL Quarterly*) | Pre-post **d = 0.71**; grupo control **d = 0.46** | https://onlinelibrary.wiley.com/doi/10.1002/tesq.157 |
| 36 | Jeon, E. & Day, R. R. | 2016 | The effectiveness of ER on reading proficiency: A meta-analysis | 71 muestras de 49 estudios, 5 919 participantes; control **d = 0.57**, pre-post **d = 0.79**; **adultos > niños**; web > papel; ER dentro del currículo = mayor efecto | https://doi.org/10.64152/10125/66901 |
| 37 | Roediger, H. L. & Karpicke, J. D. | 2006 | Test-Enhanced Learning (*Psychological Science*, 17(3), 249–255) | A 5 min gana el reestudio; a 2 días y 1 semana **la prueba gana**, y el reestudio **aumenta la confianza** del estudiante | https://doi.org/10.1111/j.1467-9280.2006.01693.x |
| 38 | Rowland, C. A. | 2014 | The effect of testing versus restudy on retention: A meta-analytic review of the testing effect (*Psychological Bulletin*, 140(6), 1432–1463) | **g = 0.50** (159 tamaños de 61 estudios); ≥1 día g = 0.69 vs. <1 día 0.41; con feedback 0.73 vs. 0.39; recuerdo con pista 0.61 vs. reconocimiento 0.29; sin feedback y ≤50 % de acierto inicial g ≈ 0.03 | https://doi.org/10.1037/a0037559 |
| 39 | Karpicke, J. D. & Roediger, H. L. | 2007 | Expanding Retrieval Practice Promotes Short-Term Retention, but Equally Spaced Retrieval Enhances Long-Term Retention (*JEP: LMC*) | El intervalo igual espaciado gana a 2 días; "the important factor... is delaying initial retrieval to make it more difficult" | https://learninglab.psych.purdue.edu/downloads/2007/2007_Karpicke_Roediger_JEPLMC.pdf |
| 40 | Latimier, A., Peyre, H. & Ramus, F. | 2021 | A Meta-Analytic Review of the Benefit of Spacing out Retrieval Practice Episodes on Retention (*Educational Psychology Review*, 33, 959–987) | Espaciado vs. masificado **g = 1.01** (trim-and-fill **g = 0.74**); **expanding vs. uniforme g = 0.034 (n.s.)**; "do not support the widely held belief that inter-retrieval intervals should be progressively increased" | https://doi.org/10.1007/s10648-020-09572-8 |
| 41 | Bjork, R. A. & Kroll, J. F. | (s. f. / registro PMC) | Desirable difficulties in vocabulary learning | Catálogo de manipulaciones "deseables": variación, espaciado, tests en vez de presentaciones, **reducir el feedback**, interferencia contextual (intercalar) | https://pmc.ncbi.nlm.nih.gov/articles/PMC4888598/ |
| 42 | Brunmair, M. & Richter, T. | 2019 | Similarity matters: A meta-analysis of interleaved learning and its moderators (*Psychological Bulletin*) | 59 estudios, 238 tamaños; global **g = 0.42**; pero **palabras: g = −0.39** (agrupamiento gana); precaución con textos expositivos | https://pubmed.ncbi.nlm.nih.gov/31556629/ |
| 43 | Libersky, E., Sobus, S., Slawny, C. & Kaushanskaya, M. | 2025 | The effects of interleaving and rest on L2 vocabulary learning (*Studies in Second Language Acquisition*) | Beneficio del intercalado en Exp. 1; anulado por un descanso en Exp. 2; el efecto "may stem from a spacing effect" | https://journals.sagepub.com/doi/10.1177/02676583251338768 |
| 44 | Mettler, E. M., Massey, C. M. & Kellman, P. J. | 2018 | A Comparison of Adaptive and Fixed Schedules of Practice | El espaciado **adaptativo** (ARTS) supera a los esquemas fijos (expanding y uniforme) en pruebas inmediatas y diferidas | https://pmc.ncbi.nlm.nih.gov/articles/PMC6028005/ |
| 45 | Open Spaced Repetition (comunidad) | — | awesome-fsrs wiki: «ABC of FSRS» y «The Algorithm» | Modelo DHP; S, D, R; FSRS-7 con 34 parámetros y S_long/S_short; *desired retention* 70–97 % | https://github.com/open-spaced-repetition/awesome-fsrs/wiki/ABC-of-FSRS |
| 46 | Open Spaced Repetition (comunidad) | — | srs-benchmark (README) | 9 999 colecciones; 349 923 850 repasos evaluados; FSRS-7 LL 0.3401 / RMSE(bins) 0.0634 / AUC 0.7167; HLR 0.4694 / 0.1275 / 0.6369; ACT-R 0.4033 / 0.1074 / 0.5225 | https://github.com/open-spaced-repetition/srs-benchmark |
| 47 | Settles, B. & Meeder, K. | 2016 | A Trainable Spaced Repetition Model for Language Learning (*ACL Anthology* P16-1174) | Half-Life Regression sobre datos de Duolingo (12,9 M de trazas): MAE 0.128 vs. Leitner 0.235 (**≥45 % de reducción**); único modelo con CORh positivo | https://aclanthology.org/P16-1174.pdf |
| 48 | Uchihara, T., Karas, M. & Thomson, R. I. | 2025 | High-variability phonetic training (HVPT): A meta-analysis of L2 perceptual training studies (*Studies in Second Language Acquisition*) | 79 estudios; g = 0.92 (k = 96) / 0.67 (k = 32, control); ajustado por sesgo de publicación 0.71; generalización a estímulos nuevos (14,12 % vs. 12,96 %); edad media 21,4 años | https://www.cambridge.org/core/journals/studies-in-second-language-acquisition/article/high-variability-phonetic-training-hvpt-a-metaanalysis-of-l2-perceptual-training-studies/6ABB8C1F32D88D53EA8D05A4565E76F6 |
| 49 | Uchihara, T., Karas, M. & Thomson, R. I. | 2024 | Does perceptual high variability phonetic training improve L2 speech production? A meta-analysis of perception-production connection (*Applied Psycholinguistics*) | 31 estudios; g = 0.49 (within) / 0.66 (between); +10,50 % en ítems entrenados, +4,50 % en no entrenados; retención débil (g = 0.26 a ~1,4 meses) | https://www.cambridge.org/core/journals/applied-psycholinguistics/article/does-perceptual-high-variability-phonetic-training-improve-l2-speech-production-a-metaanalysis-of-perceptionproduction-connection/E38D8F5CE65DC708137B0E95F97C6BC7 |
| 50 | Yao, Y., He, M., Chen, F. & Zhu, J. | 2025 | A Meta-Analysis of Second Language Phonetic Training (*JSLHR*) | 65 estudios, 2 793 aprendices, 223 tamaños; **d = 0.762**; perceptual > producción | https://pubs.asha.org/doi/10.1044/2024_JSLHR-24-00432 |
| 51 | Lee, J., Jang, J. & Plonsky, L. | 2015 | Effectiveness of Second Language Pronunciation Instruction: A Meta-Analysis (*Applied Linguistics*, 36(3), 345–366) | 86 estudios únicos sobre instrucción de pronunciación | https://academic.oup.com/applij/article-abstract/36/3/345/2422438 |
| 52 | Whitworth, B. & Rose, H. | 2025 | A Systematic Review of Research on the use of Shadowing for Second Language Pronunciation Teaching (pp. 239–269) | 44 estudios: *shadowing* mejora comprehensibility, intelligibility, accentedness y control suprasegmental; **segmental inconcluyente**; exceso de tareas controladas y falta de vínculo entre medida acústica y juicio de oyentes | https://www.tandfonline.com/doi/full/10.1080/29984475.2025.2546827 |
| 53 | Hamada, Y. | 2019 | Shadowing: What is It? How to Use It. Where Will It Go? (*Language Teaching Research*) | El *shadowing* se usa como tarea de escucha; su efecto sobre la pronunciación "remains unclear" | https://journals.sagepub.com/doi/10.1177/0033688218771380 |
| 54 | Hamada, Y. | 2018 | Shadowing for Pronunciation Development: Haptic-Shadowing and IPA-Shadowing (*Asia Pacific Journal of Language Teaching*) | n = 58, 15 clases; *haptic-shadowing* mejora las tres dimensiones; *IPA-shadowing* dos | https://doi.org/10.18823/asiatefl.2018.15.1.11.167 (registro KCI alternative: https://www.kci.go.kr/kciportal/landing/article.kci?arti_id=ART002331339) |
| 55 | Chrabaszcz, A., Winn, M., Lin, C. Y. & Idsardi, W. J. | 2017 | Acoustic Cues to Perception of Word Stress by English, Mandarin, and Russian Speakers | Calidad vocálica dominante; los nativos de ruso **descartan el tono** y usan duración e intensidad; reducción vocálica como correlato principal | https://pmc.ncbi.nlm.nih.gov/articles/PMC5503100/ |
| 56 | Ganzha, K. | 2025 | Rôle de l'environnement linguistique dans l'apprentissage d'une langue étrangère : perception de l'accent lexical russe par les francophones (HAL) | 12 francófonos, 3 meses: **95,8 %** de acierto en identificación de acento; errores concentrados en palabras desconocidas, cuadrisílabas y **oxitonas** (29/50) | https://hal.science/hal-05049111v2 |
| 57 | Stinchkum, A. | 2025 | Acquisition de l'accent lexical du russe langue étrangère : perception et production chez les apprenants francophones débutants (HAL) | Dificultad con acento final y medial; **no usan la duración** para marcar acento; la ausencia de reducción vocálica es clave | https://hal.science/dumas-05608543v1 |
| 58 | Hacking, J. | 2016 | Pedagogical practice and the acquisition of Russian stress: Does writing stress marks help? | 26 % de 86 docentes exigen marcas de acento; comparación 8 vs. 8: **sin beneficio**; muchas palabras sin acento primario identificable | http://sites.utoronto.ca/slavic/SLS2016/ELLIOTT_HACKING_Pedagogical%20practice%20and%20the%20acquisition%20of%20Russian%20stress%20-%20Does%20writing%20stress%20marks%20help.pdf |
| 59 | Kurokawa, S. | 2026 | Revisiting the effects of phonological short-term memory on second language vocabulary acquisition: A meta-analysis (*ITL*) | 52 tamaños de 18 estudios; **r = .31**; tipo de prueba PSTM moderador; mayor influencia en aprendizaje intencional | https://benjamins.com/catalog/itl.25009.kur |
| 60 | Papagno, C., Valentine, T. & Baddeley, A. D. | 1991 | Phonological short-term memory and foreign-language vocabulary learning (*Journal of Memory and Language*, 30(3), 331–347) | La supresión articulatoria **disrumpe** el aprendizaje de vocabulario ruso (L2) pero no el de pares L1; el bucle fonológico se usa en L2 | https://doi.org/10.1016/0749-596X(91)90040-Q |
| 61 | Martin, K. I. & Ellis, N. C. | 2012 | The roles of phonological short-term memory and working memory in L2 grammar and vocabulary learning (*SSLA*, 34(3), 379–413) | PSTM y WM tienen efectos **independientes** en vocabulario y gramática L2; algunos directos, otros mediados por vocabulario | https://www.cambridge.org/core/journals/studies-in-second-language-acquisition/article/abs/roles-of-phonological-shortterm-memory-and-working-memory-in-l2-grammar-and-vocabulary-learning/FFEADB03EAEBDC3A496D9B2A602BFE96 |
| 62 | Karousou, A. & Nerantzaki, T. | 2020 (online) | Phonological memory training and its effect on second language vocabulary development (*SSLA*) | 33 sesiones de 15 min en 12 semanas (n = 50 vs. 47): ganancias en **vocabulario productivo** (no receptivo) y PM entrenable | https://journals.sagepub.com/doi/10.1177/0267658319898514 |
| 63 | Schmidt, R. | (s. f.) | Attention, awareness, and individual differences (NFLRC, U. Hawai'i) | Noticing Hypothesis; "noticing is necessary for SLA, and understanding is facilitative but not required"; evidencia de Leow (1997, 2000), Mackey (2006), Izumi (2002) | https://nflrc.hawaii.edu/PDFs/SCHMIDT%20Attention,%20awareness,%20and%20individual%20differences.pdf |
| 64 | Swain, M. | 1997 | Collaborative dialogue: its contribution to second language learning (*Revista Canaria de Estudios Ingleses*, 34, 115–132) | Output Hypothesis: 4 funciones (noticing, hipótesis, metalingüística, fluidez); "OUTPUT LED TO NOTICING"; evidencia de immersion | https://riull.ull.es/xmlui/bitstream/handle/915/30603/RCEI_34_%281997%29_07.pdf |
| 65 | Norris, J. M. & Ortega, L. | 2000 | Effectiveness of L2 Instruction: A Research Synthesis and Quantitative Meta-analysis (*Language Learning*, 50(3), 417–528) | 49 estudios; instrucción **explícita > implícita**; focus on form ≈ focus on forms (grandes); efectos durables; d = 0.96 global; grupos de control/expuestos ganan 18 % | https://onlinelibrary.wiley.com/doi/10.1111/0023-8333.00136 |
| 66 | Ellis, R. | 2016 | Focus on form: A critical review | *Focus on form* = atención a la form-meaning mapping; continuum con *focus on forms* | https://doi.org/10.1177/1362168816628627 |
| 67 | Ellis, R. | 2017 | Cognitive Approaches to Second Language Acquisition (cap. 2, Cambridge University Press) — "Form-meaning relationships" / construcciones | Las construcciones son las unidades de procesamiento y almacenamiento; "L2 learners will acquire constructions first in the contexts of the constructions with which they most often co-occur" | https://sites.lsa.umich.edu/nickellis-new/wp-content/uploads/sites/1284/2021/08/Form-MeaningChapter.pdf y https://sites.lsa.umich.edu/nickellis-new/wp-content/uploads/sites/1284/2021/08/9781108420433c02_p41-61.pdf |
| 68 | Le-Thi, D., Rodgers, M. & Pellicer-Sánchez, A. | 2018 | Teaching Formulaic Sequences in an English-Language Class: The Effects of Explicit Instruction Versus Coursebook Instruction | Secuencias formulaicas: definición de Wray y efecto de la instrucción explícita | https://doi.org/10.18806/tesl.v34i3.1276 |
| 69 | Cherepovskaia, N., Slioussar, N. & Denissenko, A. | 2022 | Acquisition of the nominal case system in Russian as a second language (*Language Teaching Research*) | Orden de adquisición: **nominativo, locativo, acusativo, genitivo, instrumental, dativo**; orden determinado por utilidad + complejidad semántica y morfológica | https://journals.sagepub.com/doi/10.1177/0267658320988058 |
| 70 | Artoni, D. & Magnani, M. | (año del volumen no verificado) | Acquiring case marking in Russian as a second language: an exploratory study on subject and object (*EuroSLA Monographs Series 3*, «Grammatical development in second languages», pp. 177–194) | SVo solo el 47 % en habla nativa → los GFs marcados **no son posicionalmente predecibles**; progresión posicional → funcional; marcador nominativo erróneo en el objeto 31,48 % | http://www.eurosla.org/monographs/EM03/5Russian.pdf |
| 71 | Kempe, V. & MacWhinney, B. | 1998 | The acquisition of case marking by adult learners of Russian and German | Rusos usan el caso mucho antes que los alemanes; aprendizaje **asociativo**, guiado por la **validez de las pistas** | https://media.talkbank.org/open/years/1998/rgL2.pdf |
| 72 | Brooks, P. J., Kempe, V. & Sionov, A. | 2006 | The role of learner and input variables in learning inflectional morphology (*Language Learning*) | 60 adultos; variabilidad de tipo y "masa crítica"; mediada por el Culture-Fair IQ Test (función ejecutiva) | https://doi.org/10.1017/S0142716406060243 |
| 73 | Brooks, P. J., Kempe, V. & Donachie, A. | 2011 | Second language learning benefits from similarities in word endings: Evidence from Russian (*Language Learning*, 61, 1142–1172) | La similitud de terminaciones en ruso sirve al aprendiz adulto de L1 inglés | (registro bibliográfico en academia.edu; no verificado en fuente de editor en esta sesión) |
| 74 | Madariaga, N., Gerasimova, A. A. & Lyutikova, E. A. | s. f. | Russian differential object marking in Spanish speakers learning Russian as a second language (*Russian Language Studies*, RUDN) | Aprendices de español: **12,04 %** de convergencia completa (posición + morfema) en objetos DOM frente a 29,17 % en otras posiciones | https://journals.rudn.ru/russian-language-studies/article/view/47697 |
| 75 | Ionin, T. & Luchkina, T. | 2026 | The Acquisition of Russian as a Second Language: A Research Overview (Routledge, 246 pp.; DOI 10.4324/9781003438694) | El ruso es de orden libre "pero libre no significa que valga todo"; orden ligado a estructura informacional y prosodia; morfología = "bottleneck" (Slabakova, 2008); distinción T–V | https://api.pageplace.de/preview/DT0400.9781040496503_A63395149/preview-9781040496503_A63395149.pdf |
| 76 | Martelle, W. W. & Shirai, Y. | 2023 | The Aspect Hypothesis and L2 Russian (*Frontiers in Language Sciences*) | 42 narraciones escritas + 42 orales; la tarea **oral** apoya más la Hipótesis del Aspecto; los principiantes no son consistentes | https://www.frontiersin.org/journals/language-sciences/articles/10.3389/flang.2023.1119026/full |
| 77 | Mikhaylova, A. | 2019 | What We Know about the Acquisition of Russian Aspect as a First, Second, and Heritage Language: State of the Art (*Heritage Language Journal*, 16(2)) | Distinción aspecto léxico (Vendler) vs. gramatical; >12 prefijos polisémicos; sufijo -(ы)ва-; accomplishment dinámico con dos pares aspectuales; el imperfectivo es el más difícil | https://brill.com/downloadpdf/view/journals/hlj/16/2/article-p183_4.pdf (DOI 10.46538/hlj.16.2.4) |
| 78 | Apresjan, V. | 2024 | Errors in foreign language acquisition as a multifaceted phenomenon: the case of Russian aspect (*Russian Linguistics*) | Nivel bajo: sustituciones perfectivo→imperfectivo; nivel alto: imperfectivo→perfectivo por disregard de la regla gramatical; sustituciones context-dependientes | https://link.springer.com/article/10.1007/s11185-023-09287-8 |
| 79 | Barros Garcia, B., Sánchez-Gómez, A. & Megía-Céspedes, M. T. | s. f. | Acquisition and Preference in the Usage of Verbal Aspect in Russian as a Foreign Language by Spanish L1 Learners (*CLAC*) | **51 aprendices L1 español** B1/B2 (U. Granada, 2021–2024); dificultad con usos no vistos en etapas iniciales; necesidad de optimizar secuenciación de materiales y tareas | https://revistas.ucm.es/index.php/CLAC/en/article/view/93380 |
| 80 | Ogneva, A. | 2020 | Análisis de errores e interferencias interlingüísticas en ruso como LE por aprendices hispanohablantes (*RELA*) | Errores **sintácticos más frecuentes que léxicos**; los más frecuentes: concordancia de género gramatical y **aspecto verbal** | https://dialnet.unirioja.es/descarga/articulo/7286588.pdf (registro RELA: https://rael.aesla.org.es/index.php/RAEL/article/view/349) |
| 81 | Quero Gervilla, Á. | 2003 | Análisis de errores en la enseñanza del caso en ruso a hispanohablantes (tesis, Dialnet) | La dificultad es doble: terminaciones variables + **adquisición de los significados de cada caso** | https://dialnet.unirioja.es/servlet/tesis?codigo=142591 |
| 82 | Nossalik, L. | s. f. | L2 Acquisition of Russian Outer Aspect (GASLA) | Resultados experimentales sobre la adquisición del aspecto externo en ruso L2 | http://www.lingref.com/cpp/gasla/9/paper1635.pdf |
| 83 | Artoni, D. | s. f. | Chapter 5. Case within the phrasal procedure stage (*Palgrave Macmillan*) | Adquisición del caso en la etapa de procedimiento fraseal (15 aprendices, L1 variados) | https://www.degruyterbrill.com/document/doi/10.1075/palart.7.05art/html |
| 84 | Universidad de Ekaterinburg (RFL) / Universidad de San Petersburgo | s. f. | TORFL / ТРКИ — Test of Russian as a Foreign Language | 6 niveles alineados con CEFR/ALTE: A1, A2, B1, B2, C1, C2 | https://testingcenter.spbu.ru/en/exams/russian/torfl.html y https://testingcenter.spbu.ru/ru/ekzameny/russia/trki.html |

### 5.2 Fuentes secundarias (blogs, tesis, resúmenes) — señaladas explícitamente como tales

| Fuente | Qué aporta | Estado |
|---|---|---|
| Azri (astemir.boziev), "FSRS vs SM-2: Is FSRS Better? 9,999 Anki Collections Tested" | Cifras comparativas SM-2 vs. FSRS (log loss 0.72 / RMSE 0.203 / AUC 0.603 para SM-2 original) | **No verificado en fuente primaria**: el README actual de `srs-benchmark` ya no lista SM-2. **No usar estas cifras en el diseño sin re-verificación.** |
| Verbamor (Colin Taylor), "The FSRS benchmark does not contain SM-2" | Señala explícitamente ese hueco documental | Consistente con lo verificado en el README actual |
| Remesal, V. N., "How Gamification Rewards Shape Motivation: A Self-Determination Theory Perspective" (DiGRA) | Lectura de SDT aplicada a rachas/XP/leaderboards | Marco teórico; los datos empíricos citados proceden de Deci et al. (1999), verificados en fuente primaria |
| Wang, H., Nguyen, T. T. & Zhiyin (2025), "Exploring the Impact of Gamification on User Engagement and Motivation: Gamification and Usability's Influence in Duolingo" | 24 participantes: 83,3 % completarían una lección diaria para no romper la racha; 7 de 9 reportan estrés/culpa | Tesis de posgrado; **no revisada por pares**; se usa solo como evidencia de experiencia de usuario |
| Ballon, C. (2025), "User-Centric Evaluation of Gamified Finnish Language App" (Theseus) | Estrés inducido por rachas; efecto de "reward stress" | Tesis de posgrado; no revisada por pares |
| ruspeach.com, "Levels of Russian language proficiency as a foreign language and their testing" | Tabla de mínimos léxicos ТРКИ: B1 = 2 300 activas; B2 = 6 000 / 10 000; C1 = 7 000 / 12 000; C2 = 8 000 / 20 000 | **Fuente secundaria no oficial**; los mínimos léxicos oficiales están en Андрюшина (2001) y en la normativa de 2014 del Ministerio de Educación de Rusia. No verificado en documento oficial en esta sesión |

### 5.3 Claims explícitamente **no verificados** en esta sesión (no usar como dato duro)

1. **Nivel exacto de partida del aprendiz en ruso** (A0 / A1). No hay ningún dato del usuario sobre su nivel de ruso; el diseño debe empezar con una prueba de nivel y no asumir nada.
2. **Volumen de horas disponible por semana** y horizonte temporal. No especificado en el encargo.
3. **Existe una prueba estandarizada de comprensión oral de ruso**: el ТРКИ incluye subpruebas de comprensión y producción, pero no he verificado el protocolo ni su estructura en esta sesión.
4. **Volumen de item banks** de frecuencia del ruso disponibles públicamente (p. ej., una lista de 5 000/10 000 lemas con lemas rusos frecuentes): no verificado. La existencia de "lexical minimums" oficiales está verificada (Andriushina 2001, citada en la nº 84); las listas concretas de frecuencia, no.
5. **Cobertura léxica medida sobre corpus real de ruso**: no he calculado ningún porcentaje de cobertura sobre un corpus ruso concreto; los umbrales (95–98 %) proceden de estudios sobre inglés y habría que recalibrarlos para el ruso.
6. **Tratar las declinaciones como tablas de paradigm a memorizar** y no como colocaciones: no es un hallazgo científico, sino una observación de diseño derivada de las recomendaciones de la evidencia (§3.5); queda etiquetada como tal.

### 5.4 Límites de esta búsqueda (declarados)

- La búsqueda se realizó con Exa (search tipo `deep`/`auto`/`lite` + `contents`), sin acceso a bases de datos con suscripción (APA PsycNet, WoS, Scopus, Taylor & Francis con texto completo). Varias fuentes son versiones de autor o preprints (NFSR en wgtn.ac.nz, PDFs de Purdue, PDF de riull.ull.es, HAL, ResearchGate). **Para cualquier decisión de diseño que se apoye en una cifra concreta, conviene confirmar el dato en la versión de editor.**
- No se ha encontrado ninguna revisión sistemática específica de **adquisición de la concordancia morfológica (género) en ruso L2**; sí hay evidencia adyacente (Ogneva 2020 la señala como error frecuente; Brooks et al. 2006/2011 trabajan la concordancia de género dentro del marco de la declinación). Es un hueco real de la literatura para hispanohablantes.
- No se ha encontrado metaanálisis específico del **intercalado en gramática L2** (solo en vocabulario: Brunmair & Richter; y L2 vocabulario: Libersky et al.). La recomendación de intercalar confusiones morfológicas es una **extrapolación razonada** de Brunmair & Richter, no un hallazgo verificado.
- El marco de FSRS está verificado con documentación oficial de la comunidad open-spaced-repetition (fuente primaria del algoritmo), no con un artículo revisado por pares. Las comparaciones con SM-2 en blogs **no** se han podido confirmar en el README vigente.
- La sombra de *shadowing* (segmental) es genuinamente inconcluyente según Whitworth & Rose (2025); no debe presentarse como técnica de eficacia probada.

---

## 6. Consecuencia directa para el diseño de la escuela (una página)

**Lo que NO se hace:** rachas, XP, medallas, leaderboards, frases sueltas, traducción literal como tarea nuclear, tablas de declinación como unidad de estudio, cuestionarios de opción múltiple como medida de progreso, "nivel de la app" como indicador.

**Lo que SÍ se hace, y con qué evidencia:**

| Componente | Evidencia que lo respalda |
|---|---|
| Motor de repaso espaciado con **FSRS** y retención objetivo declarada | srs-benchmark (350 M repasos), Settles & Meeder (2016) |
| Recuperación con pista → producción libre; separación ≥ 1 día; feedback reducido en repasos tardíos | Roediger & Karpicke (2006), Rowland (2014), Bjork & Kroll |
| Programación uniforme + adaptativa (no *expanding*) | Latimier et al. (2021) g = 0.034 n.s.; Mettler et al. (2018) |
| Corpus de lectura/audio al 98 % de cobertura, medido | Hu & Nation (2000), Nation (2006), Laufer & Ravenhorst-Kalovski (2010) |
| Biblioteca de input con *meaning-focused* + **comprensión incidental** medida | Webb et al. (2023), de Vos et al. (2018), Sangers et al. (2025) |
| Pipeline PI → SI (meaning primacy) → output → explicación explícita | VanPatten & Oikkenon (1996), Shintani (2015), Pouresmaeil & Wang (2026) |
| Sistema de casos por colocaciones, en el orden empírico, con animacidad/DOM al final | Cherepovskaia et al. (2022), Kempe & MacWhinney (1998), Madariaga et al. |
| Bloque HVPT temprano + audio nativo con reducción vocálica | Uchihara et al. (2025, 2024), Stinchkum (2025), Chrabaszcz et al. (2017) |
| *Shadowing* como práctica de output y fluidez | Whitworth & Rose (2025), Hamada (2018, 2019) |
| Métricas: cobertura, velocidad con comprensión, caso sin pistas de posición, log loss/RMSE/AUC, fluidez | §4.2 |
| Traffic light con datos, no con recompensas | Deci et al. (1999), Philpott & Son (2022), Koriat & Bjork (2006) |

**Siguiente paso natural (no ejecutado aquí):** un documento de especificación que traduzca estas doce reglas a un esquema de datos y a un motor de sesiones (4 strands × 3 modos de input × adaptadores FSRS), más la batería de ítems de línea base para las métricas de §4.2.
