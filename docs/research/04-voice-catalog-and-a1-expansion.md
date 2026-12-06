# 04 — Catálogo de voces de referencia abiertas (F5-TTS-Russian) + Pack de expansión A1

**Documento de investigación y contenido · Proyecto "moray"**
**Rol:** Heavy-Token Research & Content Generation (Pi · MiniMax xhigh)
**Fecha de trabajo:** 2026-12-02
**Fuente de verdad lingüística:** `docs/research/03-gemini-analysis-and-blueprint.md` (`03`). Todo lo que sigue respeta las correcciones de `03` y **no** reutiliza ninguna regla de `02`.

---

## 0. Resumen ejecutivo

| Entregable | Resultado |
|---|---|
| **Parte 1 — Catálogo de voces** | 4 candidatas verificadas (2 mujeres + 2 hombres), todas con licencia abierta y **URL de descarga directa comprobada por HTTP 200**. 3 son grabación de estudio (LibriVox → dataset OpenSLR SLR-96 *RuLS*, dominio público) y 1 es habla conversacional moderna (Tatoeba, CC BY 4.0). |
| **Hallazgo colateral importante** | Las dos voces que **ya usa el repo** están mal etiquetadas en `scripts/tts/voices/voices_meta.json` y `SOURCES.md`: `namikiri` es **CC BY-NC 4.0** (no "CC BY 2.0 FR") y `retr0ra1n` es **CC0 1.0** (no "CC BY 2.0 FR"). Ver §1.5. |
| **Parte 2 — Pack A1** | 3 microhistorias nuevas (`story-06`..`story-08`) con tabla token a token completa, 6 drills PI nuevos no posicionales y 8 tarjetas SRS nuevas (`seed-exp-01`..`08`), con `f5_text` listo para el pipeline F5. |
| **Límites** | §3 (`## Declared Limits`) lista todo lo que no se pudo verificar en vivo. |

### Convenciones aplicadas (idénticas a `03` y al resto del repo)

* **Texto visible:** acento tónico con acento agudo combinante **`U+0301` DESPUÉS** de la vocal tónica (`молоко́`). Nunca se añade `U+0301` a `ё` (siempre tónica en ruso estándar: `всё`, `идёт`, `твёрдым`).
* **`f5_text`:** `+` **inmediatamente ANTES** de la vocal tónica (`молок+о`), dejando `ё` intacta (`идёт`, `всё`).
* **Regla de simulación de `f5_text`:** `f5_text` = `textRu` con la marca `U+0301` eliminada y un `+` insertado justo antes de la vocal que la llevaba. Si en `textRu` una palabra **no** lleva marca de acento (monosilábica inequívoca: `я`, `в`, `на`, `час`, `дум`), en `f5_text` **no** lleva `+`. Todas las parejas de este documento se validaron automáticamente contra esa regla (§2.6).

---

# PARTE 1 — Catálogo de voces de referencia abiertas para `F5-TTS-Russian`

## 1.1 Método de verificación (qué se hizo, en orden)

1. **Barrido de la voz nativa abierta con licencia reutilizable.** Se descargó el export oficial de Tatoeba `sentences_with_audio.tar.bz2` (1 241 049 filas) y el volcado por idioma `rus_sentences.tsv.bz2` (1 242 096 frases). Se hizo el *join* `sentence_id ↔ audio_id ↔ usuario ↔ licencia` y se filtró por licencia reutilizable fuera de Tatoeba.
2. **Inventario real de voces abiertas en el corpus ruso.** Resultado: solo **5 hablantes** con licencia abierta en todo Tatoeba (tabla §1.5). Los cuatro con más material son **masculinos** (medido por F0), por lo que **Tatoeba no puede cubrir el requisito de 2 mujeres**.
3. **Búsqueda de fuente con género documentado.** Se localizó **OpenSLR SLR-96 «Russian LibriSpeech» (RuLS)**, dataset derivado de los audiolibros de LibriVox, cuyo metadato oficial `CHAPTERS_READERS.TXT` incluye explícitamente el campo `GENDER` de cada lector. Eso da **género documentado por fuente primaria**, no inferido.
4. **Verificación HTTP real** de cada URL con `curl -I` / `curl -sIL` (código de estado + `Content-Type` + `Content-Length`), nunca inventada.
5. **Medición acústica objetiva** de cada clip candidato con Python + NumPy: duración real, **F0 mediana** (autocorrelación con umbral de confianza 0.35, banda 60–400 Hz), percentiles P10/P90, relación señal-ruido (RMS), pico y detección de *clipping*, y offset de DC.
6. **Prueba de que el clip es reproducible desde una URL directa**: se descargó el MP3 de capítulo de LibriVox y se localizó el clip por **correlación cruzada normalizada** contra el WAV de RuLS. Correlaciones obtenidas: **0.9998 / 1.0000 / 1.0000**. Con ello cada ficha da un comando `ffmpeg` exacto que reproduce el mismo audio desde una URL MP3 pequeña (2–13 MB), sin descargar los 8.5 GB del dataset.

## 1.2 Resumen de los 4 candidatos

| # | Voz | Género | Timbre / registro | Dur. | F0 mediana | SNR | Licencia | Descarga directa |
|---|---|---|---|---|---|---|---|---|
| **V1** | `violin` (LibriVox reader 5397) | **F** | Claro, brillante, frase continua y contenida | **7.66 s** | **231.9 Hz** (P10 198.8 / P90 301.9) | 34.6 dB | **Dominio público** `[primary]` | MP3 capítulo `poemi_12`, corte **481.49 s** |
| **V2** | `albus865` (LibriVox reader 3056) | **F** | Agudo, metálico, dicción muy limpia | **6.94 s** | **238.8 Hz** (P10 207.8 / P90 355.6) | **49.9 dB** | **Dominio público** `[primary]` | MP3 capítulo `poemi_05`, corte **1097.97 s** |
| **V3** | `Create` (LibriVox reader 4471) | **M** | Media, grave, muy estable (narración) | **8.50 s** | **145.5 Hz** (P10 118.5 / P90 250.0) | **70.2 dB** | **Dominio público** `[primary]` | MP3 capítulo `poemi_06`, corte **670.09 s** |
| **V4** | `fjay69` (Tatoeba) | **M** | Grave, natural, hablada (sin marcar) | **4.08 s** | **109.2 Hz** (P10 99.8 / P90 136.7) | 32.3 dB | **CC BY 4.0** `[primary]` | `tatoeba.org/en/audio/download/738390` |

> **Nota de diseño (importante para el usuario).** V1–V3 son lectura de estudio de Pushkin: la **timbre** es de locución profesional, pero el **registro** es literario/arcaico. Para un corpus docente A1 moderno, V4 (habla conversacional contemporánea) es la referencia cuyo *timbre* mejor casa con el español neutro. Lo ideal es usar **V2 o V3 como voz de referencia de TTS** (limpieza máxima) y **V1 o V4 como segunda voz para contrastar** el material difícil.

---

## 1.3 Fichas por voz

### V1 — `violin` (mujer) · estudio · Dominio público

1. **Nombre del hablante / lector:** `violin` — lector/a de LibriVox, id. de lector **5397**, misma id. que el `speaker_id` de RuLS. Gén. **F** documentado en `CHAPTERS_READERS.TXT` (OpenSLR SLR-96) `[primary]`. Corroborado por F0 mediana 231.9 Hz.
2. **Timbre / registro:** voz femenina clara y brillante, con expresividad contenida; frase continua sin cortes. El F0 alto (P90 301.9 Hz) y la varianza moderada (σ 41.5 Hz) indican una voz de soprano, articulada pero no sobreactuada.
3. **Duración estimada (medida):** **7.66 s** (`dev/audio/5397/2145/poemi_12_pushkin_0054.wav`, WAV PCM 16-bit / 16 kHz / mono).
4. **URL de página fuente (verificada HTTP 200):** `https://librivox.org/poemi-alexander-pushkin/` (libro «Поэмы» / *Poems*, Pushkin) y `https://librivox.org/reader/5397`.
5. **URL de descarga directa (verificada HTTP 200, `Content-Type: audio/mpeg`):**
   `https://www.archive.org/download/poemi_1111_librivox/poemi_12_pushkin_64kb.mp3` → 13 480 427 bytes.
   El clip es el segmento **t = 481.49 s, duración 7.66 s** de ese MP3 (correlación cruzada normalizada **0.9998** contra el WAV de RuLS).
   Ruta equivalente dentro de RuLS: `dev/audio/5397/2145/poemi_12_pushkin_0054.wav` en `https://www.openslr.org/resources/96/ruls_data.tar.gz` (8 505 MiB, descarga por *streaming* con `tar`).
6. **Licencia exacta:** **Dominio público** `[primary]`.
   * `https://www.openslr.org/resources/96/info.txt` → `license: The dataset is Public Domain in the USA.`
   * `https://www.openslr.org/resources/96/about.html` → "Russian LibriSpeech (RuLS) dataset is based on LibriVox's public domain audio books".
   * `https://librivox.org/poemi-alexander-pushkin/` → "LibriVox recordings are Public Domain in the USA."
   * *Atribución recomendada:* `violin` — «Медный всадник» (Pushkin), LibriVox / OpenSLR SLR-96.
7. **Transcripción verbatim** (`text_ru`, con `U+0301`) y `f5_text`:

   ```json
   {
     "id": "voice-v1-violin",
     "file": "ref_v1_violin.wav",
     "author": "violin",
     "source": "https://librivox.org/poemi-alexander-pushkin/",
     "attribution_page": "https://librivox.org/reader/5397",
     "audio_url": "https://www.archive.org/download/poemi_1111_librivox/poemi_12_pushkin_64kb.mp3",
     "clip_start_s": 481.49,
     "clip_duration_s": 7.66,
     "ruls_path": "dev/audio/5397/2145/poemi_12_pushkin_0054.wav",
     "dataset_url": "https://www.openslr.org/resources/96/ruls_data.tar.gz",
     "license": "Public Domain",
     "license_source": "https://www.openslr.org/resources/96/info.txt",
     "gender": "F",
     "f0_median_hz": 231.9,
     "snr_db": 34.6,
     "text_ru": "В своём саду́, печа́льных дум полна́, Проводи́т час неви́нного досу́га И сно́ва ждёт плени́тельного сна.",
     "f5_text": "В своём сад+у, печ+альных дум полн+а, Провод+ит час нев+инного дос+уга И сн+ова ждёт плен+ительного сна."
   }
   ```

