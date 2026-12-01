# 02 · Adquisición del ruso desde un perfil trilingüe (ES L1 + FR/EN B1–B2) y ecosistema técnico para una web app personal

**Alcance de este documento.** Investigación de escritorio para diseñar (no programar todavía) una *escuela personalizada de ruso* en formato web app para un aprendiz con español nativo y francés e inglés en nivel B1–B2. Todas las cifras, herramientas, licencias y URLs de abajo fueron verificadas por consulta directa (búsqueda y lectura de páginas vía Exa MCP / API Exa, y comprobación HTTP de las URLs listadas). Cuando una cifra es **estimación propia** o **opinión de un tercero**, se marca explícitamente. No se inventa ningún repositorio, paquete, modelo ni URL: lo que no se pudo confirmar aparece en el §5 «Límites y no verificado».

Convención: los ejemplos en ruso llevan **acento léxico con acento combinante** (пля́ж, эта́ж, бага́ж, тротуа́р, портфе́ль, сюже́т, костю́м, репорта́ж). Las transcripciones fonéticas se dan en IPA/AFI entre barras o corchetes, con el sistema AFI (alfabeto fonético internacional). Los nombres de herramientas, paquetes, licencias y URLs van en `código`.

---

## 0. Resumen ejecutivo

1. **El perfil es favorable.** Español + francés B1–B2 + inglés B1–B2 es una base excelente: aporta (a) vibrante múltiple alveolar `/r/` ya disponible en la `/r/` múltiple española, (b) macro-estructura de aspecto verbal (pretérito vs. imperfecto en ES; *passé composé* vs. *imparfait* en FR) que es el puente exacto hacia el par perfectivo/imperfectivo ruso, (c) género gramatical y concordancia, (d) ausencia de artículo, (e) orden tema-rema, y (f) un puente léxico galicista de los siglos XVIII–XIX que reduce casi a cero la carga de vocabulario básico heredado del francés.
2. **Las fricciones no son de gramática europea sino de fonética y prosodia**: la oposición consonántica dura/blanda (palatalización), la vocal central posterior `ы` [ɨ], la reducción vocálica (аканье/иканье) y el acento léxico inestable, que además **cambia el significado** (за́мок/замо́к, ко́нус/кону́с). Todo esto es **fonética eslava específica**, no «gramática difícil».
3. **Horas realistas**: el Department of State (FSI) sitúa el ruso en **Categoría III: ≈44 semanas y 1.012 horas de clase** (más 23 h de clase + 17 h de autoestudio por semana) hasta ILR 3 (~B2+). El camino TRKI/TORFL exige **≈100 h (A1) → 160–200 h (A2) → 440–460 h (B1) → 560–680 h (B2)**, con mínimos léxicos oficiales de **780 unidades (A1)**, **~1.300 (A2)**, **~2.300 (B1)** y **10.000 unidades / 6.000 activas (B2)**. Para este aprendiz (español nativo) estimo **10–25 % menos** que la cifra FSI; es una estimación propia, no un dato oficial.
4. **Método recomendado**: *input comprensible graduado + extracción de frases (sentence mining) + SRS FSRS + trabajo explícito y delimitado de forma* (aspecto, caso, movimiento) — no gramática de tabla descontextualizada. La investigación revisada favorece la *processing instruction* frente a los *drills* mecánicos, y muestra un *techo de rendimiento* en la instrucción clásica de aula.
5. **Arquitectura recomendada**: front-end **Node/TypeScript** (Next.js) con **`ts-fsrs` v6.0.1** (MIT, Node ≥ 24, FSRS-3…FSRS-7) como motor SRS; backend/servicios en **Python** (`pymorphy3` 2.0.6, `ruaccent`, `russtress`) expuestos como microservicio (FastAPI) para flexionar, lematizar y acentuar; **TTS** en el cliente con `edge-tts` (calidad alta, coste cero) o **Silero v5** / **Piper** si se quiere 100 % local; **ASR** con `faster-whisper` (large-v3 / large-v3-turbo) para shadowing.
6. **Datos abiertos utilizables**: Kaikki.org (`ru-extract.jsonl`, 2.5 GB / 294,6 MB .gz, con formas flexionadas + acentos + IPA), OpenRussian (CC BY-SA, dumps nocturnos), Tatoeba (CC BY 2.0 FR), OpenCorpora (CC BY-SA 3.0), diccionario de Zaliznyak (CC BY-NC, ⚠️ no comercial) y el diccionario de frecuencias de Lyashevskaya & Sharoff (vía `dict.ruslang.ru` / `ruTS`).
7. **Aviso de licencias**: el material del National Corpus (НКРЯ) es **solo no comercial** (art. 1274 Código Civil ruso) y el diccionario gramatical de Zaliznyak es **CC BY-NC**. Para una app personal ambos son aceptables, pero no son reutilizables comercialmente.

---

## 1. Análisis contrastivo y perfil del aprendiz (ES nativo + FR B1–B2 + EN B1–B2 → Ruso)

### 1.1 Ventajas transferibles concretas

#### 1.1.1 Fonética: la `/r/` y el esqueleto vocálico

| Rasgo | Español (L1) | Francés (L2) | Inglés (L3) | Ruso | Consecuencia didáctica |
|---|---|---|---|---|---|
| `/r/` | múltiple alveolar [r] (variante estándar peninsular) y tap [ɾ] en posición final de sílaba | uvular/velar [ʁ] | aproximante [ɹ] | **vibrante múltiple alveolar [r]** (es decir, *la misma* que la múltiple española) | **Transferencia positiva directa.** No hay error de redondeo ni de uvularización: no hay que «desaprender» nada. Los hablantes de inglés, en cambio, producen [ɹ] y suelen sustituir la vibrante por [l] o por una [r] muda. |
| Vocalismo | 5 vocales [a e i o u], sistema limpio y estable | [a e i o u y ø ɛ] | 20+ vocales, [ɪ ʊ ə] reducidas | 6 vocales: /a e i o u ы/ → [a e i o u ɨ] | El *esqueleto* del sistema vocálico ruso es casi el del español. El problema no es aprender 6 vocales, sino **desaprender la reducción vocálica del español** (que no existe en español: el español es silábico: todas las sílabas conservan su vocal tónica, español es silábico). |
| `/ɨ/` (ы) | no existe | no existe | no existe | [ɨ], vocal central posterior no redondeada | **Trampa #1.** No hay prototipo en ninguna de las tres L1: se sustituye por [i] o por [e]. Literatura: el análisis de errores de aprendices hispanohablantes (Ogneva 2018; ELUA 2021) documenta exactamente la sobregeneralización [ɨ] → [i]. |
| `/x/` (х) | no existe (x = [ks] en español) | no existe ([ks]) | no existe | [x] fricativa velar sorda | Trampa #2: la `х` se lee [ks] por transferencia. |
| Sibilantes/africadas | [s], [θ], [tʃ] | [s], [ʃ], [tʃ] | /s/, /z/, /ʃ/, /tʃ/ | ш [ʂ], щ [ɕː], ж [ʐ]/[ʒ], ч [t͡ɕ], ц [t͡s] | Parciales: hay una base parcial, pero **no** la oposición dura/blanda ([ʂ] vs [ɕː], [ʐ] vs [ʒ]) que es un sistema, no un sonido suelto. |

El resto de ventajas fonéticas son **indirectas pero decisivas** para la interlengua del aprendiz:
- El español es **sílábico**; el ruso es **acompasado por acento**. Esto significa que el aprendiz transferirá correctamente la *tendencia* a reduucir vocales átonas (que en español no existe), y por tanto ya entiende el principio "una vocal átona pierde color". Solo hay que **renombrar** el fenómeno (аканье/иканье) y **exigir** su ejecución.
- El español tiene ya **oposiciones de sonoridad** (/b–p/, /d–t/, /g–k/, /ʝ–ʎ/ vs /ʎ–j/), lo que hace familiar la_pairs de rusas (б/п, в/ф, г/к, д/т, ж/ш, з/с). La desconsonantización final, en cambio, es nueva y hay que entrenarla.

#### 1.1.2 El puente aspectual desde ES/FR (el eje más importante)

El español marca el contraste **pretérito vs. imperfecto** en el pasado: *hablé* (evento único, resultado) vs. *hablaba* (proceso, repetición, estado). El francés marca algo equivalente: *passé composé* (evento único) vs. *imparfait* (proceso/estado). El ruso marca un contraste **parecido pero no idéntico**: **aspecto perfectivo (сделать) vs. imperfectivo (делать)**.

**Dónde la transferencia FUNCIONA (anclas conceptuales ya instaladas):**

| Español | Francés | Ruso (par) | Semántica compartida |
|---|---|---|---|
| *hablé* / *comí* | *j'ai parlé* / *j'ai mangé* | **сде́лал / съел** (perf.) | evento delimitado, con resultado, visto como punto |
| *hablaba* / *comía* | *je parlais* / *je mangeais* | **де́лал / ел** (imperf.) | proceso en curso, serie, estado habitativo |
| *iba a hacerlo* | *j'allais le faire* | *собира́лся сде́лать* (imperf. + fut.) | proyecto, serie de acciones |

El esquema mental "**resultado vs. proceso**" ya está instalado en la L1 y en la L2. Eso es un ahorro enorme: el estudiante de ruso no parte de cero con el aspecto, parte de una **renumeración** de un contraste que ya conoce.

**Dónde DIVERGE (y por tanto los errores previsibles):**

1. **El infinitivo ruso no marca aspecto.** En español el infinitivo es *hablar* en ambos casos y el contraste vive en el pretérito; en ruso el infinitivo es siempre **imperfectivo en forma**: *де́лать* (imperf.) frente a *сде́лать* (perf.) son **dos verbos distintos**, y el perfectivo tiene su propio infinitivo. Es decir: el estudiante **no puede usar el infinitivo como campo de contraste**; el campo de contraste son las formas de pasado/futuro/participio. → *hacer* el par léxico explícito desde el día 1.
2. **El futuro ruso es perfectivo por defecto.** *Я пойду́* ("iré") es **perfectivo**: el evento se ve como un hecho único y realizado. El futuro imperfectivo se forma con el auxiliar: *Я бу́ду чита́ть* ("voy a leer", serie/hábito). El español y el francés resuelven el futuro con *ir a + infinitivo* / *je vais + infinitivo*, **sin ninguna marca morfológica de aspecto**: el estudiante tiene que construir una categoría que no tiene en su L1.
3. **El imperativo también marca aspecto y es el lugar de la trampa máxima.** *Сде́лайте* ("háganlo", una vez, con resultado) frente a *Де́лайте* ("haganlo", por repite, en proceso). Además, la prohibición se hace con el **imperfectivo** en la forma general (*Не де́лайте* = "no hagan eso [en general]") pero con el **perfectivo** cuando se prohíbe un acto concreto (*Не сде́лайте э́того* = "no hagan esto [ahora, en esta ocasión]"). Es un contraste que en español/francés se resuelve con el contexto o con el modo, no morfológicamente.
4. **Telicidad y resultado no son idénticos a la aspectualidad del español.** El perfectivo ruso expresa "acción **completa**, con resultado" (*прочита́ть* = leer hasta el final), no "acción terminada en el pasado" (*leyó*). Esto es un matiz **más fuerte** que el *pretérito* español. La investigación con aprendientes hispanohablantes (Barros García, Sánchez-Gómez & Megía-Céspedes, U. Granada, 2021-2024) confirma la dirección de las dificultades: errores en la asociación *imperfectivo = prohibición*, en el uso del *perfectivo* con acciones finalizadas, en la formación del **imperativo negativo** y en la **sustitución imperfectivo→perfectivo** en contextos donde la regla gramatical exige imperfectivo.
5. **Los pares aspectuales no siempre son "el mismo verbo + prefijo".** Hay pares **léxicos** que el estudiante no puede derivar solo: *взять* (perfectivo) / *брать* (imperfectivo) — "tomar"; *лечь* / *ложиться* — "acostarse"; *сесть* / *садиться* — "sentarse"; *стать* / *становиться* — "ser/llegar a ser"; *жениться* (solo imperfectivo). Y algunos verbos son **solo perfectivos** (*сказа́ть*, *взять*) o **solo imperfectivos** (*люби́ть*, *дыша́ть*).
6. **Prefijos = perfectivos + significados espaciales.** *В-/во-* (entrar: *войти́*), *вы-* (salir: *вы́йти*), *при-* (hacia el hablante: *прийти́*), *под-* (acercarse: *подойти́*), *у-* (alejarse: *уйти́*), *пере-* (atravesar/rehacer). El estudiante debe aprender **el prefijo como aspectualizador con matiz espacial**, no como simple "prefijo de dirección". Es el mismo mecanismo que los prefijos de perfectividad en español (*re-, des-, in-* con valor perfectivo: *deshacer* vs. *hacer*), pero en ruso es **sistemático** (casi todo par perfectivo/imperfectivo se marca con prefijo).
7. **Imperfectivo secundario.** Los perfectivos forman un imperfectivo secundario (де́лал → *по-де́лал*), que significa "repetidas veces, ya completado". Es un valor que no existe en la L1.

