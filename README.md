# moray — Escuela personalizada de ruso (local-first)

Aplicación web local-first de enseñanza científica de ruso para hispanohablantes desde **cero absoluto**, con interfaz, glosas y alertas de falsos amigos íntegramente en **español**.

Incluye **Fase 0** (aprendizaje y discriminación de cirílico), **discriminación fonética HVPT**, **drills de Procesamiento del Input (PI)**, **lecturas graduadas**, **4 unidades de ruso conversacional a 2 voces + combinador libre de 20 frases**, **evaluación local de pronunciación**, **repaso espaciado FSRS-7** sobre IndexedDB (Dexie) con respaldo JSON en español, **Tutor IA opcional** y tema editorial claro/oscuro.

---

## Qué incluye el repositorio vs. qué queda en local

| Alcance | Contenido | Tamaño aprox. |
| --- | --- | --- |
| **Incluido tras `git clone`** | Código fuente (`src/`, `server/`, `tests/`), **276 clips MP3 pre-generados** en `public/audio/` (`273` en `public/audio/corpus/` + `3` muestras en `public/audio/samples/`, `~6.90 MiB` — funciona 100 % offline sin Python ni GPU), **4 voces de referencia** en `scripts/tts/voices/` (`~1.13 MiB`) y documentación en `docs/` | `~9.10 MiB` |
| **Excluido por `.gitignore` (nunca se sube)** | `node_modules/`, `dist/`, `.env`, `.env.local`, `.env.*.local`, `scripts/tts/.venv/`, `scripts/tts/models/`, `__pycache__/`, `*.pyc`, `.vite/`, `tsconfig.tsbuildinfo` | `~7.3 GiB` locales |

> **Fuente de verdad lingüística:** [`docs/research/03-gemini-analysis-and-blueprint.md`](docs/research/03-gemini-analysis-and-blueprint.md) es el documento normativo del currículo. Los borradores históricos `01` y `02` contienen errores ya corregidos en `03` y no deben usarse como referencia normativa.

---

## Inicio rápido (app web + 276 audios offline, sin Python ni GPU)

**Requisitos:** Node.js 22+ y npm.

```bash
npm install
npm run dev
```

Abre `http://localhost:5173/`. Todo el estudio base y los 276 MP3 de audio funcionan sin conexión ni Python.

Comandos de verificación:

```bash
npm test
npm run build
```

---

## Módulos locales opcionales y enlaces de descarga de modelos

| Módulo opcional | Modelo / Software oficial | Destino local | Notas |
| --- | --- | --- | --- |
| **Evaluación de pronunciación (`Whisper + MFCC-DTW`)** | [`openai/whisper-small`](https://huggingface.co/openai/whisper-small) (`~926 MiB`, licencia MIT) | `scripts/tts/models/hf_cache/` | Descarga automática al evaluar la primera grabación vía `/api/pronunciation` (GPU NVIDIA CUDA en `float16` o CPU en `float32`). |
| **Síntesis TTS rusa con acento explícito (regenerar/ampliar MP3)** | [`Misha24-10/F5-TTS_RUSSIAN`](https://huggingface.co/Misha24-10/F5-TTS_RUSSIAN) (`~1.26 GiB`) | `scripts/tts/models/` | Descarga automática de [`F5TTS_v1_Base_v2/model_last_inference.safetensors`](https://huggingface.co/Misha24-10/F5-TTS_RUSSIAN/blob/main/F5TTS_v1_Base_v2/model_last_inference.safetensors) y [`F5TTS_v1_Base/vocab.txt`](https://huggingface.co/Misha24-10/F5-TTS_RUSSIAN/blob/main/F5TTS_v1_Base/vocab.txt). Requiere GPU NVIDIA CUDA. |
| **Entorno Python 3.12 + PyTorch + FFmpeg** | [PyTorch Get Started](https://pytorch.org/get-started/locally/) y [FFmpeg](https://ffmpeg.org/download.html) | `scripts/tts/.venv/` | Probado con Python 3.12.13, `torch 2.14.1+cu126`, `torchaudio 2.11.0+cu126` y `ffmpeg` en `PATH`. |
| **Tutor IA interactivo (MiniMax API)** | [MiniMax Platform](https://platform.minimax.io/) | `.env.local` (gitignoreado) | Copia `.env.example` a `.env.local` y define `MINIMAX_API_KEY` (`MINIMAX_BASE_URL=https://api.minimax.io/anthropic`, `MINIMAX_MODEL=MiniMax-M3.1-Flash`). `server/tutorProxy.ts` actúa como proxy local y nunca expone la clave al navegador. |

### Instalación del entorno Python opcional (`scripts/tts/.venv`)

`server/pronunciationProxy.ts` detecta automáticamente el intérprete exactamente en `scripts/tts/.venv/Scripts/python.exe` (Windows) o `scripts/tts/.venv/bin/python` (Linux/macOS):

```powershell
# 1. Crear el venv exactamente en scripts/tts/.venv (Python 3.12)
py -3.12 -m venv scripts/tts/.venv

# 2. Instalar torch y torchaudio según tu GPU o CPU desde https://pytorch.org/get-started/locally/
scripts\tts\.venv\Scripts\python.exe -m pip install torch torchaudio --index-url https://download.pytorch.org/whl/cu126

# 3. Instalar dependencias del evaluador/generador (con pip o uv pip install)
scripts\tts\.venv\Scripts\python.exe -m pip install -r scripts/tts/requirements.txt
```

Consulta [`scripts/tts/README.md`](scripts/tts/README.md) para ejecutar los scripts de generación o evaluación CLI.

---

## Voces de referencia y licencias

El detalle de fuentes y atribuciones vive en [`scripts/tts/voices/SOURCES.md`](scripts/tts/voices/SOURCES.md) y [`scripts/tts/voices/voices_meta.json`](scripts/tts/voices/voices_meta.json):

- `female_studio` (`albus865`) y `male_studio` (`Create`): **Public Domain** (LibriVox / OpenSLR SLR-96 RuLS).
- `secondary` (`retr0ra1n`, Tatoeba): **CC0 1.0**.
- `primary` (`namikiri`, Tatoeba): **CC BY-NC 4.0** (requiere atribución y uso **no comercial**).

---

## Colaboración y seguridad

Este repositorio opera bajo política estricta **solo Issues**: no se aceptan Pull Requests ni envíos externos de código.

- Guías de participación y envío de fallos o sugerencias: [`CONTRIBUTING.md`](CONTRIBUTING.md)
- Reporte privado de vulnerabilidades y postura de seguridad: [`SECURITY.md`](SECURITY.md)