---

### V2 — `albus865` (mujer) · estudio · Dominio público

1. **Nombre del hablante / lector:** `albus865` — LibriVox, id. **3056**. Gén. **F** `[primary]` (`CHAPTERS_READERS.TXT`), corroborado por F0 238.8 Hz.
2. **Timbre / registro:** la voz femenina más *limpia* del catálogo: relación señal-ruido de **49.9 dB** y pico 0.401 (sin clipping). Aguda y metálica, con dicción de lectura muy articulada; es la mejor candidata si la prioridad es **calidad de audio de referencia** para F5.
3. **Duración estimada (medida):** **6.94 s** (`test/audio/3056/2145/poemi_05_pushkin_0122.wav`).
4. **URL de página fuente (HTTP 200):** `https://librivox.org/poemi-alexander-pushkin/` y `https://librivox.org/reader/3056`.
5. **URL de descarga directa (HTTP 200, `audio/mpeg`):**
   `https://www.archive.org/download/poemi_1111_librivox/poemi_05_pushkin_64kb.mp3` → 10 995 458 bytes.
   Segmento **t = 1097.97 s, duración 6.94 s** (correlación **1.0000**).
   Ruta RuLS: `test/audio/3056/2145/poemi_05_pushkin_0122.wav`.
6. **Licencia exacta:** **Dominio público** `[primary]` (mismas tres fuentes que en V1).
7. **Transcripción verbatim y `f5_text`:**

   ```json
   {
     "id": "voice-v2-albus865",
     "file": "ref_v2_albus865.wav",
     "author": "albus865",
     "source": "https://librivox.org/poemi-alexander-pushkin/",
     "attribution_page": "https://librivox.org/reader/3056",
     "audio_url": "https://www.archive.org/download/poemi_1111_librivox/poemi_05_pushkin_64kb.mp3",
     "clip_start_s": 1097.97,
     "clip_duration_s": 6.94,
     "ruls_path": "test/audio/3056/2145/poemi_05_pushkin_0122.wav",
     "dataset_url": "https://www.openslr.org/resources/96/ruls_data.tar.gz",
     "license": "Public Domain",
     "license_source": "https://www.openslr.org/resources/96/info.txt",
     "gender": "F",
     "f0_median_hz": 238.8,
     "snr_db": 49.9,
     "text_ru": "К нему́ волше́бница яви́лась, Ве́щая: «Зна́ешь ли меня́? Ступа́й за мной»",
     "f5_text": "К нем+у волш+ебница яв+илась, В+ещая: «Зн+аешь ли мен+я? Ступ+ай за мной»"
   }
   ```

   *(El bloque JSON anterior ya lleva `text_ru` sin `+` y con las marcas `U+0301`; `f5_text` lleva el `+` delante de la vocal tónica y conserva `ё` intacto.)*

---

### V3 — `Create` (hombre) · estudio · Dominio público

1. **Nombre del hablante / lector:** `Create` — LibriVox, id. **4471**. Gén. **M** `[primary]` (`CHAPTERS_READERS.TXT`), corroborado por F0 145.5 Hz (masculina, aunque en el registro de tenor).
2. **Timbre / registro:** la **voz más limpia del catálogo**: SNR **70.2 dB**, pico 0.317, sin clipping, F0 con P10 118.5 Hz. Narración contenida, ritmo muy regular; ideal como voz de referencia masculina de estudio.
3. **Duración estimada (medida):** **8.50 s** (`test/audio/4471/2145/poemi_06_pushkin_0070.wav`).
4. **URL de página fuente (HTTP 200):** `https://librivox.org/poemi-alexander-pushkin/` y `https://librivox.org/reader/4471`.
5. **URL de descarga directa (HTTP 200, `audio/mpeg`):**
   `https://www.archive.org/download/poemi_1111_librivox/poemi_06_pushkin_64kb.mp3` → 2 809 747 bytes (el MP3 más pequeño de los tres).
   Segmento **t = 670.09 s, duración 8.50 s** (correlación **1.0000**).
   Ruta RuLS: `test/audio/4471/2145/poemi_06_pushkin_0070.wav`.
6. **Licencia exacta:** **Dominio público** `[primary]` (mismas fuentes que V1/V2).
7. **Transcripción verbatim y `f5_text`:**

   ```json
   {
     "id": "voice-v3-create",
     "file": "ref_v3_create.wav",
     "author": "Create",
     "source": "https://librivox.org/poemi-alexander-pushkin/",
     "attribution_page": "https://librivox.org/reader/4471",
     "audio_url": "https://www.archive.org/download/poemi_1111_librivox/poemi_06_pushkin_64kb.mp3",
     "clip_start_s": 670.09,
     "clip_duration_s": 8.50,
     "ruls_path": "test/audio/4471/2145/poemi_06_pushkin_0070.wav",
     "dataset_url": "https://www.openslr.org/resources/96/ruls_data.tar.gz",
     "license": "Public Domain",
     "license_source": "https://www.openslr.org/resources/96/info.txt",
     "gender": "M",
     "f0_median_hz": 145.5,
     "snr_db": 70.2,
     "text_ru": "Уж кня́зь гото́в, уж он верхо́м, Уж он лети́т живо́й и здра́вый Че́рез поля́, че́рез дубра́вы.",
     "f5_text": "Уж кн+язь гот+ов, уж он верх+ом, Уж он лет+ит жив+ой и здр+авый Ч+ерез пол+я, ч+ерез дубр+авы."
   }
   ```

---

### V4 — `fjay69` (hombre) · habla contemporánea · CC BY 4.0

1. **Nombre del hablante:** `fjay69` — colaborador de Tatoeba desde octubre de 2017, 3 141 grabaciones de audio, todas bajo **CC BY 4.0** según el export oficial. Género **M** inferido por F0 mediana 109.2 Hz (rango masculino) `[secondary]`.
2. **Timbre / registro:** voz masculina grave y **hablada**, sin prosodia de lectura, con reducción vocálica real y natural. Es la contraparte moderna de V3: no es "calidad de estudio", pero es la que mejor casa con el español neutro del usuario y con el material A1 cotidiano.
3. **Duración estimada (medida):** **4.08 s** (`https://tatoeba.org/en/audio/download/738390`, 25 464 bytes, MP3).
4. **URL de página fuente (HTTP 200):** `https://tatoeba.org/en/sentences/show/2531123` (frase `Мороженое было таким твёрдым, что они ели его ножом и вилкой.`, con el reproductor de audio y el enlace al autor) y `https://tatoeba.org/en/user/profile/fjay69`.
5. **URL de descarga directa (HTTP 200, `Content-Type: audio/mpeg`, 25 464 bytes):** `https://tatoeba.org/en/audio/download/738390`.
6. **Licencia exacta:** **CC BY 4.0** `[primary]`.
   * Export oficial de Tatoeba `sentences_with_audio.tar.bz2`, fila `2531123  738390  fjay69  CC BY 4.0` (campo 4 = licencia elegida por el colaborador).
   * `https://tatoeba.org/en/downloads` documenta ese campo: *"Other fields indicate who recorded the audio, its license and a URL to attribute the author."*
   * *Atribución obligatoria:* `fjay69`, CC BY 4.0, vía Tatoeba.
7. **Transcripción verbatim y `f5_text`:**

   ```json
   {
     "id": "voice-v4-fjay69",
     "file": "ref_v4_fjay69.wav",
     "author": "fjay69",
     "source": "https://tatoeba.org/en/sentences/show/2531123",
     "attribution_page": "https://tatoeba.org/en/user/profile/fjay69",
     "audio_url": "https://tatoeba.org/en/audio/download/738390",
     "sentence_id": 2531123,
     "audio_id": 738390,
     "license": "CC BY 4.0",
     "license_source": "https://downloads.tatoeba.org/exports/sentences_with_audio.tar.bz2",
     "gender": "M",
     "f0_median_hz": 109.2,
     "snr_db": 32.3,
     "text_ru": "Моро́женое бы́ло таки́м твёрдым, что они́ е́ли его́ но́жом и ви́лкой.",
     "f5_text": "Мор+оженое б+ыло так+им твёрдым, что он+и +ели ег+о н+ожом и в+илкой."
   }
   ```

---

## 1.4 Alternativas verificadas (respaldo si el usuario cambia de opinión)

Todas medidas con el mismo protocolo; `ruls_path` relativo a `ruls_data.tar.gz`; el MP3 de capítulo se obtiene sustituyendo el número de capítulo en
`https://www.archive.org/download/poemi_1111_librivox/poemi_NN_pushkin_64kb.mp3`.

| Voz | Gender | Archivo RuLS | Dur. | F0 med. | SNR | Licencia | Observación |
|---|---|---|---|---|---|---|---|
| `violin` (alternativa) | F | `dev/audio/5397/2145/poemi_19_pushkin_0084.wav` | 5.93 s | 231.9 Hz | 40.1 dB | Dominio público | σ 26.6 Hz, la voz más estable de las femeninas |
| `albus865` (alt.) | F | `test/audio/3056/2145/poemi_05_pushkin_0122.wav` → alt. `poemi_04_pushkin_0046.wav` | 8.28 s | 275.9 Hz | 45.7 dB | Dominio público | más aguda y más expresiva |
| `ForeignGirl` | F | `test/audio/2671/2145/poemi_01_pushkin_0109.wav` | 4.49 s | 238.8 Hz | **14.3 dB** | Dominio público | ⚠️ ruido de fondo alto: no recomendada |
| `RussLib` | F | `test/audio/4091/2145/poemi_26_pushkin_0033.wav` | 5.44 s | 207.8 Hz | **14.9 dB** | Dominio público | ⚠️ ruido alto |
| `ni` | F | `test/audio/5548/2145/poemi_14_pushkin_0003.wav` | 4.90 s | 158.4 Hz | 28.5 dB | Dominio público | registro grave, calidad media |
| `Create` (alt.) | M | `test/audio/4471/2145/poemi_10_pushkin_0036.wav` | 8.67 s | 134.5 Hz | 58.0 dB | Dominio público | alternativa masculina más grave |
| `Chamberlain` | M | `test/audio/2826/2145/poemi_09_pushkin_0035.wav` | 4.42 s | 141.6 Hz | 24.3 dB | Dominio público | ⚠️ ruido medio, F0 con octavas altas |
| `Cardray` | M | `test/audio/4372/2145/poemi_15_pushkin_0036.wav` | 8.18 s | 115.9 Hz | **12.2 dB** | Dominio público | ⚠️ **descartar**: ruido de fondo y offset DC (‑0.0137) |
| `fjay69` (alt.) | M | `https://tatoeba.org/en/audio/download/724809` (frase `1182048`) | 4.92 s | 109.6 Hz | 27.6 dB | CC BY 4.0 | alternativa conversacional más larga |
| `Inego` | M | `https://tatoeba.org/en/audio/download/62` | 4.60 s | 136.8 Hz | 50.1 dB | CC BY 4.0 | SNR excellent, pero F0 con banda alta irregular |
| `EugeneGS` | M | `https://tatoeba.org/en/audio/download/1264982` | 4.31 s | 107.1 Hz | 26.1 dB | CC BY 4.0 | opción secundaria |
| `Alex_M` | M? | `https://tatoeba.org/en/audio/download/1231633` | 4.88 s | 145.2 Hz | 51.3 dB | CC BY 4.0 | ⚠️ género **no** documentado; F0 ambigua (P10 111.8 / P90 177.8) |
| `namikiri` (ya en el repo) | F | `https://tatoeba.org/en/audio/download/127887` | 6.38 s | 161.0 Hz | 29.3 dB | **CC BY-NC 4.0** ⚠️ | ya es la voz `ref_primary.wav` |
| `retr0ra1n` (ya en el repo) | M | `https://tatoeba.org/en/audio/download/1278956` | 2.87 s | ~100 Hz | — | **CC0 1.0** ✅ | ya es `ref_secondary.wav`, pero **2.87 s es demasiado corto** para F5 |