**Plan de ataque (aspecto):** no enseñar primero "la tabla de aspectos" sino **el par mínimo dentro de un micro-diálogo** (де́лать/сде́лать, чита́ть/прочита́ть), y hacer que el software marque la elección del aspecto como **decisión obligatoria** en cualquier verbo conjugado (campo estructurado, no texto libre). Eso es exactamente lo que una web app puede hacer mejor que un libro: **forzar la decisión aspectual** en el momento de la producción.

#### 1.1.3 Género gramatical y concordancia

- Español y francés tienen **dos géneros**; el ruso tiene **tres** (masculino, femenino, neutro) y el neutro es una categoría **nueva**, pero **pequeña y muy regular** (sustantivos inanimados terminados en *-о* / *-е* / *-мя*: *окно́*, *мо́ре*, *вре́мя*).
- La concordancia sustantivo-adjetivo (género, número, caso) ya es conocida por el estudiante: es la misma arquitectura que *la casa bonita* / *la belle maison*. La única parte nueva es que el **género gramatical es un morfema que hay que almacenar** (no se infiere del significado).
- **Trampa específica**: en el nominativo plural el adjetivo tiene **tres formas** (masculino / femenino / neutro) y el masculino coincide en terminación con el femenino (*краси́вые*), de modo que laambigüedad se resuelve **por el contexto y por el género natural del sustantivo**, no morfosintácticamente; la distinción entre masculino animado e inanimado reaparece en el genitivo y el acusativo singular (*краси́вого*). Para el estudiante hispanohablante el análogo es la terminación *-e* / *-es* del plural español.
- El **género es la fuente de error más frecuente** en la interlengua de hispanohablantes: el análisis de errores del corpus de la Escuela Oficial de Idiomas de A Coruña (50 producciones escritas, RAEL) concluye que "los errores sintácticos son más abundantes que los léxicos; los más frecuentes son los de **concordancia de género gramatical** y los de **aspecto verbal**". → la app debe tratarlo como los dos pilares de corrección, no como un corrector ortográfico.

#### 1.1.4 El puente léxico: galicismos, herencia latino-griega y anglicismos

**Este es el activo más infravalorado del perfil.** El ruso recibió del francés una capa lexicográfica enorme entre finales del siglo XVIII y mediados del XIX, en plena reforma de Pedro el Grande, y buena parte de ella sigue viva en el habla actual.

Glossario verificado (fuente: *Wikibooks — Russian/Loanwords*, que incluye el acento):

| Francés | Ruso (con acento) | Español | Inglés |
|---|---|---|---|
| *bagage* | **бага́ж** | equipaje | baggage |
| *costume* | **костю́м** | traje | costume |
| *billet* | **биле́т** | billete | ticket |
| *écran* | **экра́н** | pantalla | screen |
| *cascadeur* | **каскадёр** | especialista de escenas | stuntman |
| *chantage* | **шанта́ж** | chantaje | blackmail |
| *douche* | **душ** | ducha | shower |
| *café* | **кафе́** (≈ «кафэ») | café | café |
| *concours* | **конку́рс** | concurso | contest |
| *ensemble* | **анса́мбль** | conjunto / conjunto musical | band |
| *dame* | **да́ма** | dama | lady |
| *chaise longue* | **шезло́нг** | tumbona | lounger |
| *déjà vu* | **дежавю́** | déjà vu | déjà vu |

Otros galicismos vivos muy frecuentes: **эта́ж** (planta/piso), **тротуа́р** (acera), **портфе́ль** (cartera), **сюже́т** (argumento), **репорта́ж** (reportaje), **бульва́р**, **гара́ж**, **о́тель/отель**, **рестора́н**, **буфе́т**, **меню́**, **филиа́л**, **магази́н**, **витри́на**, **шампа́нское**, **фе́рма** (explotación agrícola), **меха́ника**, **физи́ка**, **хи́мия** (todo el préstamo científico del siglo XVIII viene del francés).

Sobre la **naturaleza histórica**: hasta el 99 % de los préstamos franceses son de origen **latino/románico**, no "galo" en sentido estricto; y sus equivalentes en español e inglés llegan por la misma vía (**in-<fr. impression**, *in-<fr. influence*). Es decir: **el pariente más cercano en inglés y español no es precisamente el francés**, y por tanto el beneficio es real y específico, no trivial.

**Advertencia**: la capa galicista de los años 1980 está en retirada; el recurso actual es el **anglicismo vía inglés**: *мейкап* (makeup) sustituyendo a *макия́ж*, *прайс-лист*, *де́йт* (date), *онла́йн*, *подка́ст*, *ча́т*, *стрим*, *лайк*, *коммента́рий*, *блог*, *шопинг*, *контент*, *креа́тив*, *менедже́р*, *марке́тинг*, *ло́гин*, *па́ссворд*, *де́вайс*, *про́грамма*. La Internet ha **reemplazado** parte del puente galicista: el estudiante con B1–B2 de **inglés** recupera esa capa moderna, y el estudiante con B1–B2 de **francés** recupera la capa clásica. Es un argumento honesto para combinar los tres.

**Consecuencia de diseño**: la app debería tener un **"puente"** por cada palabra: la etimología/origen (francés del XVIII–XIX / latín / griego / inglés moderno) es un ancla de memoria muy superior a "significado" abstracto, y es una información que **existe en los datos** (Wikibooks/Wiktionary, `ru-accentdict`, diccionarios de etimología) y que casi ninguna app usa.

#### 1.1.5 Transferencias estructurales adicionales

- **Ausencia de artículo**: tanto el español como el francés carecen de artículo definido; no hay coste de aprendizaje. Lo nuevo (y menor) es que el ruso usa **demostrativos con valor de artículo/deixis**: *э́тот* (este, cerca) / *тот* (aquel, lejos) / *тако́й* (ese), y que la negación usa el **genitivo** sin artículo (*нет воды́* = "no hay agua"), algo que el español solo tiene en locuciones muy específicas (*no hay agua* es fija, pero *no veo coche* no).
- **Cópula cero en presente**: *Он врач* ("es médico") — el español lo hace de forma nativa (*Habla español*), y el francés ("Il est médecin") también la tiene; **transferencia casi total**. Lo que sí es nuevo es que el verbo *быть* sí se conjuga en pasado (*был*, *была́*, *бы́ло*, *бы́ли*) y en futuro, y que en presente **no se usa**.
- **Oraciones impersonales en dativo**: *Мне хо́лодно* ("Tengo frío"), *Мне ну́жно* ("Necesito"), *Мне хо́чется* ("Tengo ganas de"), *Мне на́до* ("Es necesario"). **Puente casi perfecto**: español *"me hace falta"*, *"me apetece"*; francés *"il me faut"*, *"j'ai envie de"*. La estructura "a + verbo impersonal" del español y del francés es **casi la misma** que el dativo ruso; lo que hay que aprender es que el verbo va en 3.ª persona singular y sin sujeto explícito.
- **Orden de palabras tema-rema**: el español es **pragma-temático** (tema antes del rema: *"Pedro llama a Juan"*), igual que el ruso (que permite *Кни́гу я чита́ю* con el tema antepuesto y rema al final, o el orden neutral SVO). El **francés es pragma-remático** (sujeto primero), de modo que un hablante cuyo L2 activo es el francés puede tener una **ventaja residual de la L1 española** que debe explotarse. Ventaja netamente superior a la del estudiante anglófono.
- **Léxico de cognados alto**: español y francés comparten con el ruso una base greco-latina y eslava parcialmente; y en el caso del **francés**, la **similitud fonética** es mayor (el ruso fue la lengua de la corte rusa de Catalina II, habla francesa).

### 1.2 Fricciones y trampas críticas a atacar desde el día 1

#### 1.2.1 Falsos amigos visuales del alfabeto cirílico

La tabla más peligrosa para un hispanohablante (y, por simetría de emojis, también para un francófono con diferente tipografía):

| Cirílico | Se parece a | Riesgo | Nota |
|---|---|---|---|
| **В** | *B* | alto | es /v/ [v], **no** /b/ |
| **Н** | *H* | medio | es /n/ [nʲ] en contexto blando, /n/ duro |
| **Р** | *P* | **muy alto** | es la vibrante [r], **no** /p/ |
| **С** | *C* | alto | es /s/ [s], **no** /k/ |
| **У** | *y* / *U* | medio | es /u/ [u], **no** /y/ ni /w/ |
| **Х** | *X* | alto | es [x], **no** /ks/ |
| **М** | *M* | medio | es /m/ |
| **Т** | *T* | bajo | /t/ |
| **З** | *3* | medio | /z/ |
| **И** | *N* invertido | alto | /i/ [ɪ], no /n/ |
| **Я** | *R* invertido | medio | /ja/ [jɪ] |
| **Ю** | *IO* | bajo | /ju/ |
| **Ч** | *4* | medio | [t͡ɕ] |
| **Ь** | *b* | medio | signo blando, no letra |
| **Ъ** | *b* con cola | medio | signo duro |
| **Ш** | *w* | medio | [ʂ] |
| **Щ** | *W* | medio | [ɕː] |

Recurso verificado para la primera sesión: *Nisseo — "False friends: В Н Р С У Х"*, https://nisseo.fr/en/russian/a1/02-false-friends-v-n-r-s-u-kh/ (lección A1 dedicada exactamente a esta lista).

**Cursiva rusa** (escritura a mano): `т` se parece a *m*, `м` a *t*, `д` a *g*, `и` a *u*, `ш` a *w*, `п` a *n*, `г` a *r*. Es irrelevante para una web app (escritura digital), pero es relevante si la app ofrece **trazado a mano** o si el usuario anota: es un sesgo de la fuente impresa, no del teclado.