## 1.5 Corrección de metadatos de las voces ya presentes en el repo

Verificado contra el export oficial `sentences_with_audio.tar.bz2` (campo 4 = licencia declarada por el colaborador):

| Archivo actual | Autor | Licencia **real** | Licencia **declarada hoy en el repo** | Acción sugerida |
|---|---|---|---|---|
| `ref_primary.wav` (audio 127887, frase 2335296) | `namikiri` | **CC BY-NC 4.0** | "CC BY 2.0 FR" ❌ | Corregir a `CC BY-NC 4.0` en `voices_meta.json` y `SOURCES.md`. El proyecto es personal/local, así que NC no bloquea; pero si algún día se publica, NC obliga a revisar. |
| `ref_secondary.wav` (audio 1278956, frase 13350033) | `retr0ra1n` | **CC0 1.0** | "CC BY 2.0 FR" ❌ | Corregir a `CC0 1.0`. Licencia **más permisiva** que la declarada: sin riesgo, pero la atribución es opcional. |

Además: `ref_secondary.wav` dura **2.87 s**, por debajo del rango recomendado (4–10 s) para una referencia zero-shot de F5-TTS. **V3 (`Create`, 8.50 s, SNR 70 dB) es un sustituto directo y mejor.**

## 1.6 Cómo materializar las 4 referencias (comandos exactos)

```bash
# --- V1 / V2 / V3 : desde los MP3 de LibriVox (verificados, corte exacto) ---
mkdir -p scripts/tts/voices

# V1 — violin (F) — 7.66 s desde t=481.49
curl -L -o /tmp/poemi_12.mp3 "https://www.archive.org/download/poemi_1111_librivox/poemi_12_pushkin_64kb.mp3"
ffmpeg -y -i /tmp/poemi_12.mp3 -ss 481.49 -t 7.66 -ar 24000 -ac 1 -c:a pcm_s16le scripts/tts/voices/ref_v1_violin.wav

# V2 — albus865 (F) — 6.94 s desde t=1097.97
curl -L -o /tmp/poemi_05.mp3 "https://www.archive.org/download/poemi_1111_librivox/poemi_05_pushkin_64kb.mp3"
ffmpeg -y -i /tmp/poemi_05.mp3 -ss 1097.97 -t 6.94 -ar 24000 -ac 1 -c:a pcm_s16le scripts/tts/voices/ref_v2_albus865.wav

# V3 — Create (M) — 8.50 s desde t=670.09
curl -L -o /tmp/poemi_06.mp3 "https://www.archive.org/download/poemi_1111_librivox/poemi_06_pushkin_64kb.mp3"
ffmpeg -y -i /tmp/poemi_06.mp3 -ss 670.09 -t 8.50 -ar 24000 -ac 1 -c:a pcm_s16le scripts/tts/voices/ref_v3_create.wav

# V4 — fjay69 (M) — MP3 completo de Tatoeba (4.08 s), se decodifica tal cual
curl -L -o /tmp/v4.mp3 "https://tatoeba.org/en/audio/download/738390"
ffmpeg -y -i /tmp/v4.mp3 -ar 24000 -ac 1 -c:a pcm_s16le scripts/tts/voices/ref_v4_fjay69.wav
```

Los WAV de RuLS vienen a **16 kHz**; por eso el comando anterior **remuestrea a 24 kHz**, que es el formato de referencia que usa ya el repo (`SOURCES.md`: "24 kHz mono"). Remuestrear con `ffmpeg` es aceptable para una referencia zero-shot; si se quiere máxima fidelidad, alternativa exacta es decodificar el WAV de RuLS tal cual y subirlo a 24 kHz con un resampler de alta calidad (`soxr`).

---

# PARTE 2 — Pack de expansión A1

## 2.0 Criterio de no solapamiento con `stories.ts` existente

`stories.ts` ya cubre (story-01..05): (1) nominativo y cópula cero con cognados; (2) preposicional estático `в/на + Prep`; (3) acusativo inanimado + primer OVS; (4) genitivo de ausencia `у меня́ нет` + instrumental `с`; (5) dativo experimentante + imperativo negativo + primer DOM animado.

Este pack **no repite** ninguno de esos objetivos; los tres temas nuevos son:

| Historia | Objetivo **nuevo** | Por qué es de alto rendimiento en A1 |
|---|---|---|
| `story-06` | Verbos de movimiento **unidireccional vs. habitual** + **Acusativo de dirección** (`в/на + Acus.`) | Es el par que más veces se confunde al hablar; y `в/на` cambia de caso según sea *lugar* o *destino*, algo que el español resuelve con preposiciones distintas. |
| `story-07` | **Numerales 1 / 2–4 / 5+** (que imponen el caso del sustantivo) + léxico de compra + **falsos amigos** | El numeral es el primer caso que se aprende *por regla del numeral* y no sustantivo a sustantivo: 1 pide Nominativo, 2–4 Genitivo singular y 5+ Genitivo plural. |
| `story-08` | **Futuro**: `бу́ду + infinitivo` vs. perfectivo conjugado; **cópula en pasado/futuro** (`бы́ло/бу́дет`) | El español carece de esta cópula en presente pero no en pasado/futuro; es el error que `03` señala explícitamente (§1.3.A). |

Cada oración lleva además su `f5_text` (que hoy **no existe** en `src/types.ts`; ver §2.6).

---

## 2.1 `story-06` — Verbos de movimiento y acusativo de dirección

| Campo | Valor |
|---|---|
| `id` | `story-06-movimiento` |
| `order` | `6` |
| `phase` | `Fase 1` |
| `caseFocus` | `Verbos de movimiento unidireccional vs. habitual + Acusativo de dirección (в/на + Acus.)` |
| `titleRu` | `Доро́га в магази́н` |
| `titleEs` | `El camino a la tienda` |
| `wordCount` | `44` |
| `targetNoteEs` | `Contrasta идти́ (un viaje concreto ahora) con ходи́ть (ir y volver por costumbre) y е́хать con е́здить; muestra que в/на con destino exige Acusativo (магази́н) mientras que con ubicación estática exigiría Preposicional (в магази́не).` |
| `f5_text` (título) | `Дор+ога в магаз+ин` |

### Oraciones

| id | textRu | f5_text | translationEs | wordCount |
|---|---|---|---|---|
| **s6-1** | `У́тром я иду́ в магази́н, потому́ что мне ну́жно купи́ть молоко́.` | `+Утром я ид+у в магаз+ин, потом+у что мне н+ужно куп+ить молок+о.` | `Por la mañana voy a la tienda, porque necesito comprar leche.` | 11 |
| **s6-2** | `Ка́ждый день я хожу́ в магази́н, но сего́дня я иду́ в кино́.` | `К+аждый день я хож+у в магаз+ин, но сег+одня я ид+у в кин+о.` | `Cada día voy a la tienda, pero hoy voy al cine.` | 12 |
|  **s6-3** | `Вчера́ мы е́хали в Москву́, а ле́том мы е́здили в Санкт-Петербу́рг.` | `Вчер+а мы +ехали в Москв+у, а л+етом мы +ездили в Санкт-Петерб+ург.` | `Ayer viajamos a Moscú y en verano fuimos a San Petersburgo.` | 11  |
|  **s6-4** | `Мой брат идёт в шко́лу, а сестра́ идёт на площа́дку.` | `Мой брат идёт в шк+олу, а сестр+а идёт на площ+адку.` | `Mi hermano va al colegio y mi hermana va a la plaza (de juegos).` | 10  |

### Tabla token a token — `s6-1`

| surface | lemma | pos | morphLabelEs | caseTag | glossEs | ipa | aspectPair | falseFriendNote |
|---|---|---|---|---|---|---|---|---|
| У́тром | у́тро | adv | Adverbio temporal (origen Instrumental) | — | por la mañana | [ˈutrəm] | — | — |
| я | я | pron | Pronombre personal 1.ª sg. Nominativo | Nom | yo | [ja] | — | — |
| иду́ | идти́ | verb | Presente 1.ª sg. IMPERFECTIVO, movimiento **unidireccional** (un viaje concreto ahora) | — | voy (a pie) | [ɪˈdu] | идти́ (impf.) / ходи́ть (habitual) | — |
| в | в | prep | Preposición de **destino** (+ Acusativo) | — | a / hacia | [v] | — | — |
| магази́н | магази́н | noun | Acusativo masc. sg. inanimado (destino) | Acus | tienda | [məɡɐˈzʲin] | — | ¡Falso amigo! Магази́н = tienda; "revista" es журна́л. |
| потому́ что | потому́ что | conj | Conjunción causal | — | porque | [pətɐˈmu ʂtə] | — | — |
| мне | я | pron | Dativo de я (experimentante de «ну́жно») | Dat | me (a mí) | [mnʲe] | — | — |
| ну́жно | ну́жно | adv | Predicado impersonal con Dativo | — | hace falta / hay que | [ˈnuʐnə] | — | — |
| купи́ть | купи́ть | verb | Infinitivo **PERFECTIVO** | — | comprar | [kʊˈpʲitʲ] | покупа́ть (impf.) / купи́ть (perf.) | — |
| молоко́ | молоко́ | noun | Acusativo neutro sg. (sustantivo indeclinable) | Acus | leche | [məɫɐˈko] | — | — |

### Tabla token a token — `s6-2`

| surface | lemma | pos | morphLabelEs | caseTag | glossEs | ipa | aspectPair | falseFriendNote |
|---|---|---|---|---|---|---|---|---|
| Ка́ждый | ка́ждый | adj/pron | Pronombre cuantificador en Nominativo | Nom | cada | [ˈkaʂdɨj] | — | — |
| день | день | noun | Nominativo masc. sg. | Nom | día | [dʲenʲ] | — | — |
| я | я | pron | 1.ª sg. Nominativo | Nom | yo | [ja] | — | — |
| хожу́ | ходи́ть | verb | Presente 1.ª sg. IMPERFECTIVO, movimiento **multidireccional / habitual** (ir y volver) | — | voy y vengo | [xɐˈʐu] | ходи́ть (habitual) / идти́ (un viaje) | — |
| в | в | prep | Preposición de destino (+ Acusativo) | — | a | [v] | — | — |
| магази́н | магази́н | noun | Acusativo masc. sg. inanimado | Acus | tienda | [məɡɐˈzʲin] | — | — |
| но | но | conj | Conjunción adversativa | — | pero | [no] | — | — |
| сего́дня | сего́дня | adv | Adverbio temporal | — | hoy | [sʲɪˈɡodnʲə] | — | — |
| я | я | pron | 1.ª sg. Nominativo | Nom | yo | [ja] | — | — |
| иду́ | идти́ | verb | Presente 1.ª sg. IMPERFECTIVO unidireccional | — | voy (a pie) | [ɪˈdu] | идти́ (impf.) / ходи́ть (habitual) | — |
| в | в | prep | Preposición de destino | — | a | [v] | — | — |
| кино́ | кино́ | noun | Acusativo neutro sg. (indeclinable) | Acus | cine | [kʲɪˈno] | — | — |

### Tabla token a token — `s6-3`

| surface | lemma | pos | morphLabelEs | caseTag | glossEs | ipa | aspectPair | falseFriendNote |
|---|---|---|---|---|---|---|---|---|
| Вчера́ | вчера́ | adv | Adverbio temporal | — | ayer | [ftɕɪˈra] | — | — |
| мы | мы | pron | 1.ª pl. Nominativo | Nom | nosotros | [mɨ] | — | — |
| е́хали | е́хать | verb | Pasado pl. IMPERFECTIVO, movimiento unidireccional (un viaje concreto) | — | viajamos / íbamos (en vehículo) | [ˈjɛxəlʲɪ] | е́хать (unidireccional) / е́здить (habitual) | — |
| в | в | prep | Preposición de destino (+ Acusativo) | — | a | [v] | — | — |
| Москву́ | Москва́ | noun | Acusativo fem. sg. (-у) | Acus | Moscú | [mɐskˈvʲu] | — | — |
| а | а | conj | Conjunción contrastiva | — | y / mientras | [a] | — | — |
| ле́том | ле́то | adv | Adverbio temporal (origen Instrumental) | — | en verano | [ˈlʲetəm] | — | — |
| мы | мы | pron | 1.ª pl. Nominativo | Nom | nosotros | [mɨ] | — | — |
| е́здили | е́здить | verb | Pasado pl. IMPERFECTIVO, movimiento **multidireccional / reiterado** (ida y vuelta, varias veces) | — | fuimos (de acá y allá) | [ˈjezdʲilʲɪ] | е́здить (habitual) / е́хать (un viaje) | — |
| в | в | prep | Preposición de destino | — | a | [v] | — | — |
| Санкт-Петербу́рг | Санкт-Петербу́рг | noun | Acusativo masc. sg. inanimado (topónimo indeclinable) | Acus | San Petersburgo | [sankt pʲɪtʲɪˈburk] | — | — |

### Tabla token a token — `s6-4`

| surface | lemma | pos | morphLabelEs | caseTag | glossEs | ipa | aspectPair | falseFriendNote |
|---|---|---|---|---|---|---|---|---|
| Мой | мой | pron | Posesivo masc. sg. Nominativo | Nom | mi | [moj] | — | — |
| брат | брат | noun | Nominativo masc. sg. | Nom | hermano | [brat] | — | — |
| идёт | идти́ | verb | Presente 3.ª sg. IMPERFECTIVO unidireccional (va ahora) | — | va (a pie) | [ɪˈdʲot] | идти́ (impf.) / ходи́ть (habitual) | — |
| в | в | prep | Preposición de destino (+ Acusativo) | — | a | [v] | — | — |
| шко́лу | шко́ла | noun | Acusativo fem. sg. (-у) | Acus | colegio | [ˈʂkolə] | — | — |
| а | а | conj | Conjunción contrastiva | — | y / mientras | [a] | — | — |
| сестра́ | сестра́ | noun | Nominativo fem. sg. | Nom | hermana | [sʲɪˈstra] | — | — |
| идёт | идти́ | verb | Presente 3.ª sg. IMPERFECTIVO unidireccional | — | va (a pie) | [ɪˈdʲot] | идти́ (impf.) / ходи́ть (habitual) | — |
| на | на | prep | Preposición de destino (+ Acusativo) | — | a | [nə] | — | — |
| площа́дку | площа́дка | noun | Acusativo fem. sg. (-у) | Acus | plaza (de juegos) | [plɐˈʂatkʊ] | — | — |

### Preguntas de comprensión

| id | questionEs | optionsEs | correctIndex | explanationEs |
|---|---|---|---|---|
| **q6-1** | `En «У́тром я иду́ в магази́н» y «Ка́ждый день я хожу́ в магази́н», ¿qué cambia?` | `["Nada: son sinónimos exactos.", "иду́ = un viaje concreto ahora (unidireccional); хожу́ = la costumbre de ir y volver (multidireccional).", "иду́ es pasado y хожу́ es futuro."]` | `1` | `Lo que cambia es el aspecto/movimiento del verbo, no el lugar: идти́ se usa cuando el trayecto ocurre ahora o es puntual; ходи́ть, cuando se repite (cada día, siempre).` |
| **q6-2** | `¿En qué caso está «магази́н» en «я иду́ в магази́н» y por qué?` | `["En Preposicional, porque «в» siempre indica un lugar fijo.", "En Acusativo, porque «в» aquí indica dirección (destino), no ubicación.", "En Genitivo, porque «в» introduce un número."]` | `1` | `Con «в» + destino el sustantivo va en Acusativo (в магази́н); con «в» + ubicación estática iría en Preposicional (в магази́не). La preposición es la misma: lo decide el caso.` |
| **q6-3** | `En «Вчера́ мы е́хали в Москву́, а ле́том мы е́здили в Санкт-Петербу́рг», ¿qué sugiere е́здили frente a е́хали?` | `["Que fueron dos viajes distintos en la misma tarde.", "Que е́здили son viajes repetidos o de ida y vuelta, mientras е́хали es un trayecto concreto.", "Que е́здили significa "condujo" y е́хали "caminó"."]` | `1` | `е́хать = un trayecto concreto (normalmente en vehículo); е́здить = ir de acá para allá y volver, a menudo en varios viajes ("verano: estuvimos yendo a San Petersburgo").` |

---

## 2.2 `story-07` — Numerales, compras y falsos amigos

| Campo | Valor |
|---|---|
| `id` | `story-07-numeros` |
| `order` | `7` |
| `phase` | `Fase 1` |
| `caseFocus` | `Numerales (1 / 2–4 Gen. sg. / 5+ Gen. pl.) + léxico de compra + falsos amigos` |
| `titleRu` | `В магази́не` |
| `titleEs` | `En la tienda` |
| `wordCount` | `45` |
| `targetNoteEs` | `El numeral manda sobre el sustantivo: 1 → Nominativo, 2–4 → Genitivo singular, 5+ → Genitivo plural. Se añade el léxico de compra con tres falsos amigos (магази́н, проду́кты, ка́сса).` |
| `f5_text` (título) | `В магаз+ине` |

### Oraciones

| id | textRu | f5_text | translationEs | wordCount |
|---|---|---|---|---|
| **s7-1** | `У меня́ оди́н брат, две сестры́ и три ко́шки.` | `У мен+я од+ин брат, две сестр+ы и три к+ошки.` | `Tengo un hermano, dos hermanas y tres gatas.` | 9 |
|  **s7-2** | `В магази́не я купи́л два хле́ба, четы́ре со́ка и пя́ть я́блок.` | `В магаз+ине я куп+ил два хл+еба, чет+ыре с+ока и п+ять +яблок.` | `En la tienda compré dos panes, cuatro zumos y cinco manzanas.` | 11  |
| **s7-3** | `Я заплати́л сто рубле́й на ка́ссе и взял па́чку ча́я и две бу́лки.` | `Я заплат+ил сто рубл+ей на к+ассе и взял п+ачку ч+ая и две б+улки.` | `Pagué cien rublos en la caja y cogí un paquete de té y dos bollos.` | 13 |
|  **s7-4** | `По реце́пту ма́мы я пригото́вил суп, но в магази́не не было проду́ктов.` | `По рец+епту м+амы я пригот+овил суп, но в магаз+ине не было прод+уктов.` | `Siguiendo la receta de mamá preparé sopa, pero en la tienda no había productos.` | 12  |

### Tabla token a token — `s7-1`

| surface | lemma | pos | morphLabelEs | caseTag | glossEs | ipa | aspectPair | falseFriendNote |
|---|---|---|---|---|---|---|---|---|
| У | у | prep | Preposición de posesión (+ Genitivo) | — | junto a / tengo | [u] | — | — |
| меня́ | я | pron | Genitivo de я | Gen | de mí (yo tengo) | [mʲɪˈnʲa] | — | — |
| оди́н | оди́н | num | Numeral cardinal masc. (1) → exige **Nominativo** del sustantivo | Nom | un | [ɐˈdʲin] | — | — |
| брат | брат | noun | Nominativo masc. sg. (tras «оди́н») | Nom | hermano | [brat] | — | — |
| две | две | num | Numeral cardinal fem. (2) → exige **Genitivo singular** | Nom | dos | [dvʲe] | — | — |
| сестры́ | сестра́ | noun | **Genitivo singular** fem. (2–4) — брат→бра́та, сестра́→сестры́ | Gen | (de) hermana | [ˈsʲestrɨ] | — | — |
| и | и | conj | Conjunción copulativa | — | y | [i] | — | — |
| три | три | num | Numeral cardinal (3) → exige **Genitivo singular** | Nom | tres | [trʲɪ] | — | — |
| ко́шки | ко́шка | noun | **Genitivo singular** fem. (2–4) | Gen | (de) gata | [ˈkoʂkʲɪ] | — | — |