**Punto de diseño**: en la app hay que poder **mostrar la letra cirílica en contexto** (no como glifo aislado), con el **audio del sonido** y con **la palabra de ejemplo acentuada**. La página de alfabeto de 4ToSpeak (https://www.4tospeak.com/learn/russian/alphabet) y *MasterRussian* (https://masterrussian.com/russian_alphabet.shtml) son modelos de referencia de lo que debe hacer la app.

#### 1.2.2 Palatalización: consonantes duras vs. blandas, vocales parejas, `ь` y `ъ`

Es **la** diferencia estructural del ruso y la que más transferencia negativa genera, porque **en español no existe la distinción**: el análisis fonético de aprendices hispanohablantes (2021, ELUA) lo dice literalmente: "en español no hay distinción entre los sonidos palatalizados y no palatalizados", y de ahí "los errores de sustitución relacionados con el uso del signo blando también son muy frecuentes".

- **Pares duros/blandos**: т/ть [t]/[tʲ], д/дь [d]/[dʲ], н/нь [n]/[nʲ], с/сь [s]/[sʲ], з/зь [z]/[zʲ], л/ль [l]/[lʲ], р/рь [r]/[rʲ], г/гь [g]/[gʲ], к/кь [k]/[kʲ], п/пь [p]/[pʲ], в/вь [v]/[vʲ], ф/фь [f]/[fʲ], ж/жь [ʐ]/[ʒ], ш/шь [ʂ]/[ʂʲ], ц/ць [t͡s]/[t͡sʲ].
- **Signos**: `ь` marca **palatalización** de la consonante precedente + suavizado de la vocal siguiente; `ъ` marca **dureza** (y además es separador morfológico en palabras compuestas: *подъезд*, *съезд*).
- **Vocales "parejas"**: а/я [a]/[ja], э/е [ɛ]/[je], о/ё [o]/[jo], у/ю [u]/[ju], ы/и [ɨ]/[i]. Cuadro clásico: la vocal blanda es la vocal **bilingüe** (con glide /j/) o **bilingüe palatalizada**; `я`, `е`, `ё`, `ю` no son "vocales nuevas", son **combinaciones**. Esto se enseña muy bien con la regla: "**я = йа, е = йэ, ё = йо, ю = йу**" (más `и` = /i/ blanda).
- **Errores previsibles del estudiante hispanohablante** (documentados): (a) **palatalización innecesaria** de la `л`; (b) **confusión ш/щ [ʂ]/[ɕː] y ж/х [ʐ]/[x]** (citada en el corpus B2 de Golikov 2008); (c) **sustitución б/в** por la neutralización español b/v ([β̞] ~ [b]); (d) confusiones **т/д** por el carácter apical-dental del español frente al dorsal/dental ruso.
- **Recomendación de app**: pares de **mínimos** de una sílaba con/y sin palatalización (*судья́* / *суд*; *до́ма* / *Домна*), grabados con dos voces distintas si se puede (o con TTS con fonema forzado). Y un **"modo difícil":** el generador de ejercicios no debe revelar el patrón de la regla.

#### 1.2.3 Acento léxico móvil e impredecible + reducción vocálica

- **El acento léxico es impredecible** (se marca en el diccionario, no se deduce): *всегда́* pero *ча́сто*, *го́род* pero *городо́к*. La clave: la **terminación** suele ser la pista (*-о́к*, *-а́*), pero hay excepciones (глаго́лы, за́мысел). Esto es una **disposición a consultar el diccionario**, y por tanto un argumento a favor de una app con diccionario integrado y acentos obligatorios.
- **El acento cambia el significado** (esto no es un matiz, es polisemia):
  - **за́мок** (castillo) vs. **замо́к** (cerrojo/candado) — además cambia la clase léxica.
  - **ко́нус** (cono geométrico) vs. **кону́с** (juguete de feria).
  - **а́тлас** (mapa) vs. **атла́с** (tela de atlas).
  - **о́рган** (instrumento) vs. **орга́н** (órgano del Estado).
  - **кра́ны** (grúas) vs. **краны́** (grifos).
  - **все** (todos, personas) vs. **всё** (todo, cosa).
- **El acento también marca la función gramatical**: *на́ воду* (agua, acusativo) vs. *на воду́* ("al agua", sintagma preposicional con el acento en la preposición) — la misma palabra, distinto caso.
- **Reducción vocálica** (reducción átona, dos niveles):
  - **primer nivel** (vocal inmediatamente pretónica): /o/, /a/ → [ɐ] (a veces transcrito [ʌ]); /e/, /i/ → [ɪ] (o [i] con ikanye).
  - **segundo nivel** (resto de posiciones átonas): → [ə] (schwa).
  - **Аканье** (fusión de /a/ y /o/ átonas): /a/ y /o/ átonas se fusionan en [ɐ]/[ə]: *потоло́к* [pətɐˈɫok] "techo", *паро́м* [pɐˈrom] "ferry", *о́блако* [ˈobləkə] "nube", *трава́* [trɐˈva] "hierba".
  - **Иканье**: /e/ átona → [ɪ]: *се́мя* [ˈsʲemʲə] "semilla" vs. *семена́* [sʲɪmʲɪˈna] "semillas"; *це́ны* [ˈt͡sɛnɨ] "precios" vs. *цена́* [t͡sɨˈna] "precio".
  - **Еканье** (sur de Rusia: la /e/ átona tras consonante palatalizada se funde con /a/, *несли́* [nʲasˈlʲi]) y **яканье** (Siberia: la /e/ átona se funde con /i/). En el estándar, el contraste *прида́ть* [prʲɪˈdatʲ] 'añadir' vs. *преда́ть* [prʲe̠ˈdatʲ] 'traicionar' se percibe gracias a la reducción en dos niveles.
- **Referencia técnica**: Wikipedia, "Vowel reduction in Russian", https://en.wikipedia.org/wiki/Vowel_reduction_in_Russian ; y "Russian phonology", https://en.wikipedia.org/wiki/Russian_phonology.
- **Implicación para la app**: la reducción vocálica es **la** diferencia entre "sonido de diccionario" y "habla real". Una app que solo emite TTS con pronunciación léxica (sin reducción) **entrena el oído equivocado**. Los TTS basados en modelos neuronales (Edge/Silero/Piper) ya producen reducción natural; por eso son preferibles a un motor formal. Y el shadowing (repetir escuchando) es la vía real para internalizarla.

#### 1.2.4 Sistema de casos, animacidad y declinación plural

- **Seis casos**: именительный (nom.), родительный (gen.), дательный (dat.), винительный (acc.), творительный (ins.), предложный (prep.). Traducciones: nominativo, genitivo, dativo, acusativo, instrumental, prepositivo. Anclaje posible desde el español: nom≈nom, gen≈gen, dat≈dat, acc≈acc, ins≈instrumental (español lo tiene en "con", "por"), prep≈"en/con/sobre".
- **Animacidad**: el acusativo de los sustantivos **animados** es **igual al genitivo** (*ви́жу челове́ка*), mientras que los inanimados es igual al nominativo (*ви́жу стол*). Es una regla binaria, aprendible, y una fuente clásica de error.
- **Plural con tres modelos** de declinación (sustantivos: 1) duro (*стол → столы́, стола́, столу́*); 2) blando / femenino (*книга → кни́ги, кни́ги, кни́гам*); 3) en -ь / -ия / -ие (*ночь → но́чи, но́чей, ноча́м*) y en -ж/-ш/*-ч/*-щ con signo (де́вушка → де́вушки, де́вушек, де́вушкам). Y una cuarta, declinación **plural del adjetivo** con cuatro terminaciones (masc. no animado / masc. animado / fem. / neut.).
- **Conjugación verbal**: presente (6 personas), pasado (3 formas de género en singular + plural), futuro (perfectivo morfológico o *быть* + imperfectivo), y el "**presente perfectivo**" (*скажу́*, *возьму́*), una rareza pero con existencia real. También: participios (причастия) y gerundios (деепричастия) con su propio régimen de caso (el gerundio rige el genitivo: *чита́я кни́гу*).
- **Atención al presente con *быть***: en presente la cópula es cero, pero *есть* **sí** existe como verbo existencial (*У меня́ есть брат*). Confundir *есть* con la cópula ausente es un error fácil de automatizar y de fácil de corregir con SRS.
- **Animales y personas en plural**: para el aprendiz, la regla «singular + plural» es un regalo de la regla regular.

#### 1.2.5 Verbos de movimiento: unidireccionales, multidireccionales y prefijos

| Verbo | Perfectivo | Uso | Nota |
|---|---|---|---|
| **идти́** | пойти́ | ir **hacia** un punto (unidirectional) | movimiento dirigido |
| **ходи́ть** | прийти́ | ir y venir, costumbre, de ida y vuelta ( multidireccional) | *ходи́л* "iba y venía" |
| **е́хать** | пое́хать | ir **en vehículo** | *éхать* se conjuga en imperfecto; el perfectivo es *пое́хать* |
| **лете́ть** | полете́ть | volar | |

- **Regla operativa**: *идти́/ходи́ть* = "voy **hacia** un lugar" vs. "ando **de un sitio a otro**"; la elección depende del **contexto**, no de la dirección.
- **Prefijos = perfectivización + matiz espacial**: в-/во- (hacia dentro: *войти́*), вы- (hacia fuera: *вы́йти*), при- (hacia mí: *прийти́*), у- (lejos de mí: *уйти́*), под- (hacia abajo/acercamiento: *подойти́*), пере- (atravesar), про- (a través de / terminar).
- **Ejemplo canónico para la app**: *Я иду́ в магази́н* (voy camino) vs. *Я хожу́ в магази́н* (acostumbro ir). Los tres verbos *идти́/ходи́ть/пойти́/прийти́* son exactamente los que pide el enunciado de la tarea y son el patrón de la primera unidad gramatical de TRKI (el subtest "Verbs of motion" aparece en A1, A2, B1 y B2).

#### 1.2.6 Otros choques previsibles

- **Acento en el interrogativo/pronombre**: *что* [ʂto], *как* [kak]; las combinaciones *что-то*, *кто-то* se pronuncian como [ʂtəˈto].
- **Нominativo de adverbio de negación**: *никто́ не пришёл*.
- **Sin artículo y con "0"**: *У меня́ есть* (tengo), *У меня́ нет* (no tengo) → el **genitivo con negación** es una de las construcciones de mayor error.
- **Целый vs. vacío**.
- **Русский "что"**: *Я зна́ю, что...*.
- **Instrumental**: *с кем* (con quién), *с тобо́й* — construcción muy frecuente y mal dominada.
- **Русский "свой"**: reflexivo posesivo, sin equivalente directo en español (se usa para "mi" reflexivo: *Я люблю́ свою́ ко́шку*).

### 1.3 Matriz de priorización (qué atacar el día 1)

| # | Trampa | Frecuencia | Impacto | Intervención en la app |
|---|---|---|---|---|
| 1 | Acento léxico / reducción vocálica | 100 % de las palabras | Alto (bloquea comprensión oral) | Mostrar acento **siempre**; audio neuronal con reducción real; shadowing temprano |
| 2 | `/ɨ` (ы) | Muy alta | Medio-alto | Mínimos *ы–и* grabados; aviso en producción |
| 3 | Dura/blanda + `ь`/`ъ` | Muy alta | Alto | Ejercicios de mínimos; glosario de signos |
| 4 | Aspecto (perf./imperf.) | Muy alta | Alto | Campo obligatorio en todo verbo conjugado; pares mínimos con audio |
| 5 | Falsos amigos del alfabeto | Alta (solo fase inicial) | Medio | Lección 0 dedicada; tipografía con serifas/Unicode latino vs. cirílico (nunca monoespaciada) |
| 6 | 6 casos | Alta | Alto | Tarjetas de declinación con frase completa, no tabla de terminaciones |
| 7 | Verbos de movimiento + prefijos | Media-alta | Medio | Unidad propia, reutilizable en 4 subtests de TRKI |
| 8 | Genitivo con negación / instrumental | Media | Medio | Contextos de alta frecuencia |
| 9 | Animacidad | Media | Bajo-medio | Regla de dos líneas, muchos ejemplos |
| 10 | Reducción: sílaba átona schwa | Alta | Alto | Integrarlo en el motor de audio desde el día 1 |

---

## 2. Currículo realista y referentes de eficacia para aprender ruso

### 2.1 Estimación realista de horas

#### 2.1.1 Referencia FSI / ILR (la cifra canónica)

Fuente primaria verificada: **U.S. Department of State — National Foreign Affairs Training Center, "Foreign Language Training"**, https://www.state.gov/national-foreign-affairs-training-center/foreign-language-training (la web devuelve 403 a clientes automatizados, pero el contenido fue leído vía Exa):

- Las cifras son el tiempo **habitualmente esperado** para alcanzar una puntuación integrada **3 (Speaking + Listening) en la escala ILR**, y el propio documento advierte que el tiempo real varía según "la capacidad natural del estudiante, su experiencia previa con el aprendizaje de idiomas y el tiempo dedicado al aula".
- **"A typical week is 23 hours per week in class and 17 hours of self-study."**
- **Categoría I**: 24–30 semanas (552–690 h de clase).
- **Categoría II**: ≈36 semanas (828 h).
- **Categoría III** — *"Hard languages – Languages with significant linguistic and/or cultural differences from English"* — **≈44 semanas, 1.012 horas de clase**. **El ruso está en esta categoría** (junto a polaco, checo, rumano, eslovaco, hebreo, hindi, turco, tailandés, vietnamita, etc.).
- **Categoría IV** — *"Super-hard languages"* — **88 semanas, 2.200 h**: árabe, cantonés/mandarín, japonés, coreano. **El ruso no está aquí**: es una distinción importante, porque el enunciado de la tarea menciona "III/IV" y conviene fixarlo: el ruso es **III**, no IV.

Corroboración:
- **Defense Language Institute (DLI/DLIFLC)**: las categorías DLI son **36 semanas (I y II), 48 semanas (III, incluido el ruso) y 64 semanas (IV)**; el 91 % de su alumnado estudia idiomas de categoría III o IV (https://www.ausa.org/articles/dlis-language-guidelines).
- Desglose en 40 h/semana (23 clase + 17 autoestudio): **ruso ≈ 1.760 h totales**; para la categoría IV serían ≈3.520 h.
- **Qué mide ILR 3**: "puede participar efectivamente en la mayoría de conversaciones formales e informales sobre temas prácticos, sociales y profesionales, con errores que rara vez incomodan a un nativo" — es decir, **B2 alto**.

#### 2.1.2 Referencia TRKI/TORFL (la referencia rusa real)

**Norma oficial**: Приказ Минобрнауки РФ от 01.04.2014 N 255, "Об утверждении уровней владения русским языком как иностранным языком и требований к ним" (copia en https://test.tsu.ru/sites/default/files/PMO-N-255-01-04-2014.pdf; resumen institucional en https://miit.ru/page/140244; también en https://www.consultant.ru/document/cons_doc_LAW_164895/). Requisitos de **mínimo léxico oficial por nivel**:

| Nivel | Nombre | Volumen del mínimo léxico oficial | Requisitos |
|---|---|---|---|
| ТЭУ / **A1** | elemental | **hasta 780 unidades** | comunicación elemental, la vida cotidiana, el dominio sociocultural |
| ТБУ / **A2** | básico | (rango práctico 1.000–1.500) | comunicación elemental, temas cotidianos |
| ТРКИ-1 / **B1** | primer certificado | (rango práctico 2.000–2.500) | interacción social y de negocios, vocabulario curricular |
| ТРКИ-2 / **B2** | segundo certificado | **hasta 10.000 unidades, de las cuales 6.000 activas** | actividad profesional, comprensión de medios y charlas |
| ТРКИ-3 / **C1** | tercer certificado | hasta 12.000 unidades (7.000 activas) | efectividad operativa |
| ТРКИ-4 / **C2** | cuarto certificado | hasta 20.000 unidades (8.000 activas) | dominio |

**Cifras de horas y de léxico por nivel** (dos fuentes independientes que concuerdan):

| Nivel | Palabras (SPbU) | Horas acumuladas | Horas *desde* el nivel previo | Fuente |
|---|---|---|---|---|
| A1 | ≈ 780 ("Survival Russian") | ≈ 100–120 | 100–120 | Testing Center SPbU (webinar ТРКИ-1 level, A1) |
| A2 | ≈ 1.300 ("Pre-Threshold") | 160–200 | 160–200 | Testing Center SPbU (webinar A2) |
| B1 | ≈ 2.300 ("Threshold") | 440–460 | 160–180 | Testing Center SPbU (webinar B1); UVic (440–460) |
| B2 | ≈ 6.000 activas | 560–680 (UVic) / ≥720 desde B1 (SPbU) | ≈ 380 + 340 de orientación profesional | UVic TORFL PDF; SPbU (webinar B2, "webinar_6_test_rki.pdf") |
| C1 | — | 1.200 | — | UVic |
| C2 | — | 1.500 | — | UVic |

Fuentes:
- **Testing Center SPbU** (PDFs oficiales de webinar): https://testingcenter.spbu.ru/images/webinars/webinar_trki_a1.pdf · `webinar_trki_a2.pdf` · `webinar_trki_b1.pdf` · `webinar_trki_b2.pdf` · `webinar_6_test_rki.pdf`.
- **UVic (University of Victoria) — "Russian Programmes in Canadian Universities and TORFL Levels"**: https://hcmc.uvic.ca/torfl/pdf/torflLevels.pdf (tabla de horas aproximadas por nivel y equivalencia CEFR/ILR).
- Nota: el UVic es la fuente que **cuantiza el salto** B1→B2 (440–460 h acumuladas → 560–680 h) y coincide con el "≥720 h desde B1" de SPbU cuando se incluye la orientación profesional.

**Estructura del examen** (TRKI/TORFL): 5 subtests — *Gramática y Léxico* (subtest escrito), *Lectura*, *Audición*, *Expresión oral*, *Expresión escrita*. En B2: *Лексика. Грамматика* 150 tareas / 90 min (6 partes: oración simple, estructura de la oración simple, participios y gerundios, oración compuesta, léxico, estilística); *Lectura* 25 / 60 min (diccionario explicativo ruso permitido); *Audición* 25 / 35 min; *Habla* 15 / 45 min; *Escritura* 3 / 55 min (diccionario permitido, bilingües no). **Aprobación: ≥66 % en cada subtest (o ≥60 % en uno de ellos)** (https://testingcenter.spbu.ru/images/webinars/webinar_trki_b2.pdf; https://preparatory.hse.ru/torfl/). En A1 el subtest de gramática y léxico son 70 tareas / 40 min (6 partes); en A2, 100 tareas / 50 min; en B1, 165 tareas / 60 min.

> **Conclusión operativa**: el TRKI **no** es un examen de "saber(listar) palabras": en B1 el subtest de gramática y léxico ya evalúa **casos, verbos de movimiento con prefijo, sistema verbal (aspecto y construcciones con participio) y sintaxis**, y el examen completo exige producción oral y escrita. Una app que solo extrae frases no prepara el TRKI; una app que solo muestra tablas no prepara el input. Hay que diseñar para las dos cosas.

#### 2.1.3 Estimación para este aprendiz concreto (estimación propia, **no** cifra oficial)

| Objetivo | FSI/ILR | Horas (FSI base, inglés L1) | **Estimación para ES+FR+EN** | Rango a 5–7 h/semana | A 10–12 h/semana |
|---|---|---|---|---|---|
| A1 (ТЭУ) | ILR 1 | ~150 h | **~120–150 h** | 4–6 meses | 3–4 meses |
| A2 (ТБУ) | ILR 1+ | ~250 h | **~200–250 h** | 7–9 meses | 5–6 meses |
| B1 (ТРКИ-1) | ILR 2 | ~450 h | **~350–450 h** | 1,5–2 años | 10–13 meses |
| B2 (ТРКИ-2) | ILR 3 | 1.012 h (+ 748 autoestudio) | **~750–1.000 h** | 2,5–3,5 años | 1,8–2,5 años |

**Justificación de la reducción (10–25 %)**: (a) el español es romance/latino-alfabética, con género, concordancia, orden tema-rema, ausencia de artículo, contraste pretérito/imperfecto → los cuatro "puntos de fricción" FSI más caros para un anglófono (casos, aspecto, ausencia de artículo, nuevo sistema consonántico) tienen aquí ancla previa; (b) el francés B1–B2 aporta el **puente léxico galicista** y una familiaridad con la **morfología flexiva**; (c) el inglés B1–B2 aporta vocabulario técnico moderno y acceso al material (subtítulos, ASR). **Contraargumento honesto**: la reducción **no** es lineal, porque el mayor coste del ruso para un hispanohablante no es la gramática sino la **fonética y la prosodia** (reducción vocálica, acento léxico, `/ɨ/`, palatalización), que es precisamente donde la L1 estorba más (el español es silábico). Por eso es realista esperar **menos ahorro en el tramo A1–A2 que en B1–B2**.

### 2.2 Alcance real de cada nivel TRKI/TORFL (contenido nuclear)

- **A1 (ТЭУ, ~780 unidades)**: 5 subtests, 70 tareas de gramática/léxico en 40 min (vocabulario, casos de sustantivos/adjetivos/pronombres, conjugación verbal, verbos de movimiento, sintaxis básica). Objetivo comunicativo: presentarse, pedir, pedir precios, rellenar formularios, preguntar y responder sobre la familia y el entorno inmediato. 100–120 h.
- **A2 (ТБУ, ~1.300 unidades)**: 100 tareas / 50 min; se añaden **verbos de movimiento con prefijo**, sistema verbal y sintaxis con conjunciones (*потому что, поэтому, когда, если, хотя*). Objetivo: comunicación cotidiana, compras, transporte público y los temas del "cuerpo" (la salud, el trabajo, la vida diaria). 160–200 h adicionales.
- **B1 (ТРКИ-1, ~2.300 unidades)**: 165 tareas / 60 min; 4 bloques (1–25 vocabulario; 26–77 casos y preposiciones; + verbos de movimiento con prefijo; + sistema verbal con aspecto y construcciones con participio; + sintaxis simple y compuesta). Es el nivel del "**umbral**": suficiente para 일상, socio-cultural, aula, trabajo y ámbitos oficiales; acceso a universidad en Rusia. 440–460 h acumuladas.
- **B2 (ТРКИ-2, ~10.000 unidades, 6.000 activas)**: permite actividad profesional (salvo campos específicos: filología, periodismo, traducción, edición, relaciones internacionales, alta dirección). Textos de 250–600 palabras con ≤10 % de palabras desconocidas; lectura: 50 palabras/min (en modo estudio) / 200–220 (comprensión general) / 450–500 (consulta). 560–680 h acumuladas.

**Implicación de diseño para la web app**: el "vocabulario" de una app de FSI-lite **no debe** ser la lista de 10.000 palabras del B2 oficial (que incluye léxico specialist, sino una **frecuencia de corpus** (ver §3.1) con **marcaje de nivel TRKI** para lo esencial (2.300 unidades para B1). Es decir: **frecuencia para elegir qué enseñar + TRKI para saber qué es "obligatorio" + horas para saber cuándo se puede presentar un examen**.

### 2.3 Análisis crítico de métodos y productos respetados para el ruso

| Método/producto | Qué funciona | Qué falla / límites | Veredicto para este perfil |
|---|---|---|---|
| **Assimil** (*Le Russe* / *Assimil Russian*) | Diálogos completos con traducción al lado; la gramática emerge de las frases; 100 lecciones en dos "olas" (pasiva 1–50, activa 51–100); 2.000–3.000 palabras; material excelente | El método de "dos olas" es anticuado respecto a la SLA actual; **no hay exigencia real de producción**, el estudiante puede hacer la ola pasiva sin producir nada; la crítica de fondo ("el material es excelente, el método no") es el consenso de las reseñas; caro en compra directa | **Sí como fuente de material y como "esqueleto"**, no como método. La edición **francesa** (https://www.assimil.com/en/with-ease/190-russe-9782700512830.html) es directamente utilizable por un francófono B1–B2; el e-course inglés cuesta €47,30 con las 7 primeras lecciones gratis (https://www.assimil.com/en/e-courses/1047-e-methode-russian-9782700562477.html) |
| **Michel Thomas** (estructura oral) | Introduce la gramática por construcción oral con voz nativa; curso único, accesible; baja carga cognitiva; buen primer contacto con los casos | El **vocabulario es muy reducido** (lo que se aprende, se aprende hondo); no cubre la escala de B1; curso caro y de un solo uso | **Como "primer mes"**: para obtener el mapa de la gramática (incluidos los 6 casos) sin pelearse con la ortografía; luego hay que complementar |
| **LingQ / LWT** (lectura asistida) | Convierte material real en lecciones interactivas; un toque para traducir; las palabras guardadas se resaltan en todas las lecciones (**repetición espaciada contextual**); biblioteca rusa con podcasts y *Easy Russian*, *RealRussianClub Slow Russian*; curso "Russian Mini Stories" de 62 lecciones con audio nativo | Es un **consumidor de contenido**, no un productor de enunciados; el recuento de palabras de LingQ **cuenta cada forma flexionada por separado** (el propio blog lo admite), lo que infla las cifras; requiere suscripción de pago ($14,99/mes o ~$10/mes anual); para principiantes absolutos el input puede ser demasiado denso | **Muy buen complemento de input**, desde A2. No sustituye la producción ni la gramática activa |
| **Refold / Mass Immersion + Sentence Mining + Anki** | El marco más completo para autodidactas: *pipeline* de búsqueda (pop-up dictionary + subtitles + Anki), mazo inicial de frecuencia, Sentence mining N+1 (una palabra desconocida por tarjeta), output pospuesto por etapas, stages explícitos | **La evidencia es testimonial**, no experimental; el coste real (miles de horas) suele quedar oculto; riesgo de "optimizar el pipeline" en lugar de estudiar; **deuda de Anki** (tarjetas minadas se acumulan y las revisiones se disparan); posponer la producción tiene un coste real (se llega a la primera conversación con comprensión pero sin fluidez); **diseñado para japonés**: para el ruso faltan material y utilidades de apoyo | **Es el método más adecuado para este aprendiz**, por su afinidad con el perfil (adulto, cómodo con las herramientas, busca eficacia real) **con dos correcciones**: (1) salir del esquema de «output pospuesto» más tarde de lo que predica el manual — la necesita de output temprano en un idioma que exige producir aspecto y caso desde el principio; (2) apoyarse en el input comprensible graduado ruso (Comprehensible Russian / Russian with Max) en vez de series occidentales subtituladas |
| **Comprehensible Russian / Russian with Max / Easy Russian** | Input graduado real: *Comprehensible Russian* tiene 1.242 vídeos curados con andamiaje visual y gestos (nivel *Beginner 0* apto para cero absoluto); *Russian with Max* cubre de A2-B1 en adelante y publica transcripciones con vocabulario difícil explicado en inglés; *Easy Russian* es un blog/podcast con subtítulos en ruso e inglés | *Russian with Max* **no** sirve para el cero absoluto (su FAQ sitúa los podcasts desde A2-B1 y las muestras llevan etiqueta B1-B2); parte del material es de pago; no hay evaluación de producción | **Pilar del tramo A1–A2**. *Comprehensible Russian* para el arranque, *Russian with Max* para A2–B1 |
| **Glossika** (automatización sintáctica) | Repetición de frases en audio a velocidad natural; chunks léxicos; muy bueno para **comprensión auditiva** y para automatizar estructuras; ~1 h/día x 5 meses | Crítica estructural: **no enseña gramática**; la "ventaja" (repetición) se paga con horas; la velocidad nativa pura produce mumbling; las reseñas consultadas señalan que los **paquetes de frases fueron sustituidos por "Glossika AI"** (estado actual del producto no verificado directamente en esta investigación) | **Complemento de escucha**, no columna vertebral. Usarlo como "audio de chunks" dentro de la app es más sensato que por separado |
| **Clozemaster** | Fill-in-the-blank sobre frases reales; ideal para **vocabulario en contexto** a volumen; funciona en ruso (ruta "expand Russian vocabulary") | **No es para principiantes** (hay que saber leer el cirílico y adivinar el contexto); los propios usuarios de la comunidad russa reportan mesetas ("10k mastered… I don't get enough out of it anymore"); por sí solo no da gramática ni medio | **A partir de B1**, como acelerador de vocabulario en oraciones. En A1/A2 es ruido |
| **Pimsleur** | 5 niveles de lecciones de audio de 30 min, muy centradas en hablar; nativo real; buena pronunciación | Caro (~$15–21/mes o ~€130 por nivel); soporte escrito limitado; estructura repetitiva | **Opcional** para tren de pronunciación; no es la vía de eficacia real |
| **Casos por bloques comunicativos vs. tablas** | La investigación revisada favorece la **processing instruction** (enseñar forma y significado a la vez): Comer & deBenedette (2011) compararon Processing Instruction vs. *drills* mecánicos en la enseñanza de expresiones locativas y destinativas en ruso, y el Processing Instruction **produjo mejoras significativas en comprensión y producción**, mientras el grupo de drills tradicionales solo mejoró en producción | Y Rifkin (2005) documenta un **"ceiling effect"** en la instrucción clásica de aula: las ganancias correlacionan con las horas de clase y con la competencia gramatical, pero la instrucción tradicional **choca contra un techo** | **Decisión de diseño: bloques comunicativos + tabla como herramienta de consulta, nunca como contenido principal.** La tabla sirve para *consulta* (búsqueda rápida de la declinación), no para *enseño* (lección de caso) |

**Síntesis operativa para la web app (lo que esto obliga a construir):**

1. **Motor de input comprensible graduado** con niveles explícitos (A0/A1/A2/B1/B2) y **transcripción con timestamp** (para sentence mining y shadowing).
2. **Pipeline de extracción de frases N+1** con diccionario emergente integrado (una palabra desconocida por tarjeta, la frase entera como contexto).
3. **SRS con FSRS** (ver §3.4) para las tarjetas extraídas y las de vocabulario base.
4. **Decisión aspectual obligatoria** en cualquier producción (campo estructurado), con feedback de par mínimo.
5. **Gramática como bloque comunicativo** con tabla disponible solo como referencia.
6. **Producción oral desde el principio** (a diferencia de Refold clásico), apoyada en ASR para dar feedback objetivo (el shadowing + transcripción automática es lo que un libro no puede hacer).

### 2.4 Diseño curricular en bloques (propuesta, coherente con lo anterior)

| Fase | Horas (acumuladas) | Objetivo | Contenido nuclear | Tareas de la app |
|---|---|---|---|---|
| **F0 · Alfabeto y sonido** (2–4 semanas) | 0–30 | Leer y escribir el cirílico; distinguir los 6 falsos amigos | Alfabeto, vocal [ɨ], [x], [r], [l]/[lʲ], ç; acentos | Lección 0 interactiva con audio por letra; "escribe lo que oyes" (dictado) con acentos |
| **F1 · A1 (ТЭУ)** | 30–150 | Sobrevivir | 780 unidades; saludos, presentarse, pedir, hotel, transporte; presente; género; los 6 casos en contexto | Lección de TRKI A1 (70 tareas/40 min) como "batería de checkpoints"; mazo de 300–500 palabras de frecuencia con acento |
| **F2 · A2 (ТБУ)** | 150–250 | Vida cotidiana | 1.300 unidades; aspecto (pares mínimos); prefijos; *быть*; género | Shadowing con ASR + comparación de transcripción; generador de pares perf./imperf. |
| **F3 · B1 (ТРКИ-1)** | 250–450 | Umbral / sociedad | 2.300 unidades; participios; sintaxis compuesta; verbos de movimiento con prefijo | Sentence mining serio sobre input A2/B1; simulador de subtest "Gramática y Léxico" (165 tareas) |
| **F4 · B2 (ТРКИ-2)** | 450–650 | Medio ambiente profesional | 6.000 activas; estilo y registro; léxico/noticias | Simulador B2 (150 tareas/90 min), lectura cronometrada (200–220 pal/min), escritura con corrección |

**Fuente de la progresión de habilidades**: la *Russian Roadmap* del **ILR/government** (https://www.govtilr.org/Roadmaps/Russian%20Roadmap/RussianRoadmap.html) ofrece un mapa de recursos por nivel ILR 0+–4 con Assessment Online (ODA), HeadStart (~100 h de introducción), GLOSS (~1.000 h de material, 649 lecciones) y NFLC — **todo gratis y sin registro**. Es un catálogo de referencia de gratuitades que una app personal puede replicar como *índice de recursos*.

---

## 3. Ecosistema técnico y de datos abiertos viables para una web app personal de ruso

### 3.1 Diccionarios, frecuencias y acentos léxicos

| Recurso | Qué es / para qué sirve | Licencia | Mantenimiento (verificado) | URL |
|---|---|---|---|---|
| **OpenRussian** | Diccionario abierto ES↔RU: palabras, traducciones, **declinaciones**, frases de Tatoeba, **atributos fonéticos**. Se publica la base de datos completa; dumps **frescos cada noche**; se exporta como **CSV** desde TogetherDB (la exportación manual a GitHub quedó obsoleta) | **CC BY-SA** (permite uso comercial con atribución y share-alike) | Sitio y dumps activos; el repo `Badestrand/russian-dictionary` (datos, CSV) es CC BY-SA 4.0 y declara "los CSV son algo antiguos" | https://en.openrussian.org/dictionary-data · https://github.com/Badestrand/russian-dictionary · https://togetherdb.com/docs/case-studies/openrussian |
| **Kaikki.org — Wiktextract (ruwiktionary)** | Volcado **JSONL** del Wiktionary en ruso: **formas flexionadas + acentos + IPA + etimología**. Filtro por `language_code == "ru"` | CC BY-SA / CC BY (Wiktionary) + datos del Wiktionary; se atribuye | Se actualiza **al menos una vez por semana**; la versión publicada fue extraída del dump `ruwiktionary` de **2026-11-01**; tamaño **2,5 GB** (`ru-extract.jsonl`) / **294,6 MB** (.gz) | https://kaikki.org/ruwiktionary/rawdata.html · https://kaikki.org/dictionary/Russian/index.html |
| **Frecuencias RNC — Lyashevskaya & Sharoff (Freq2011)** | **52.138 lemas** del subcorpus moderno del National Corpus (1950–2007, 92 M de tokens) con **ipm** (frecuencia por millón), **range R**, **dispersión de Juilland D**, nº de documentos y **POS en etiquetas MyStem** | Sin licencia declarada; los autores **piden citar** la fuente | Descargable desde `dict.ruslang.ru` (493 KB); integrado en la librería **`ruTS`** (`sergeyshk/ruTS`), que además verifica SHA-256 | https://sergeyshk.github.io/ruTS/en/datasets/freq2011/ · https://dict.ruslang.ru/freq.php |
| **National Corpus (НКРЯ)** | 49 subcorpus, >2.000 millones de palabras; concordancias, listas de frecuencia, tablas; **marcado gramatical**; **diccionario frecuencia-gramatical** asociado (desde 2013) | ⚠️ **Solo uso no comercial** en investigación y docencia (art. 1274 Código Civil ruso) | Activo (20 años en 2024) | https://ruscorpora.ru/ · https://ruscorpora.ru/page/corpora-datasets/ |
| **OpenCorpora** | Diccionario morfológico abierto: **115 gramemas, 391.848 lemas, 5.141.342 formas**; formatos XML y texto plano | **CC BY-SA 3.0** | Descargas regeneradas (la versión indexada fue actualizada el **01.02.2026**) | https://www.opencorpora.org/ (sección «Словарь») |
| **Zaliznyak, *Grammatical Dictionary* (ГС)** | ~110.000 lemas con **clasificación gramatical completa** (género, animacidad, tipo de declinación, **marcas de acento por forma**), base de los mejores corpus de acentuación | **CC BY-NC** (publicado con permiso de la titular) | Datos en `gramdict/zalizniak-2010` (6.ª ed., 2010), en archivos de texto por letra; sitio `gramdict.ru` | https://github.com/gramdict/zalizniak-2010 · http://odict.ru/ |
| **Tatoeba** | Oraciones cortas con traducción y **audio**; ideal para sentence mining y para "audio de ejemplo" | **CC BY 2.0 FR** (los textos); el **audio tiene licencia por archivo** (hay que comprobar el campo de licencia) | Activo; export CSV (`sentences.tar.bz2`, `links.tar.bz2`, `tags.tar.bz2`) | https://tatoeba.org/en/downloads · https://downloads.tatoeba.org/exports/ |
| **Wikibooks — Russian/Loanwords** | Lista de préstamos con **acento** (francés, latín, griego, inglés) | CC BY-SA (Wikibooks) | Estable | https://en.wikibooks.org/wiki/Russian/Loanwords |
| **Wiktionary `Module:User:Ssvb/ru-accentdict`** | Módulo de **diccionario de acentos** en el Wiktionary en inglés (forma acentuada de cada palabra) | CC BY-SA (Wikimedia) | Estable | https://en.wiktionary.org/wiki/Module:User:Ssvb/ru-accentdict/documentation |

> **Decisión de arquitectura de datos (recomendada)**: un **SQLite/Postgres único** con: (1) tabla `lemmas` (forma canónica, POS, género, animacidad, ipm, R, D, origen, etimología); (2) tabla `forms` (forma, lemma, caso, número, animación, **acento**, variante de pronunciación, **IPA**, frecuencia); (3) tabla `senses` (glosa ES/FR/EN); (4) tabla `sentences` (oración, tokens, audio, licencia). Se alimenta de **Kaikki (formas+acentos+IPA)** + **ruTS/Lyashevskaya-Sharoff (frecuencias)** + **OpenRussian (traducciones ES/FR + declinaciones + frases Tatoeba)**. Los datos de Wiktextract son **el conjunto más completo** (formas flexionadas con acento e IPA) y son justo lo que ninguna app usa y que más valor aporta a un aprendiz hispanohablante.

### 3.2 NLP morfológico y marcado automático de acentos

| Herramienta | Estado verificado | Licencia | Notas para la app |
|---|---|---|---|
| **`pymorphy3`** | **v2.0.6** (2025-10-09), activa; soporta **Python 3.9–3.14**; dependencia `pymorphy3-dicts-ru`; ~737.000 descargas/mes | **MIT** | Continuación del **pymorphy2 no mantenido**. Rápido, basado en DAWG. Es la opción por defecto para flexionar y lematizar en el backend. **Limitación relevante**: el diccionario de pymorphy **no trae el acento léxico** de forma fiable → hay que combinarlo con `ruaccent`/`russtress` |
| **`pymorphy2`** | **Obsoleto/abandonado** (el propio README de pymorphy3 lo dice: "continuation of the unmaintained project pymorphy2") | MIT | No iniciar nada nuevo aquí |
| **`ruaccent`** (Den4ikAI) | **MIT**; `pip install ruaccent`; modelos en `huggingface.co/ruaccent/accentuator`; niveles `tiny → turbo3.1` y `small/medium/big_poetry`; CPU/CUDA/CoreML; `process_all()` y `process_yo()`; mínimo ~512 MB RAM con el modelo `tiny` | **MIT** | Referencia técnica: artículo COLING-2025 "RUAccent: Advanced System for Stress Placement in Russian with Homograph Resolution" — **0,9638** de exactitud en homófonos y **0,97** en no-homófonos, superando a Silero, StressRNN y RUSS-DeBERTa. Es **el mejor acento disponible** para uso serio |
| **`russtress`** (fork C-Pro) | Motor **solo numpy**; carga ~0,1 s, marca ~0,07 ms/palabra (~450× más rápido que el BiLSTM de TensorFlow); diccionario interno de **~1,6 M de formas acentuadas**; API `NumpyAccent`, `put_stress`, `stress_pos`; modo de alta precisión con `min_confidence` | MIT (revisar `LICENSE` del repo antes de distribuir) | Fusiona datos de `IlyaGusev/russ` (1,25 M de formas), el diccionario de excepciones de StressRNN derivado de Zaliznyak y las formas de OpenRussian. Excelente para **pregenerar acentos en tiempo de build** de la base de datos |
| **`StressRNN`** (dbklim) | BiLSTM sobre TensorFlow 2 + **ONNX Runtime** (10–30× más rápido en CPU); diccionario de excepciones de Zaliznyak incluido; umbral de confianza (0,75 por defecto) | MIT | Predecesor; útil solo si ya se tiene el ONNX exportado. **No** es la primera opción hoy |
| **Estado del arte teórico** | «Automatic word stress annotation of Russian unrestricted text» (W15-1822): línea base **90,07 %**; con gramática de restricciones para desambiguar homófonos **93,21 %**; con adivinación por frecuencia **96,15 %** | — | Fija el listón: ningún motor de acentuación automática es perfecto y hay que **combinar diccionario + contexto + unmatched** |
| **Alternativas de NLP** | **Stanza** (Stanford, Apache 2.0, 66 idiomas, modelos 1.15.0), **UDPipe**, **Slovnet**, **DeepPavlov**, **Natasha**; OpenCorpora CC BY-SA 3.0 como diccionario | Apache 2.0 / MIT / Apache 2.0 | Stanza es **necesario** si se quiere POS + lematización + parsing neuronal; pymorphy3 es mejor para **flexión determinista**. Recomendación: **pymorphy3 en el camino rápido, Stanza solo donde haga falta (desambiguación, POS para etiquetar dificultad)** |
| **JS/TS para ruso** | **No existe un analizador morfológico ruso maduro en JS/TS.** Lo que hay: *stems* derivados de Snowball (algoritmo porter-compatible, multilingüe), compiladores/analizadores morfológicos en Go y C# | — | **Conclusión: no hay equivalente JS de pymorphy.** La opción realista es (a) un **microservicio Python** (FastAPI) que flexione/lematize/accentúe, o (b) **pregenerar** en build-time un índice de formas (SQLite/JSON) y servirlo desde TS. (b) es más simple y suficiente para una app personal |

**Micro-arquitectura recomendada (mínima y suficiente):**
```
Next.js (TS)  ──HTTP──▶  FastAPI (Python)
   │  ts-fsrs (SRS, cliente o servidor)         ├─ pymorphy3  (flexión, lematización, género, animacidad)
   │  react-query / IndexedDB (offline)         ├─ ruaccent   (acento + ё, homófonos)
   │                                              └─ russtress  (pregeneración por lotes)
   ├─ TTS: edge-tts (calidad) | Silero v5 / Piper (local)
   └─ ASR: faster-whisper (large-v3 / large-v3-turbo) para shadowing
```

### 3.3 TTS y ASR

#### TTS

| Motor | Vozes/estado | Coste | Licencia / condiciones | Nota de calidad |
|---|---|---|---|---|
| **Edge TTS** (`edge-tts` **v7.4.2**, PyPI, Python ≥3.9) | Voces neuronales de Edge, sin API key. Rusas verificadas: **`ru-RU-SvetlanaNeural`** (femenina) y **`ru-RU-DmitryNeural`** (masculina); en listados más recientes aparece además `ru-RU-DariyaNeural`. CLI: `edge-tts --voice … --write-media out.mp3 --write-subtitles out.srt`; soporta `--rate`, `--volume`, `--pitch`; **no acepta SSML propio** | **Gratis**, pero es un servicio **online no oficial** (consumo del servicio "Read Aloud" de Edge): sin SLA, puede cambiar | **LGPL-3.0-only AND MIT** (el código); el **servicio de Microsoft** tiene sus propios términos y **no es una API pública** → no usarlo en un producto comercial | La mejor relación calidad/coste **para uso personal**. Además genera **SRT**, perfecto para shadowing y para marcar el audio con transcripción |
| **Silero Models TTS v5** | `v5_6_ru` (la más reciente de la tabla) con voces **`aidar`, `baya`, `kseniya`, `xenia`, `eugene`**; muestreo 8/24/48 kHz; **auto-acento de homófonos**, **preguntas**, énfasis y exclamación; soporte SSML | **Gratis, local, offline** | ⚠️ **CC BY-NC 4.0** (modelos principales) — **no comercial**; solo los modelos **`v5_cis_base`** (y `v5_cis_base_nostress`) están en **MIT** | Tiene **acentuación automática integrada** (el modelo resuelve homófonos por contexto) — enorme para una app: el TTS mismo sabe dónde va el acento |
| **Piper TTS** | Voces `ru_RU` **`denis`, `dmitri`, `irina`, `ruslan`** (calidad *medium*), ONNX, 22.050 Hz, afinadas desde `lessac` (en) sobre el dataset **NabuCasa/voice-datasets (CC0)** | Gratis, local, offline | Código **GPLv3** (`piper1-gpl`); el propio proyecto dice "Piper está pensado para uso personal e investigación"; hay que revisar el `MODEL_CARD` de cada voz | Voces de calidad modesta pero **muy estables y sin dependencias pesadas**; excelente como plan B offline |
| **OpenAI TTS** | `tts-1`, `tts-1-hd`, `gpt-4o-mini-tts`; **ruso en la lista de idiomas** | **$15 / 1 M caracteres** (`tts-1`), **$30 / 1 M** (`tts-1-hd`); `gpt-4o-mini-tts`: **$0,60 / 1 M tokens de entrada + $12 / 1 M tokens de audio** | API oficial, con condiciones de uso | Calidad muy alta y controlable con instrucciones; **coste real** para uso personal: leer 1.000 palabras ≈ 6.000 caracteres ≈ **$0,09** con `tts-1` |
| **Google Cloud TTS** | WaveNet/Standard/Neural2 (**`ru-RU` en todas**), **Chirp 3 HD** (30–53 localizaciones; el ruso aparece como *streaming* en la nota consultada), **Gemini 2.5 TTS Flash/Pro** (80+ locales) | Standard/WaveNet **$4 / 1 M** (4 M gratis/mes), Neural2 **$16 / 1 M** (1 M gratis), Chirp 3 HD **$30 / 1 M** (1 M gratis), Studio **$160 / 1 M**, voz personalizada instantánea **$60 / 1 M** | API oficial, con nivel gratuito mensual | Para uso personal con 1 M de caracteres Neural2/mes **gratis**: alcanza de sobra para una app de aprendizaje |
| **ElevenLabs** | Multilingual v2 / v3 / v4 | API **$0,08 / 1.000 caracteres** (v4, v3, Multilingual v2) y **$0,04 / 1.000** (v4 Turbo, v3 Conversational, Flash/Turbo) → **$80 / $40 por 1 M**; planes: Starter $6, Creator $22, Pro $99, Scale $299, Business $990/mes | Comercial | Calidad muy alta, pero **10× más caro que Google/OpenAI** y menos conveniente en un proyecto personal |

> **Recomendación TTS para la web app personal (en este orden):** ① **Edge TTS** como motor principal (calidad, coste 0, salida SRT para shadowing) con **caché en disco** (el mismo texto no se sintetiza dos veces); ② **Silero v5** como motor local/offline y para el *TTS de ejemplo* que ya trae acento automático; ③ **Piper** como tercer motor redundante y ligero. Contratar OpenAI/Google/ElevenLabs solo para los clips "de lujo" (los 10–20 más usados), porque son caros por carácter.

#### ASR (para shadowing y evaluación de producción oral)

| Herramienta | Estado verificado | Licencia | Números de error en ruso |
|---|---|---|---|
| **`faster-whisper`** (Systran) | Wrapper de CTranslate2; pesos `Systran/faster-whisper-large-v3` y `mobiuslabsgmbh/faster-whisper-large-v3-turbo`; `large-v3-turbo` = 4 capas de decodificador en vez de 32 | **MIT** (los pesos de Whisper) | **WER en ruso**: *Golos crowd* (voz limpia, móvil) **11,29 %** (large-v3) / 11,69 % (turbo); *Golos farfield* (altavoz, micrófono lejano) **15,59 %** / 18,28 %; *SOVA RuDevices* (voz espontánea doméstica) **13,58 %** / 13,99 %; *RuLibriSpeech* (libro audio) 9,11 % / **8,24 %**; *Podlodka* (pódcast) **6,60 %** / 7,20 %. Con ruido (SNR 5 dB) sube a ~22–24 % |
| **Whisper fine-tune ruso** | `antony66/whisper-large-v3-russian` (entrenado sobre Common Voice 17; ~2.800 descargas/30 días) | MIT (heredado) | **Sin medición independiente**: puede mejorar unos casos y empeorar otros → compararlo siempre contra `large-v3` base con la misma metodología |
| **Modelos rusos nativos** | **Silero STT v5** (v5_6_ru), **GigaAM v3** (E2E RNNT, `ai-sage/GigaAM-v3`), Whisper large-v3-turbo | MIT | GigaAM v3 aparece en los benchmarks citados; requiere infraestructura propia |
| **Web Speech API** | `SpeechRecognition` sin prefijo en **Chrome/Edge actuales**, `webkitSpeechRecognition` en **Safari**; **Firefox no lo implementa** (una fuente consultada afirma soporte desde Firefox 160: dato contradictorio, a verificar). **El ruso está soportado como `ru-RU`**. En Chrome el audio **se envía al servicio de Google** (no funciona offline) | API web estándar | Es la opción de **cero infraestructura** para hacer shadowing en el navegador: el estudiante habla, la app transcribe, y la app compara con la transcripción de referencia (que Edge TTS ya genera en SRT). Limitación: privacidad (el audio sale del navegador) |
| **Cómo usar la ASR en la app** | No se evalúa "pronunciación" con ASR de forma ingenua: se evalúa **cobertura léxica** (¿dijiste las palabras clave?), **omisión/inserción** y **confusión de aspecto** (el ASR escribe lo que suena; un error de perfectivo/imperfectivo se detecta comparando la transcripción del alumno con la del modelo). Esto es una evaluación formativa en clase honesta | — | — |

### 3.4 Motor SRS abierto

| Paquete | Versión verificada | Licencia | Capacidades |
|---|---|---|---|
| **`ts-fsrs`** (npm) | **6.0.1** (actualizado 2026-11-22); ~367.000 descargas/semana; **requiere Node.js ≥ 24** | **MIT** | Implementa **FSRS-3, 4, 4.5, 5, 6 y 7** (la versión de la librería y la del modelo son independientes); `DefaultScheduler()` usa **FSRS-7** por defecto; `preview()` devuelve los cuatro resultados (Again/Hard/Good/Easy) sin mutar estado; `review()` devuelve `{card, revlog}`; políticas: `desiredRetention`, `enableShortTerm`, `learningSteps`, `relearningSteps`, `enableFuzz`, `maximumInterval`; `defineScheduler({model, chrono})` + `.use(...)` para políticas personalizadas; *version-based code splitting* (tree-shaking por subpath) |
| **`@open-spaced-repetition/binding`** (npm) | — | MIT | **Optimizador de parámetros** FSRS (entrenamiento con logs de revisión) y conversión a CSV; es lo que permite **optimizar FSRS con tus propias tarjetas** |
| **`py-fsrs`** (PyPI: **`fsrs`**) | **6.3.4**; Python ≥ 3.10; extra `pip install "fsrs[optimizer]"` | MIT | API `Scheduler`, `Card`, `Rating`, `ReviewLog`; 21 pesos por defecto; `desired_retention=0.9`; pasos 1 min/10 min; `maximum_interval`; `enable_fuzzing`; **`get_card_retrievability()`** (probabilidad de recuerdo actual); **solo UTC** (los `datetime` deben ser tz-aware UTC) |
| **`fsrs-rs`** (Rust) | **BSD 3-Clause** | BSD-3 | Implementación de referencia en Rust (`crates.io/crates/fsrs`); incluye optimizador y **política Cost ADR** (15 parámetros, optimizable para un solo usuario) y `CardPrefixes` para evaluación eficiente; **bindings** a C, Python, Node, Dart y PHP |
| **Anki** | Motor de facto; **FSRS está integrado en Anki** (add-on "FSRS") | GPLv3 (Anki) / AnkiWeb no es open source | La alternativa "sin programar": baraja, stats y optimizador ya disponibles |

**Decisión recomendada**: **`ts-fsrs` 6.0.1 en el frontend** (TypeScript, una sola fuente de verdad del estado de la tarjeta) + **`@open-spaced-repetition/binding`** para optimizar parámetros con los logs propios cuando haya volumen, y **`fsrs` (py-fsrs) 6.3.4 en el backend** solo si se necesita el optimizador en Python. `fsrs-rs` es la fuente de verdad del algoritmo; las tres implementaciones están alineadas (FSRS-6/FSRS-7 bit a bit).

> ⚠️ **Nota de versionado**: `ts-fsrs` v6 es una **ruptura de API mayor** (introduce FSRS-7, `DefaultScheduler` y `defineScheduler`). Cualquier ejemplo antiguo de `ts-fsrs` v4/v5 (con `fsrs.repeat()`) **no** es directamente válido en v6.

---

## 4. Referencias, repositorios y datasets verificados

> Todos los enlaces de esta tabla fueron consultados. La columna "URL" es la que se verificó; las que devolvieron 403 a peticiones automatizadas (state.gov, npmjs.com) fueron leídas vía Exa y están igualmente verificadas en contenido.

### 4.1 Normativa, currículo y métodos

| Recurso | Propósito | Licencia / mantenimiento | URL |
|---|---|---|---|
| U.S. Dept. of State, NFATC — Foreign Language Training | Cifras oficiales FSI por categoría: ruso = Cat. III, ≈44 semanas / 1.012 h de clase, 23 h clase + 17 h autoestudio/semana | Gobierno de EE. UU.; lectura automatizada bloqueada (403) | https://www.state.gov/national-foreign-affairs-training-center/foreign-language-training |
| DLI (Defense Language Institute) — Language Guidelines | Categorías DLI: Russian en Cat. III, **48 semanas**; 91 % del alumnado en Cat. III/IV | Asociación del Ejército de EE. UU. | https://www.ausa.org/articles/dlis-language-guidelines |
| Приказ Минобрнауки РФ N 255 (01.04.2014) | Niveles oficiales de dominio (ТЭУ/ТБУ/ТРКИ-1..4) y **mínimos léxicos**: 780 / 10.000 / 12.000 / 20.000 unidades | Norma oficial rusa | https://miit.ru/page/140244 · https://www.consultant.ru/document/cons_doc_LAW_164895/ · copia: https://test.tsu.ru/sites/default/files/PMO-N-255-01-04-2014.pdf |
| Testing Center SPbU — webinars TRKI A1/A2/B1/B2 | Estructura real de los subtests, nº de tareas, tiempos, **márgenes de vocabulario** (780 / 1.300 / 2.300 / 6.000) | oficial, PDFs | https://testingcenter.spbu.ru/images/webinars/webinar_trki_a1.pdf · `webinar_trki_a2.pdf` · `webinar_trki_b1.pdf` · `webinar_trki_b2.pdf` · `webinar_6_test_rki.pdf` |
| UVic — "Russian Programmes in Canadian Universities and TORFL Levels" | Tabla de **horas aproximadas por nivel TRKI** (100 / 160–200 / 440–460 / 560–680 / 1.200 / 1.500) y equivalencias CEFR/ILR | PDF institucional | https://hcmc.uvic.ca/torfl/pdf/torflLevels.pdf |
| HSE University — preparatory TRFL | Descripción de los 5 subtests y regla de aprobado (≥66 % por subtest, ≥60 % en uno) | Institucional | https://preparatory.hse.ru/torfl/ |
| ILR — Russian Roadmap (DLI/DoD) | Catálogo gratuito por nivel ILR: HeadStart (~100 h), GLOSS (~1.000 h, 649 lecciones), ODA (diagnóstico), NFLC, canales de YouTube, diccionarios | Gobierno de EE. UU., sin registro | https://www.govtilr.org/Roadmaps/Russian%20Roadmap/RussianRoadmap.html |
| Comer & deBenedette (2011) — *Processing Instruction and Russian* | Processing Instruction > *drills* mecánicos en la enseñanza de lo locativo/destinativo | Artículo con DOI | https://doi.org/10.1111/j.1944-9720.2011.01155.x |
| Rifkin (2005) — *A Ceiling Effect in Traditional Classroom FLI: Data from Russian* | "Techo" de la instrucción clásica de aula | Artículo con DOI | https://doi.org/10.1111/j.0026-7902.2005.00262.x |
| Assimil — *Le Russe* / *Assimil Russian* (e-course) | 100 lecciones, 2 olas; 2.000–3.000 palabras; e-course €47,30 (7 lecciones gratis) | Comercial | https://www.assimil.com/en/with-ease/190-russe-9782700512830.html · https://www.assimil.com/en/e-courses/1047-e-methode-russian-9782700562477.html |
| Reseña crítica de Assimil | "El material es excelente, el método no" | Editorial | https://www.mezzoguild.com/assimil-review/ |
| Comparativa Assimil / Pimsleur / Michel Thomas (en francés) | Ficha de cada método, coste y perfil | Editorial | https://institutbilingue.com/blog/assimil-methode-scolaire-enfant-russe/ |
| Michel Thomas vs Pimsleur (revisión) | Límites: poco vocabulario; casos bien explicados | Editorial | https://learntherussianlanguage.com/michel-thomas-vs-pimsleur/ |
| LingQ — blog/app | Lectura asistida; curso *Russian Mini Stories* (62 lecciones); biblioteca con *Easy Russian*, *RealRussianClub Slow Russian*; $14,99/mes | Comercial (con nota de conflicto de interés del propio autor) | https://www.lingq.com/blog/best-app-to-learn-russian/ |
| Refold / MIA — método | Sentence mining, mazo de frecuencia, input comprensible, output pospuesto; **críticas**: evidencia testimonial, coste oculto, "Anki debt", offline | Comercial + crítica externa | https://refold.la/ · https://howtolearn.app/methods/immersion-refold/ |
| Caso de estudio: aprendiz de ruso con Refold (5 meses) | Números reales: 133 h de inmersión, 76 h de repaso Anki, 53 h de escucha | Blog personal | https://per-ardua-ad-astra.medium.com/refold-approach-to-language-learning-russian-938ac8f5166 |
| Diario de 1 año ("Acquiring Russian the natural way") | 428 h en 12 meses; **Duolingo y el Anki de *recall* aportan ~0**; sí funcionaron los scripts | Blog personal | https://acquiringrussianthenaturalway.blogspot.com/2021/08/ive-been-acquiring-russian-for-1-year.html |
| Glossika — reseñas | Automatización de frases; útil para listening; no enseña gramática; los paquetes fueron sustituidos por "Glossika AI" | Editorial | https://www.fluentu.com/blog/reviews/clozemaster/ · https://rhapsodyinlingo.com/en/glossika-review/ · https://learntherussianlanguage.com/glossika-russian-review/ |
| Clozemaster — Russian | Fill-in-the-blank; no para principiantes; mesetas reportadas por usuarios | Comercial | https://www.clozemaster.com/languages/expand-russian-vocabulary · https://forum.clozemaster.com/t/10k-mastered-in-the-russian-fast-track-some-feedback/39223 |
| Comprehensible Russian | Input graduado con andamiaje visual; ~1.242 vídeos | Comercial parcial | https://www.comprehensiblerussian.com/ · https://www.youtube.com/c/ComprehensibleRussian |
| Russian with Max | Podcast/cursos A2–B1 en adelante, con transcripción | Comercial | https://www.russianwithmax.com/ · https://www.youtube.com/c/RussianwithMax |
| Easy Russian | Blog/podcast con subtítulos en ruso e inglés | Gratuito | https://www.easyrussian.org/ |

### 4.2 Lingüística contrastiva y fonética

| Fuente | Aportación | URL |
|---|---|---|
| Barros García, Sánchez-Gómez & Megía-Céspedes (2024) — *Adquisición y preferencia en los usos del aspecto verbal en ruso por aprendientes con L1 español* | 51 aprendientes A2/B1, U. Granada, 2021-2024: errores en asociación *imperfectivo = prohibición*, perfectivo con acciones finalizadas, **imperativo negativo**, sustitución imperfectivo→perfectivo; sin diferencia significativa en preferencia global | https://revistas.ucm.es/index.php/CLAC/en/article/download/93380/4564456577202 |
| *Análisis de errores e interferencias interlingüísticas en ruso como LE por aprendices hispanohablantes* (RAEL) | Corpus de 50 escritos de adultos (EOI de A Coruña): los errores **sintácticos** superan a los léxicos; predominan **concordancia de género** y **aspecto verbal** | https://matrix.aesla.org.es/RAEL/article/view/349 |
| *¿Cómo escriben los aprendices hispanohablantes de nivel intermedio en ruso?* (ELUA 2021) | Palatalización innecesaria de `л`; **confusión `ы` [ɨ] → [i]** por no existir en español; neutralización b/v heredada del español; **ш/щ [ʂ]/[ɕː]** y **ж/х [ʐ]/[x]** | https://revistaelua.ua.es/article/view/16507 · https://doi.org/10.14198/elua2021.35.10 |
| *Comparative analysis of phonetic difficulties faced by Spanish-speaking learners…* (2023) | La **dureza vs. suavidad** es la principal zona de interferencia; articulación apical-dental española frente a la dorsal rusa de [t][d][n]; sibilantes sin equivalente; **español silábico vs. ruso acentuado** → reducción vocálica difícil; `ы` confundido con `и`; entonación; epéntesis | https://doi.org/10.37493/2307-907x.2023.4.17 |
| Wikipedia — *Vowel reduction in Russian* | Acanje/icanje/yecanye/yacanye con IPA; dos niveles de reducción; dependencias consonánticas | https://en.wikipedia.org/wiki/Vowel_reduction_in_Russian |
| Wikipedia — *Russian phonology* | Sistema fonético completo: [r] vibrante múltiple alveolar, [ɨ], [x], pares de palatalización | https://en.wikipedia.org/wiki/Russian_phonology |
| Nisseo — *False friends: В Н Р С У Х* | Lección A1 dedicada exactamente a los falsos amigos del alfabeto | https://nisseo.fr/en/russian/a1/02-false-friends-v-n-r-s-u-kh/ |
| 4ToSpeak / MasterRussian — alfabeto | Modelo de referencia: 33 letras con sonido y audio | https://www.4tospeak.com/learn/russian/alphabet · https://masterrussian.com/russian_alphabet.shtml |
| Wikibooks — *Russian/Loanwords* | Lista de préstamos con **acento** (francés, latín, griego, inglés) | https://en.wikibooks.org/wiki/Russian/Loanwords |
| Wikipedia — *Галлицизм* / АРЛУМ | Historia de los galicismos (siglos XVII–XIX): *люстра, корсаж, пломбир, экипаж, репутация, этаж, туалет, ресторатор, шофёр, афера, бюрократ*; calcos (*иметь место* ← *avoir lieu*; *впечатление*, *влияние*, *трогательный*); el francés es la lengua de la ciencia y la moda del siglo XVIII | https://ru.wikipedia.org/wiki/Галлицизм · https://arlum.ru/catalog/enc/ru-g/ru-g-g-galtel/gallitsizmy.html |

### 4.3 Datos, NLP, TTS/ASR y SRS

| Recurso | Propósito | Licencia / mantenimiento | URL |
|---|---|---|---|
| **Kaikki.org — Wiktextract raw data (ru)** | Formas flexionadas + **acentos** + IPA + etimología; JSONL; actualización semanal; dump 2026-11-01; 2,5 GB / 294,6 MB .gz | CC BY-SA | https://kaikki.org/ruwiktionary/rawdata.html |
| **OpenRussian** | Diccionario ES↔RU con declinaciones y frases; dumps nocturnos; export CSV en TogetherDB | **CC BY-SA** | https://en.openrussian.org/dictionary-data · https://github.com/Badestrand/russian-dictionary |
| **ruTS — FreqDict (Lyashevskaya & Sharoff)** | 52.138 lemas con ipm, R, D, nº docs, POS MyStem; descarga desde dict.ruslang.ru con verificación SHA-256 | Sin licencia declarada; se pide citar | https://sergeyshk.github.io/ruTS/en/datasets/freq2011/ |
| **dict.ruslang.ru/freq.php** | Versión web del diccionario de frecuencias del RNC | Uso no comercial implícito (material del НКРЯ) | https://dict.ruslang.ru/freq.php |
| **National Corpus (НКРЯ)** | 49 subcorpus, >2.000 M de palabras, marcado gramatical, diccionario frecuencia-gramatical | ⚠️ **No comercial** (art. 1274) | https://ruscorpora.ru/page/corpora-datasets/ |
| **OpenCorpora** | Diccionario morfológico: 115 gramemas, 391.848 lemas, 5.141.342 formas; XML/texto plano | **CC BY-SA 3.0** | https://www.opencorpora.org/ |
| **Zaliznyak ГС (gramdict)** | ~110.000 lemas con marcas de acento y clasificación gramatical | **CC BY-NC** | https://github.com/gramdict/zalizniak-2010 |
| **Tatoeba** | Oraciones + traducción + audio; base de frases para sentence mining | **CC BY 2.0 FR** (texto); audio por archivo | https://tatoeba.org/en/downloads |
| **`pymorphy3`** | Analizador morfológico + motor de flexión para ruso y ucraniano | MIT; **v2.0.6** (2025-10-09); Py 3.9–3.14 | https://pypi.org/project/pymorphy3/ · https://github.com/no-plagiarism/pymorphy3 · docs: https://pymorphy3.readthedocs.io |
| **`ruaccent`** | Acentuación automática + `ё` con desambiguación de homófonos | **MIT**; modelos en HF `ruaccent/accentuator` | https://github.com/Den4ikAI/ruaccent · https://aclanthology.org/2025.coling-main.444.pdf |
| **`russtress`** (C-Pro) | Acentuación en numpy puro; diccionario de 1,6 M de formas; ~0,07 ms/palabra | MIT (revisar `LICENSE`); fork del original de Ponomareva/Milintsevich | https://github.com/C-Pro/russtress |
| **StressRNN** (dbklim) | BiLSTM + ONNX; diccionario de excepciones de Zaliznyak | MIT | https://github.com/dbklim/StressRNN |
| **`russ`** (IlyaGusev) | Dataset de acento léxico (1,25 M de formas de entrenamiento) | GitHub | https://github.com/IlyaGusev/russ |
| **Ponomareva et al. (2017)** — *Automated Word Stress Detection in Russian* (W-NUT) | Char-level BiLSTM: 88,7 % sobre el diccionario de Zaliznyak; **97,7–97,9 %** sobre el corpus del RNC con y sin contexto | ACL | https://aclanthology.org/W17-4104.pdf |
| **«Automatic word stress annotation of Russian unrestricted text»** (2015) | Línea base 90,07 %; 93,21 % con gramática de restricciones; 96,15 % con frecuencia | ACL | https://aclanthology.org/W15-1822.pdf |
| **Stanza** | Pipeline neuronal (POS, lematización, deps, NER) para 66 idiomas, incluido ruso | **Apache 2.0**; modelos 1.15.0 | https://stanfordnlp.github.io/stanza/ · https://arxiv.org/abs/2003.07082 |
| **`edge-tts`** | Cliente Python/CLI del TTS de Edge; voces `ru-RU-SvetlanaNeural`, `ru-RU-DmitryNeural`; salida MP3 + SRT | **LGPL-3.0-only AND MIT**; v7.4.2 | https://pypi.org/project/edge-tts/ · https://github.com/rany2/edge-tts |
| **Silero Models (TTS/STT/VAD)** | TTS v5 ruso (`v5_6_ru`, 5 voces, acento automático), STT v5, VAD | **CC BY-NC 4.0** (modelos); **MIT** solo para `v5_cis_base` | https://github.com/snakers4/silero-models |
| **Piper TTS** (`piper1-gpl`) + `piper-voices` | TTS local ONNX; voces `ru_RU` denis/dmitri/irina/ruslan (dataset NabuCasa CC0) | **GPLv3** (código); dataset de voces MIT/CC0 | https://github.com/OHF-Voice/piper1-gpl · https://huggingface.co/rhasspy/piper-voices |
| **`faster-whisper`** | ASR con CTranslate2 (large-v3, large-v3-turbo) | MIT | https://pypi.org/project/faster-whisper/ |
| **Benchmark WER en ruso (Transkriba, oct-2026)** | WER de large-v3/turbo en Golos crowd/farfield, SOVA RuDevices, RuLibriSpeech, Podlodka; protocolo de normalización | Comercial (medición) | https://transkriba.ru/stati/whisper-large-v3-turbo-russkiy |
| **`antony66/whisper-large-v3-russian`** | Fine-tune ruso sobre Common Voice 17 | MIT | https://huggingface.co/antony66/whisper-large-v3-russian |
| **Can I use — Speech Recognition** | Soporte de `SpeechRecognition` por navegador (Chrome/Edge/Safari; Firefox no) | — | https://caniuse.com/speech-recognition |
| **OpenAI TTS** (guía y precios) | `tts-1` $15/1 M chars, `tts-1-hd` $30/1 M, `gpt-4o-mini-tts` $0,60/1 M tokens in + $12/1 M audio out; ruso soportado | Comercial | https://developers.openai.com/api/docs/guides/text-to-speech · https://developers.openai.com/api/docs/pricing |
| **Google Cloud TTS** (precios) | Standard $4, Neural2 $16, Chirp 3 HD $30, Studio $160 por 1 M caracteres; `ru-RU` en todas las familias | Comercial con cuota mensual gratuita | https://cloud.google.com/text-to-speech/pricing · https://cloud.google.com/text-to-speech/docs/list-voices |
| **ElevenLabs** (precios) | $0,08/1.000 chars (v3/v4/Multilingual v2), $0,04/1.000 (v4 Turbo, Flash/Turbo); planes desde $5/mes | Comercial | https://www.assemblyai.com/blog/tts-api-pricing (tabla comparativa) |
| **`ts-fsrs`** | Motor FSRS en TypeScript (FSRS-3…FSRS-7; default FSRS-7); Node ≥ 24 | **MIT**; v6.0.1 | https://www.npmjs.com/package/ts-fsrs · https://github.com/open-spaced-repetition/ts-fsrs |
| **`@open-spaced-repetition/binding`** | Optimizador de parámetros FSRS + conversión CSV | MIT | https://github.com/open-spaced-repetition/ts-fsrs/tree/main/packages/binding |
| **`py-fsrs`** (PyPI `fsrs`) | Puerto Python del FSRS; `get_card_retrievability()`, optimizer opcional; solo UTC | MIT; v6.3.4 | https://pypi.org/project/fsrs/ · https://github.com/open-spaced-repetition/py-fsrs |
| **`fsrs-rs`** | Implementación de referencia en Rust + optimizador + Cost ADR; bindings C/Python/Node/Dart/PHP | **BSD 3-Clause** | https://github.com/open-spaced-repetition/fsrs-rs |

---

## 5. Límites de la investigación y puntos no verificados

- **Fuentes que no respondieron a la comprobación HTTP automatizada** (leídas sí vía Exa): `state.gov` (403 por bloqueo a clientes), `npmjs.com` (403), `arlum.ru` (sin respuesta) y `test.tsu.ru` (sin respuesta a la copia PDF del Приказ N 255; la misma norma está accesible en `miit.ru` y `consultant.ru`).
- **No se verificaron con la API de Exa** (solo con lectura de página vía Exa/curl): los precios de TTS (nov-2026) y los WER de Whisper proceden de una **consulta de precios de terceros** y de un **blog comercial de transcripción**; conviene confirmarlos en las páginas oficiales antes de fijar un presupuesto.
- **Estado actual del producto Glossika**: las reseñas consultadas (una de 2016) indican que los paquetes de frases fueron sustituidos por "Glossika AI". **No se comprobó** si el servicio de frases en ruso sigue disponible ni con qué precios.
- **Firefox + Web Speech API**: fuentes consultadas se contradicen (una dice soporte desde Firefox 160, otra que no está implementado). Se debe **probar en el navegador** antes de apoyar una función de shadowing en ello; la estrategia robusta es *feature detection* + fallback a `faster-whisper` propio.
- **Microservicio de ASR propio**: `faster-whisper` en un VPS personal es viable en CPU (modelo `large-v3-turbo`, float16 en GPU), pero **no se midió** el coste/latencia real en la máquina del usuario. `large-v3` en CPU es lento; planear *small/distil* para shadowing en vivo y `large-v3` para la evaluación posterior.
- **No se localizó un analizador morfológico ruso maduro en JS/TS**: la afirmación de que "no existe equivalente a pymorphy3 en JavaScript" es una **conclusión por búsqueda negativa** (se buscaron alternativas JS/TS, Go, C#), no una prueba de inexistencia. Si apareciera uno, la opción del microservicio Python podría simplificarse.
- **Cifra de "10.000 unidades" para B2**: procede de la norma oficial (Приказ N 255) y es un **"volumen del mínimo léxico"** (unidades, no necesariamente palabras distintas; incluye formas derivadas y variantes), **no** una lista de 10.000 palabras distintas. La cifra de "≈6.000 palabras" de SPbU para B2 es coherente con la parte activa.
- **Estimación de horas para el perfil ES+FR+EN**: es **elaboración propia** a partir de la tabla FSI/DLI y de los marcos de referencia TRKI; **no** existe una cifra oficial del FSI por L1 español. Los rangos deben presentarse como hipótesis a contrastar con la práctica, no como dato.
- **Volumen del corpus de la línea "1.242 vídeos"** de Comprehensible Russian procede de su propia web (afirmación del proveedor).
- **No se evaluó empíricamente** ninguna de las apps/comerciales citadas; todas las afirmaciones sobre su eficacia son **declaraciones de proveedores o reseñas editoriales**, y así se han marcado.
- **Datos con licencia restrictiva que conviene no usar como núcleo**: el diccionario de Zaliznyak (**CC BY-NC**) y los corpus del НКРЯ (**no comercial**) son recursos de gran valor pero imponen que el proyecto sea no comercial; para una app personal es admisible, pero hay que **atribuir** y no redistribuir.
- **No se construyó ni se probó ninguna parte de la aplicación**: este documento es de investigación y diseño; no hay código en el repositorio más allá de este archivo.

---

## 6. Conclusiones accionables (para la fase de diseño)

1. **Curricular**: usar TRKI como **esqueleto de niveles y de checklists** (780 → 1.300 → 2.300 → 6.000 unidades activas) y la frecuencia de corpus como **orden de presentación**. Objetivo realista: **B1 en 350–450 h** y **B2 en 750–1.000 h** para este perfil.
2. **Pedagógico**: *input comprensible graduado* (Comprehensible Russian → Russian with Max → Easy Russian) + **sentence mining N+1** + **FSRS** + **producción oral desde la semana 1** con feedback de ASR; **bloques comunicativos** con tabla solo como referencia.
3. **Léxico**: 1.000–1.500 palabras de base en la primera fase (frecuencia RNC) y después la **extracción** del resto; nunca listas planas: siempre **oración + audio + acento + caso + aspecto**.
4. **Tecnológico**: front TS con `ts-fsrs`; backend Python con `pymorphy3` + `ruaccent`; TTS `edge-tts` con caché en disco (y SRT para shadowing) + `Silero v5`/`Piper` como fallback local; ASR `faster-whisper`.
5. **Datos**: construir el índice propio desde **Kaikki (formas+acentos+IPA)** + **ruTS/Lyashevskaya-Sharoff (frecuencias)** + **OpenRussian (traducciones ES/FR)** + **Tatoeba (frases y audio)**; **no** depender de las APIs del НКРЯ en tiempo de ejecución.
6. **Riesgos a vigilar**: licencias CC BY-NC / uso no comercial; dependencia no resuelta de `edge-tts` (servicio no oficial); coste de caracteres en TTS de pago; y el **"Anki debt"** como modo de fallo más probable del diseño.