### Tabla token a token — `s7-2`

| surface | lemma | pos | morphLabelEs | caseTag | glossEs | ipa | aspectPair | falseFriendNote |
|---|---|---|---|---|---|---|---|---|
| В | в | prep | Preposición de ubicación estática (+ Preposicional) | — | en | [f] | — | — |
| магази́не | магази́н | noun | Preposicional masc. sg. (-е) | Prep | (en la) tienda | [məɡɐˈzʲinʲɪ] | — | ¡Falso amigo! Магази́н = tienda, nunca revista (журна́л). |
| я | я | pron | 1.ª sg. Nominativo | Nom | yo | [ja] | — | — |
| купи́л | купи́ть | verb | Pasado masc. **PERFECTIVO** (compra realizada) | — | compré | [kʊˈpʲiɫ] | покупа́ть (impf.) / купи́ть (perf.) | — |
| два | два | num | Numeral cardinal (2) — el numeral no se declina aquí; el sustantivo sí | Nom | dos | [dvə] | — | — |
| хле́ба | хлеб | noun | **Genitivo singular** masc. (regla de 2–4) | Gen | (de) pan | [ˈxlʲebə] | — | — |
| четы́ре | четы́ре | num | Numeral cardinal (4) | Nom | cuatro | [ˈtɕɨtʲɨrʲɪ] | — | — |
| со́ка | сок | noun | **Genitivo singular** masc. (2–4); el acento se desplaza al tallo: сок → со́ка | Gen | (de) zumo | [ˈsokə] | — | — |
| и | и | conj | Conjunción copulativa | — | y | [i] | — | — |
| пя́ть | пять | num | Numeral cardinal (5) → exige **Genitivo plural** del sustantivo | Nom | cinco | [pʲjætʲ] | — | — |
| я́блок | я́блоко | noun | **Genitivo plural** neutro (5+) | Gen | (de) manzana | [ˈjæblək] | — | — |

### Tabla token a token — `s7-3`

| surface | lemma | pos | morphLabelEs | caseTag | glossEs | ipa | aspectPair | falseFriendNote |
|---|---|---|---|---|---|---|---|---|
| Я | я | pron | 1.ª sg. Nominativo | Nom | yo | [ja] | — | — |
| заплати́л | заплати́ть | verb | Pasado masc. PERFECTIVO | — | pagué | [zɐplɐˈtʲiɫ] | плати́ть (impf.) / заплати́ть (perf.) | — |
| сто | сто | num | Numeral cardinal (100) — con sustantivo plural obliga a **Genitivo plural** | Nom | cien | [sto] | — | — |
| рубле́й | рубль | noun | **Genitivo plural** masc. (tras 100 y compañía) | Gen | (de) rublo | [ˈrubʲlʲɪj] | — | — |
| на | на | prep | Preposición de lugar (+ Preposicional) | — | en | [nə] | — | — |
| ка́ссе | ка́сса | noun | Preposicional fem. sg. (-е) | Prep | caja (de cobro) | [ˈkasə] | — | ¡Casi falso amigo! Ка́сса = la caja del tienda, no "casa" (дом) ni "gachas" (ка́ша). |
| и | и | conj | Conjunción copulativa | — | y | [i] | — | — |
| взял | взять | verb | Pasado masc. PERFECTIVO (verbo supletivo: брать/взять) | — | cogí | [vʲzʲal] | брать (impf.) / взять (perf.) | — |
| па́чку | па́чка | noun | Acusativo fem. sg. (-у) | Acus | paquete | [ˈpaʂkʊ] | — | — |
| ча́я | чай | noun | **Genitivo singular** masc. (после взять — toma un sustantivo en genitivo) | Gen | (de) té | [ˈtɕajə] | — | — |
| и | и | conj | Conjunción copulativa | — | y | [i] | — | — |
| две | две | num | Numeral cardinal (2) | Nom | dos | [dvʲe] | — | — |
| бу́лки | бу́лка | noun | **Genitivo singular** fem. (2–4) | Gen | (de) bollo | [ˈbulkʲɪ] | — | — |

### Tabla token a token — `s7-4`

| surface | lemma | pos | morphLabelEs | caseTag | glossEs | ipa | aspectPair | falseFriendNote |
|---|---|---|---|---|---|---|---|---|
| По | по | prep | Preposición instrumental causal ("según") (+ Dativo) | — | según | [pə] | — | — |
| реце́пту | реце́пт | noun | Dativo masc. sg. (-у) | Dat | receta | [rʲɪˈt͡sɛptʊ] | — | ¡Falso amigo menor! Реце́пт = receta de cocina; una "receta médica" es «реце́пт врача́» o «пропи́сь», y «реце́нт» (reciente) es otra palabra. |
| ма́мы | ма́ма | noun | Genitivo fem. sg. | Gen | de mamá | [ˈmamə] | — | — |
| я | я | pron | 1.ª sg. Nominativo | Nom | yo | [ja] | — | — |
| пригото́вил | пригото́вить | verb | Pasado masc. PERFECTIVO | — | preparé | [prʲɪɡɐˈtovʲiɫ] | гото́вить (impf.) / пригото́вить (perf.) | — |
| суп | суп | noun | Acusativo masc. sg. inanimado (= Nom.) | Acus | sopa | [sup] | — | — |
| но | но | conj | Conjunción adversativa | — | pero | [no] | — | — |
| в | в | prep | Preposición de ubicación estática (+ Preposicional) | — | en | [f] | — | — |
| магази́не | магази́н | noun | Preposicional masc. sg. | Prep | (en la) tienda | [məɡɐˈzʲinʲɪ] | — | — |
| не | не | part | Negación | — | no | [nʲɪ] | — | — |
| было | быть | verb | Pasado neutro sg. IMPERFECTIVO (forma de «не было» = no había) | — | había | [ˈbɨlə] | быть (impf.) | — |
| проду́ктов | проду́кты | noun | **Genitivo plural** masc. (negación existencial «не было» + Genitivo) | Gen | (de) productos | [prəˈdʊktəf] | — | ¡Falso amigo! Проду́кты = productos de consumo y alimentos (en el supermercado), no "productos químicos" (хими́ческие вещества́). |

### Preguntas de comprensión

| id | questionEs | optionsEs | correctIndex | explanationEs |
|---|---|---|---|---|
| **q7-1** | `¿Por qué en «две сестры́» y «пя́ть я́блок» el sustantivo no conserva la forma del nominativo?` | `["Porque en ruso los sustantivos se declinan siempre con el verbo.", "Porque el numeral manda: 1 → Nominativo, 2–4 → Genitivo singular, 5+ → Genitivo plural.", "Es una arbitrariedad del idioma que hay que memorizar palabra por palabra."]` | `1` | `Es la regla del numeral: оди́н брат (Nom.), две сестры́ (Gen. sg.), пять я́блок (Gen. pl.). El patrón es exactamente el del español "dos libros de" sin artículo.` |
| **q7-2** | `¿Qué significa «ка́сса» en este texto?` | `["La caja donde se paga en la tienda (no "casa" = дом, ni "gachas" = ка́ша).", "La casa donde vivo.", "La comida del perro."]` | `0` | `Ка́сса = la caja (de cobro) del supermercado. El parecido con "casa" (español) es puramente ortográfico: ка́ша = gachas, дом = casa.` |
| **q7-3** | `¿Qué significa «проду́кты» y por qué se marca como falso amigo?` | `["Productos de consumo y alimentos del supermercado; "producto químico" en ruso es хими́ческое вещество́.", "Productos químicos de laboratorio.", "Reservas ouscitas del presupuesto."]` | `0` | `Проду́кты es el sustantivo general de "productos" en el sentido de alimentos (продукты питания). Para "producto químico" se usa «хими́ческое вещество́» o «реаге́нт».` |

---

## 2.3 `story-08` — Futuro, clima, rutina y cópula en pasado/futuro

| Campo | Valor |
|---|---|
| `id` | `story-08-futuro` |
| `order` | `8` |
| `phase` | `Fase 1` |
| `caseFocus` | `Futuro (бу́ду + inf. vs. perfectivo simple) + impersonal meteorológico + cópula бы́ло / бу́дет` |
| `titleRu` | `Ка́ждый день` |
| `titleEs` | `Cada día` |
| `wordCount` | `44` |
| `targetNoteEs` | `El futuro ruso tiene dos formas: бу́ду + infinitivo (proceso/hábito, conserva el aspecto del infinitivo) y el perfectivo conjugado (resultado). Y el impersonal de clima lleva cópula explícita en pasado (бы́ло) y futuro (бу́дет), aunque en presente no la lleva.` |
| `f5_text` (título) | `К+аждый день` |

### Oraciones

| id | textRu | f5_text | translationEs | wordCount |
|---|---|---|---|---|
| **s8-1** | `За́втра бу́дет со́лнце, и я бу́ду гуля́ть в па́рке.` | `З+автра б+удет с+олнце, и я б+уду гул+ять в п+арке.` | `Mañana habrá sol y yo estaré paseando por el parque.` | 9 |
| **s8-2** | `Ве́чером я прочита́ю но́вую кни́гу и ля́гу спать ра́но.` | `В+ечером я прочит+аю н+овую кн+игу и л+ягу спать р+ано.` | `Por la tarde terminaré el libro nuevo y me iré a dormir temprano.` | 9 |
|  **s8-3** | `Вчера́ была́ хоро́шая пого́да, но дождь уже́ шёл.` | `Вчер+а был+а хор+ошая пог+ода, но дождь уж+е шёл.` | `Ayer hacía buen tiempo, pero ya llovía.` | 8  |
|  **s8-4** | `Ка́ждый день я бу́ду пить ко́фе и чита́ть журна́л.` | `К+аждый день я б+уду пить к+офе и чит+ать журн+ал.` | `Cada día estaré bebiendo café y leyendo la revista.` | 9  |
|  **s8-5** | `По́сле уро́ка я бу́ду отдыха́ть, и э́то бу́дет прия́тно.` | `П+осле ур+ока я б+уду отдых+ать, и +это б+удет при+ятно.` | `Después de la clase estaré descansando, y eso será agradable.` | 9  |

### Tabla token a token — `s8-1`

| surface | lemma | pos | morphLabelEs | caseTag | glossEs | ipa | aspectPair | falseFriendNote |
|---|---|---|---|---|---|---|---|---|
| За́втра | за́втра | adv | Adverbio temporal | — | mañana | [ˈzavtrə] | — | — |
| бу́дет | быть | verb | Futuro 3.ª sg. IMPERFECTIVO (forma impersonal del futuro: «habrá») | — | habrá / será | [ˈbudʲɪt] | быть (impf.) | — |
| со́лнце | со́лнце | noun | Nominativo neutro sg. | Nom | sol | [ˈsoncə] | — | — |
| и | и | conj | Conjunción copulativa | — | y | [i] | — | — |
| я | я | pron | 1.ª sg. Nominativo | Nom | yo | [ja] | — | — |
| бу́ду | быть | verb | Futuro 1.ª sg. IMPERFECTIVO, **auxiliar del futuro compuesto** | — | estaré / voy a | [ˈbudu] | быть (impf.) | — |
| гуля́ть | гуля́ть | verb | Infinitivo IMPERFECTIVO (proceso: "pasear", no "dar un paseo") | — | pasear | [ɡʊlʲˈjatʲ] | гуля́ть (impf.) / погуля́ть (perf.) | — |
| в | в | prep | Preposición de ubicación estática (+ Preposicional) | — | en | [f] | — | — |
| па́рке | па́рк | noun | Preposicional masc. sg. (-е) | Prep | (en el) parque | [ˈparkʲɪ] | — | — |

### Tabla token a token — `s8-2`

| surface | lemma | pos | morphLabelEs | caseTag | glossEs | ipa | aspectPair | falseFriendNote |
|---|---|---|---|---|---|---|---|---|
| Ве́чером | ве́чер | adv | Adverbio temporal (origen Instrumental) | — | por la tarde | [ˈvʲetɕɪrəm] | — | — |
| я | я | pron | 1.ª sg. Nominativo | Nom | yo | [ja] | — | — |
| прочита́ю | прочита́ть | verb | Futuro 1.ª sg. **PERFECTIVO simple** (resultado: "terminaré") | — | terminaré de leer | [prətɕɪˈtaju] | чита́ть (impf.) / прочита́ть (perf.) | — |
| но́вую | но́вый | adj | Acusativo fem. sg. (-ую) | Acus | nuevo / nueva | [ˈnovʊjʊ] | — | — |
| кни́гу | кни́га | noun | Acusativo fem. sg. (-у) | Acus | libro | [ˈknʲiɡʊ] | — | — |
| и | и | conj | Conjunción copulativa | — | y | [i] | — | — |
| ля́гу | лечь | verb | Futuro 1.ª sg. PERFECTIVO (verbo supletivo: ложи́ться/лечь) | — | me acostaré | [ˈlʲaɡu] | ложи́ться (impf.) / лечь (perf.) | — |
| спать | спать | verb | Infinitivo IMPERFECTIVO | — | dormir | [spatʲ] | спать (impf.) / поспа́ть (perf.) | — |
| ра́но | ра́но | adv | Adverbio de tiempo | — | temprano | [ˈranə] | — | — |

### Tabla token a token — `s8-3`

| surface | lemma | pos | morphLabelEs | caseTag | glossEs | ipa | aspectPair | falseFriendNote |
|---|---|---|---|---|---|---|---|---|
| Вчера́ | вчера́ | adv | Adverbio temporal | — | ayer | [ftɕɪˈra] | — | — |
| была́ | быть | verb | Pasado fem. sg. IMPERFECTIVO — **cópula explícita en pasado** | — | había / estaba (hacía) | [bɨˈla] | быть (impf.) | — |
| хоро́шая | хоро́ший | adj | Nominativo fem. sg. (-ая) | Nom | buena | [xɐˈroʂəjə] | — | — |
| пого́да | пого́да | noun | Nominativo fem. sg. | Nom | tiempo (meteorológico) | [pɐˈɡodə] | — | — |
| но | но | conj | Conjunción adversativa | — | pero | [no] | — | — |
| дождь | дождь | noun | Nominativo masc. sg. | Nom | lluvia | [doʂtʲ] | — | — |
| уже́ | уже́ | adv | Adverbio temporal (partícula: "ya") | — | ya | [ʊˈʐɛ] | — | — |
| шёл | идти́ | verb | Pasado masc. sg. IMPERFECTIVO (proceso en curso: "llovía") | — | llovía | [ʂɵl] | идти́ (impf.) / пойти́ (perf.) | — |

### Tabla token a token — `s8-4`

| surface | lemma | pos | morphLabelEs | caseTag | glossEs | ipa | aspectPair | falseFriendNote |
|---|---|---|---|---|---|---|---|---|
| Ка́ждый | ка́ждый | adj/pron | Cuantificador en Nominativo | Nom | cada | [ˈkaʂdɨj] | — | — |
| день | день | noun | Nominativo masc. sg. | Nom | día | [dʲenʲ] | — | — |
| я | я | pron | 1.ª sg. Nominativo | Nom | yo | [ja] | — | — |
| бу́ду | быть | verb | Futuro 1.ª sg. IMPERFECTIVO, auxiliar del futuro compuesto | — | estaré | [ˈbudu] | быть (impf.) | — |
| пить | пить | verb | Infinitivo IMPERFECTIVO (hábito: "bebiendo", no "tomándome un café") | — | beber | [pʲitʲ] | пить (impf.) / вы́пить (perf.) | — |
| ко́фе | ко́фе | noun | Acusativo masc. sg. (indeclinable) | Acus | café | [ˈkofʲɪ] | — | — |
| и | и | conj | Conjunción copulativa | — | y | [i] | — | — |
| чита́ть | чита́ть | verb | Infinitivo IMPERFECTIVO (hábito) | — | leer | [tɕɪˈtatʲ] | чита́ть (impf.) / прочита́ть (perf.) | — |
| журна́л | журна́л | noun | Acusativo masc. sg. inanimado | Acus | revista | [ʐʊrˈnaɫ] | — | ¡Falso amigo! Журна́л = revista (periódico = газе́та). |

### Tabla token a token — `s8-5`

| surface | lemma | pos | morphLabelEs | caseTag | glossEs | ipa | aspectPair | falseFriendNote |
|---|---|---|---|---|---|---|---|---|
| По́сле | по́сле | prep | Preposición temporal (+ Genitivo) | — | después de | [ˈposlʲɪ] | — | — |
| уро́ка | уро́к | noun | Genitivo masc. sg. (-а) | Gen | (de) clase | [ʊˈrokə] | — | — |
| я | я | pron | 1.ª sg. Nominativo | Nom | yo | [ja] | — | — |
| бу́ду | быть | verb | Futuro 1.ª sg. IMPERFECTIVO, auxiliar del futuro compuesto | — | estaré | [ˈbudu] | быть (impf.) | — |
| отдыха́ть | отдыха́ть | verb | Infinitivo IMPERFECTIVO | — | descansar | [ɐtˈdɨxatʲ] | отдыха́ть (impf.) / отдохну́ть (perf.) | — |
| и | и | conj | Conjunción copulativa | — | y | [i] | — | — |
| э́то | э́то | pron | Pronombre impersonal en Nominativo | Nom | eso | [ˈɛtə] | — | — |
| бу́дет | быть | verb | Futuro 3.ª sg. IMPERFECTIVO — **cópula explícita en futuro** | — | será | [ˈbudʲɪt] | быть (impf.) | — |
| прия́тно | прия́тно | adv | Predicado impersonal con Dativo (aquí el dativo lo aporta э́то) | — | (es) agradable | [prʲɪˈjatnə] | — | — |

### Preguntas de comprensión

| id | questionEs | optionsEs | correctIndex | explanationEs |
|---|---|---|---|---|
| **q8-1** | `¿Qué diferencia hay entre «Я бу́ду чита́ть кни́гу» y «Я прочита́ю кни́гу»?` | `["La primera expresa el proceso o la rutina (infinitivo imperfectivo con бу́ду); la segunda, el resultado (perfectivo simple).", "No hay diferencia: son sinónimos.", "La primera es pasada y la segunda es futura."]` | `0` | `Es el mismo par aspectual del pasado (чита́л / прочита́л) transplanted al futuro: бу́ду + infinitivo conserva el aspecto del infinitivo, mientras el perfectivo conjugado presenta el evento como completado.` |
| **q8-2** | `¿Por qué «была́ хоро́шая пого́да» lleva cópula explícita pero «я чита́ю» no?` | `["Porque en pasado y futuro el verbo «быть» aparece explícito; en presente la cópula es cero.", "Porque «была́» es en realidad un sustantivo.", "Porque el pasado en ruso siempre tiene que ser imperfectivo."]` | `0` | `Corrección directa de `03` (§1.3.A): el español tiene cópula obligatoria («hacía buen tiempo»), el ruso la omite en presente pero la explicita en pasado (бы́ло/была́) y futuro (бу́дет).` |
| **q8-3** | `En «За́втра бу́дет со́лнце», ¿quién es el sujeto?` | `["Ninguno: es una construcción impersonal; «со́лнце» es el tema y бу́дет, la cópula del futuro.", "El hablante (я) de la oración siguiente.", "El sol (со́лнце)."]` | `0` | `Es el impersonal meteorológico: en presente se diría «Сего́дня со́лнце», sin cópula; en futuro aparece «бу́дет», y en pasado «бы́ло»/«свети́ло».` |

---

## 2.4 Los 6 drills de *Processing Instruction* nuevos (no posicionales)

Todos son `kind: 'referential'`, `nonPositional: true`: la respuesta **no** se puede deducir del orden de las palabras, solo de la morfología. Los `id` siguen el patrón `pi-exp-01..06` para no chocar con `pi-ovs-*`, `pi-prep-1`, `pi-gen-1`, `pi-dom-2`, `pi-asp-1/2`, `pi-dat-1` ya existentes.

| id | category | sentenceRu | f5_text | questionEs | optionsEs | correctIndex | whyEs |
|---|---|---|---|---|---|---|---|
| **pi-exp-01** | `Genitivo / DOM` | `В окно́ я ви́жу сестру́, а на столе́ лежи́т кни́га.` | `В окн+о я в+ижу сестр+у, а на стол+е леж+ит кн+ига.` | `En la frase, ¿cuál de los dos sustantivos es el objeto directo?` | `["сестру́: es el objeto directo (Acusativo animado, marcado como Genitivo: se ve a una persona).", "кни́га: es el objeto directo (Acusativo inanimado, igual al Nominativo).", "Los dos son sujeto, porque van detrás del verbo."]` | `0` | `Ambos están en Acusativo semántico, pero solo la morfología delata cuál: сестру́ (femenino animado → -у de Genitivo) es la persona vista; кни́га (neutro inanimado) conserva el Nominativo y es el objeto de «лежи́т» (`лежит на столе́` = está sobre la mesa, construcción estática).` |
| **pi-exp-02** | `Acusativo OVS` | `Сы́на лю́бит ма́ма, а кни́гу чита́ет брат.` | `С+ына л+юбит м+ама, а кн+игу чит+ает брат.` | `¿Quién ama a quién y quién lee qué?` | `["La madre ama al hijo; el hermano lee el libro.", "El hijo ama a la madre; el hermano es leído.", "El hermano ama a la madre; el libro lee al hermano."]` | `0` | `«Сы́на лю́бит ма́ма»: сы́на es Acusativo masculino animado (marcado como Genitivo) → el objeto, es decir, el hijo; ма́ма en Nominativo → el sujeto, es decir, la madre. En «кни́гу чита́ет брат» el objeto es el libro (Acusativo inanimado = Nominativo) y el sujeto es el hermano. Ninguno de los dos papeles se deduce de la posición.` |
| **pi-exp-03** | `Caso Preposicional` | `Кни́га лежи́т в су́мке, а я иду́ в магази́н.` | `Кн+ига леж+ит в с+умке, а я ид+у в магаз+ин.` | `¿Dónde está el libro y adónde va el hablante?` | `["El libro está en el bolso (Preposicional); el hablante va a la tienda (Acusativo de dirección).", "El libro está en la tienda; el hablante va al bolso.", "Ambos están dentro del bolso."]` | `0` | `La preposición `в` es la misma en los dos casos: con **lugar estático** rige el Preposicional (в су́мке), con **destino** el Acusativo (в магази́н). La diferencia la marca la desinencia (-е frente a -ин), no el orden ni el significado de `в`.` |
| **pi-exp-04** | `Aspecto Pasado` | `Вчера́ ве́чером я чита́л кни́гу, а у́тром я уже́ прочита́л её.` | `Вчер+а в+ечером я чит+ал кн+игу, а +утром я уж+е прочит+ал её.` | `¿Cuál de los dos verbos indica que el libro quedó terminado?` | `["прочита́л (perfectivo): resultado acabado.", "чита́л (imperfectivo): solo el proceso de lectura.", "Los dos, porque los dos son pasados."]` | `0` | `чита́л enfoca la actividad en curso (como «leía» en español) y no garantiza nada; прочита́л añade el resultado («lo terminé»), y el «уже́» + el salto temporal («а у́тром») lo confirman. ` |
|  **pi-exp-05** | `Aspecto Futuro` *(categoría nueva)* | `Я бу́ду чита́ть э́ту кни́гу мно́го дней, и в конце концо́в я её прочита́ю.` | `Я б+уду чит+ать +эту кн+игу мн+ого дней, и в конце конц+ов я её прочит+аю.` | `En el futuro, ¿qué forma expresa que la lectura llegará a completarse?` | `["прочита́ю (perfectivo simple): «la terminaré».", "бу́ду чита́ть (imperfectivo compuesto): «estaré leyendo».", "Las dos expresan resultado."]` | `0` | `En el futuro, `бу́ду` + infinitivo conserva el aspecto del infinitivo (proceso o rutina: «бу́ду чита́ть cada día»); el perfectivo conjugado (прочита́ю) presenta el evento como completado. Es el mismo par aspectual que en pasado (чита́л / прочита́л) con otro auxiliar. `  |
| **pi-exp-06** | `Dativo Experimentante` | `Мне о́чень нра́вится э́та кни́га.` | `Мне +очень нр+авится +эта кн+ига.` | `¿Quién es el que siente la simpatía?` | `["Nadie en concreto: el experimentante va en Dativo (мне), igual que en «me gusta».", "El libro (э́та кни́га) es quien siente la simpatía.", "Un «я» explícito en Nominativo es quien siente la simpatía."]` | `0` | `Las construcciones impersonales de valoración llevan el experimentante en Dativo (мне нра́вится, мне хо́лодно, мне ну́жно, мне ску́чно), igual que «me gusta» o «tengo frío» en español: el sujeto gramatical queda en 3.ª persona o se omite, y **no** se pone «я».` |

> **Nota de esquema:** `pi-exp-05` usa la categoría `Aspecto Futuro`, que **no existe** en el union type `PiDrillItem['category']` de `src/types.ts` (solo `Acusativo OVS | Caso Preposicional | Genitivo / DOM | Aspecto Pasado | Dativo Experimentante`). Para insertarlo tal cual hay que añadir `'Aspecto Futuro'` a ese union. Alternativa sin tocar el tipo: renombrar la categoría a `Aspecto Pasado` (impreciso) o crear `Aspecto Pasado/Futuro`.

---

## 2.5 Las 8 tarjetas SRS nuevas (`seed-exp-01` .. `seed-exp-08`)

> **Convención de `f5_text` en las tarjetas *cloze*:** `sentenceRu` conserva el hueco `[___]`, pero `f5_text` corresponde a la **oración completa con la respuesta puesta** (es el texto que se sintetiza para el audio de la tarjeta). En las plantillas `aspect` el hueco y la respuesta aparecen ambos en `f5_text` solo cuando el audio debe llevar la forma correcta.

| id | template | category | lemma | promptEs | sentenceRu | f5_text | clozeHintEs | answerRu | translationEs | explanationEs |
|---|---|---|---|---|---|---|---|---|---|---|
| **seed-exp-01** | `cloze` | `Movimiento` | `идти́` | `Elige la forma del movimiento de ida para un solo trayecto (hoy):` | `Сего́дня я [___] в кино́, а ка́ждый день я хожу́ в теа́тр.` | `Сег+одня я ид+у в кин+о, а к+аждый день я хож+у в те+атр.` | `идти́ (un solo trayecto) vs ходи́ть (ir y venir por costumbre)` | `иду́` | `Hoy voy al cine y cada día voy al teatro.` | `идти́ = unidireccional, un trayecto concreto ahora; ходи́ть = multidireccional, hábito de ir y volver.` |
| **seed-exp-02** | `cloze` | `Acusativo` | `магази́н` | `Completa el destino con «в» + Acusativo (dirección):` | `У́тром я иду́ в [___], а по́сле я иду́ домо́й.` | `+Утром я ид+у в магаз+ин, а п+осле я ид+у дом+ой.` | `магази́н (la tienda)` | `магази́н` | `Por la mañana voy a la tienda y después voy a casa.` | `Con «в» + dirección el sustantivo va en Acusativo (в магази́н); con «в» + ubicación estática iría en Preposicional (в магази́не).` |
| **seed-exp-03** | `cloze` | `Genitivo` | `сестра́` | `Cuenta con 2–4: el sustantivo va en Genitivo singular:` | `У меня́ две [___] и три ко́шки.` | `У мен+я две сестр+ы и три к+ошки.` | `сестра́ (hermana)` | `сестры́` | `Tengo dos hermanas y tres gatas.` | `Después de 2–4 el sustantivo va en Genitivo singular: сестра́ → сестры́. Es el mismo esquema que «dos libros **de**» en inglés, pero sin artículo.` |
| **seed-exp-04** | `cloze` | `Genitivo` | `я́блоко` | `Cuenta con 5 o más: el sustantivo va en Genitivo plural:` | `Я купи́л пя́ть [___] и два хле́ба.` | `Я куп+ил п+ять +яблок и два хл+еба.` | `я́блоко (manzana)` | `я́блок` | `Compré cinco manzanas y dos panes.` | `Después de 5+ el sustantivo va en Genitivo plural: я́блоко → я́блок. Y «два хле́ба» también es Genitivo **singular** (regla de 2–4).` |
| **seed-exp-05** | `cloze` | `Falso amigo` | `проду́кты` | `Completa sin caer en el falso amigo: en el supermercado se compran…` | `В магази́не я купи́л све́жие [___].` | `В магаз+ине я куп+ил св+ежие прод+укты.` | `проду́кты (alimentos / productos de consumo)` | `проду́кты` | `En la tienda compré productos frescos.` | `Проду́кты = productos de consumo y alimentos; «producto químico» es «хими́ческое вещество́». Y магази́н = tienda (nunca revista: журна́л).` |
| **seed-exp-06** | `aspect` | `Aspecto` | `прочита́ть` | `Elige el futuro que expresa resultado («lo habré terminado»):` | `За́втра я [___] э́ту кни́гу до конца́.` | `З+автра я прочит+аю +эту кн+игу до конц+а.` | `чита́ть (impf.) vs прочита́ть (perf.)` | `прочита́ю` | `Mañana terminaré este libro.` | `El perfectivo conjugado прочита́ю presenta la acción como completada; «бу́ду чита́ть» hablaría del proceso o de la rutina.` |
| **seed-exp-07** | `aspect` | `Aspecto` | `чита́ть` | `Elige el pasado que describe la actividad en curso, sin resultado garantizado:` | `Вчера́ ве́чером я [___] кни́гу два часа́.` | `Вчер+а в+ечером я чит+ал кн+игу два час+а.` | `чита́ть (impf.) vs прочита́ть (perf.)` | `чита́л` | `Ayer por la tarde leí el libro dos horas.` | `чита́л (imperfectivo) enfoca el proceso, como «leía» en español; прочита́л añadiría el resultado («lo terminé»).` |
| **seed-exp-08** | `cloze` | `Cópula` | `быть` | `En el pasado, el impersonal lleva cópula explícita:` | `Вчера́ на у́лице [___] о́чень хо́лодно, а за́втра бу́дет тепло́.` | `Вчер+а на +улице б+ыло +очень х+олодно, а з+автра б+удет тепл+о.` | `быть (ser/estar)` | `бы́ло` | `Ayer en la calle hacía mucho frío y mañana hará calor.` | `En ruso no hay cópula en presente (мне хо́лодно), pero en pasado y futuro aparece: бы́ло, бу́дет. En español dirías «hacía» / «hará».` |

### Cobertura de los 8 seeds frente a las 3 historias

| Seed | Ancla lingüística | Historia / drill de origen |
|---|---|---|
| `seed-exp-01` | идти́ / ходи́ть | `story-06` (s6-1/s6-2) |
| `seed-exp-02` | в + Acusativo de dirección | `story-06` (s6-1) + `pi-exp-03` |
| `seed-exp-03` | 2–4 + Gen. sg. | `story-07` (s7-1) |
| `seed-exp-04` | 5+ + Gen. pl. | `story-07` (s7-2) + `seed-exp-03` |
| `seed-exp-05` | проду́кты / магази́н (falsos amigos) | `story-07` (s7-4) |
| `seed-exp-06` | futuro perfectivo | `story-08` (s8-2) + `pi-exp-05` |
| `seed-exp-07` | pasado imperfectivo | `pi-exp-04` |
| `seed-exp-08` | cópula бы́ло / бу́дет | `story-08` (s8-1/s8-3) |

---

## 2.6 Cambios de esquema que exige este pack (para el siguiente milestone)

Nada de esto se ha aplicado: este documento es solo investigación y contenido.

1. **`f5_text` en el contenido.** Hoy `StorySentence`, `PiDrillItem` y `SrsCardSeed` (`src/types.ts`) **no** tienen campo de texto F5. El pipeline (`scripts/tts/generate_corpus.py`) usa `corpus_manifest.json`, que sí lo tiene. Para que el pack sea generable sin editar nada a mano, hay que añadir `f5_text?: string` a los tres tipos y llenarlo con los valores de §2.1–§2.5.
2. **Categoría `Aspecto Futuro`** para `pi-exp-05` (§2.4).
3. **Numerales en `StoryToken.pos`:** el union type ya incluye `'num'` ✓, pero el `morphLabelEs` de los numerales debe explicitar la regla del numeral (1 → Nom.; 2–4 → Gen. sg.; 5+ → Gen. pl.), como en las tablas de §2.2.
4. **Nuevos campos `falseFriendNote` en tokens**: el tipo ya lo tiene ✓ (opcional).
5. **Cobertura de audio:** cada `id` nuevo necesita su clip en `public/audio/corpus/` y su entrada en `scripts/tts/corpus_manifest.json` con `text_ru` + `f5_text` (los `text_ru` de este documento son la fuente; los `f5_text` son la conversión ya verificada).

---

## 3. `## Declared Limits`

Todo lo que **no** se pudo verificar en vivo, o que se tuvo que inferir:

### 3.1 Sobre las voces

1. **No existe ninguna voz femenina rusa de Tatoeba con licencia abierta.** Se comprobó sobre el export oficial completo (`sentences_with_audio.tar.bz2`, 1 241 049 filas; 10 790 filas de audio en ruso). Solo 5 hablantes tienen licencia reutilizable: `fjay69`, `Inego`, `EugeneGS`, `Alex_M` (CC BY 4.0) y `retr0ra1n` (CC0 1.0). Los cuatro con volumen suficiente son **masculinos** por F0 medida. Los hablantes femeninas que sí aparecen en Tatoeba no tienen licencia abierta. → El requisito de 2 mujeres se resolvió con LibriVox/RuLS, no con Tatoeba.
2. **El género de `fjay69` (V4) es una inferencia**, no un dato de fuente: el perfil de Tatoeba no publica género y el export no lo incluye. La evidencia es la F0 medida (mediana 109.2 Hz, P10 99.8 / P90 136.7 Hz) sobre 8 clips del mismo hablante. Se marca `[secondary]`. **Los tres lectores de LibriVox (V1–V3) sí tienen género documentado** en `CHAPTERS_READERS.TXT` del propio dataset OpenSLR `[primary]`.
3. **La F0 es una medida sobre el audio, no una etiqueta de género.** El umbral se calibró con los 8 lectores de RuLS de género conocido: las 5 mujeres quedaron entre 158 y 311 Hz de mediana y los 3 hombres entre 113 y 150 Hz, sin solapamiento. Aun así, la separación depende del hablante y del material (una mujer con voz grave o un hombre con voz muy aguda se solaparían).
4. **La medida de "calidad" (SNR, pico) se hizo sobre los WAV de RuLS ya decodificados a 16 kHz mono.** El SNR medido no incluye posibles artefactos de codificación de los MP3 originales de LibriVox, porque la comparación se hizo contra los WAV del dataset.
5. **La transcripción de V1–V3 procede del campo `text_no_preprocessing` del manifiesto oficial de RuLS, no de una transcripción ASR del audio.** No se pasó ningún reconocedor de voz: no se puede garantizar que el lector diga *literalmente* cada palabra del texto (posibles elisiones, pronunciaciones peculiares o variantes ortográficas). El texto de origen es la grafía pre-reformista de LibriVox («нее», «мое», «счастие»), donde la `ё` aparece como `е`.
6. **La `ё` en las transcripciones de V1–V3 es una restauración moderna, no una lectura verificada.** Se restauró `ё` solo donde la ortografía actual la exige inequívocamente y la palabra es idéntica (`нее` → `неё`, `мое` → `моё`, `ждёт`); en los casos arcaicos con grafía distinta (`счастие`) **no** se modernizó la palabra. La lectura real de esas vocales no se pudo verificar por ASR.
7. **Los títulos de sección de LibriVox no coinciden con el contenido real de los archivos MP3.** La API de LibriVox (`/api/feed/audiobooks/?id=2145&format=json&extended=1`) lista `poemi_12_pushkin_64kb.mp3` como «ГАВРИИЛИАДА», pero el texto que se oye en ese archivo (verificado por el manifiesto de RuLS) es de «Медный всадник». Se documenta el contenido **verificado por el manifiesto**, no el título de la API.
8. **Los cortes dentro del MP3 (`clip_start_s`) se obtuvieron por correlación cruzada normalizada** (0.9998 / 1.0000 / 1.0000) contra los WAV de RuLS, con la mejor alineación dentro de ±3 s alrededor del máximo. La reproducibilidad es numéricamente exacta, pero depende de que el MP3 de archive.org no cambie de bits.
9. **No se comprobó si `https://www.openslr.org/` y `https://openslr.elda.org/` sirven el mismo `ruls_data.tar.gz`.** Se verificó HTTP 200 en ambos; el `info.txt` con la licencia se leyó en `openslr.elda.org` y en `www.openslr.org` (ambos devuelven el mismo `info.txt`).
10. **El resto de los lectores de RuLS listados en `CHAPTERS_READERS.TXT` no se descargó ni midió** (el tar son 8.5 GB y solo se extrajeron los speakers necesarios). Su licencia y su género provienen del metadato, pero **no** se midió su SNR.
11. **No se verificó que el generador F5 del repo acepte clips de 6–8.5 s** sin recorte previo. La referencia actual `ref_secondary.wav` dura 2.87 s y `ref_primary.wav` 6.38 s, así que 7.66 s está dentro del rango ya probado, pero conviene un `generate_samples.py` de prueba antes de conmutar la voz por defecto.
12. **La fuente alternativa de Tatoeba (`Inego`, `EugeneGS`, `Alex_M`) tiene además ruido de origen y, en el caso de `Alex_M`, una F0 demasiado ambigua para clasificar el género.** No se recomiendan como candidatas principales.

### 3.2 Sobre el contenido A1

13. **Los campos IPA son transcripciones fonéticas elaboradas a mano**, siguiendo la convención del repo (sibilantes {}, `ʲ` para palatización, `ɨ` para `ы`), **no** una salida de `pymorphy3`/`ruaccent`. Antes de usar el contenido en producción conviene pasarlos por el validador de acento/fonética del build (§4.2 de `03`).
14. **Las frases de `story-07` y `story-08` no se han pasado por `pymorphy3` + `ruaccent`** (no se ejecutó el ETL en esta tarea). El riesgo real no es el acento —los acentos se marquaron a mano siguiendo las reglas de `03`— sino el **genero gramatical** y la **concordancia**; `03` (§1.1) exige validación del corpus curado con 0 % de errores antes de publicar. Recomendación: correr `scripts/build_db.py` (o el validador equivalente) sobre estas 13 oraciones antes de integrarlas.
15. **Contenido sensible: ninguno.** No hay vocabulario adulto ni temas delicados en las 13 oraciones nuevas.
16. **La regla "2–4 → Genitivo singular" se presenta en su versión estándar**, pero hay una variante coloquial (`пять я́блок` con la preposición «у» → Gen. pl., coherente) y casos de_log con numerales ordinales (пя́тый → Gen. sg.), que **no** se cubren aquí por ser A2.
17. **El par `е́хать / е́здить` en pasado** admite matices que no se explicitaron: `е́хать` también puede ser habitual («antes íbamos en coche»), y el par se suele enseñar en el presente. En `story-06` se usa con la lectura estándar (е́хать = trayecto concreto; е́здить = reiterado).
18. **El contraste `бы́ло / бу́дет` con `со́лнце`** es un impersonal meteorológico; el impersonal con dativo (`мне хо́лодно`) ya estaba cubierto en `story-05` y **no** se repite como objetivo, solo se usa en `seed-exp-08` como ancla de contraste.
19. **No se diseñaron PI drills para el orden OVS en pasado con elipsis del sujeto** (`— Купи́л? — Купи́л`), que es la siguiente frontera de la Fase 1 según `03`. Queda para el siguiente milestone.
20. **No se midió la difficulty real de las 13 oraciones** con ningún modelo deARD (ni ARPA/FSRS). El `wordCount` es un recuento simple de tokens, igual que en las historias existentes.

---

## 4. Checklist de entrega

- [x] 4 candidatas de voz con fuente, descarga directa verificada (HTTP 200), licencia exacta y transcripción verbatim con `U+0301` + `f5_text`.
- [x] 2 mujeres + 2 hombres, con género documentado (V1–V3) o inferido con evidencia acústica (V4).
- [x] Alternativas medidas y descartes justificados (§1.4).
- [x] Corrección de las licencias wrongly etiquetadas de las 2 voces existentes (§1.5).
- [x] 3 historias nuevas con `id`, `textRu`, `f5_text`, `translationEs`, `wordCount`, 2–3 preguntas con `optionsEs`/`correctIndex`/`explanationEs` y tabla token a token completa.
- [x] 6 drills PI no posicionales con `sentenceRu`, `f5_text`, `questionEs`, `optionsEs`, `correctIndex`, `nonPositional`, `whyEs`.
- [x] 8 tarjetas SRS `seed-exp-01..08` con `f5_text`.
- [x] `## Declared Limits` con 20 puntos verificables.
