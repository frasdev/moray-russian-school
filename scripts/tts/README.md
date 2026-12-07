# Pipeline local de audio `F5-TTS-Russian` y evaluación de pronunciación

Este directorio genera el audio ruso de **moray** con [`Misha24-10/F5-TTS_RUSSIAN`](https://huggingface.co/Misha24-10/F5-TTS_RUSSIAN) (marcas explícitas `+` antes de la vocal tónica, p. ej. `молок+о`) y evalúa la pronunciación del aprendiz en local con [`onnx-community/whisper-small`](https://huggingface.co/onnx-community/whisper-small) (`onnx-asr` INT8 sin PyTorch, ~238.6 MiB) o el respaldo [`openai/whisper-small`](https://huggingface.co/openai/whisper-small) (~922 MiB, tarjeta Apache-2.0 / Whisper MIT) + alineación acústica `MFCC-DTW`.

> Si solo quieres estudiar con la aplicación web, **no necesitas Python ni GPU**: los **276 clips MP3** ya vienen cacheados en `public/audio/`.

## 0. Entornos Python (`scripts/tts/.venv-eval` y opcional `.venv-tts`)

- **Python 3.12** (probado con `3.12.13`) y **FFmpeg** (`ffmpeg` disponible en `PATH`).
- **Evaluación diaria ligera sin PyTorch (`scripts/tts/.venv-eval`, recomendado, ~410 MiB):** usa `onnx-asr` en CPU (`~238.6 MiB` en disco para `whisper-small` INT8) y se apaga automáticamente tras 10 minutos de inactividad.

```powershell
uv venv scripts/tts/.venv-eval --python 3.12
uv pip install --python scripts/tts/.venv-eval/Scripts/python.exe -r scripts/tts/requirements-eval.txt
```

- **Generación de audio F5-TTS opcional (`scripts/tts/.venv-tts` o `.venv` legado):** requiere GPU NVIDIA CUDA y PyTorch ([pytorch.org/get-started/locally](https://pytorch.org/get-started/locally/), probado con `torch 2.14.1+cu126` y `torchaudio 2.11.0+cu126`):

```powershell
py -3.12 -m venv scripts/tts/.venv-tts
scripts\tts\.venv-tts\Scripts\python.exe -m pip install torch torchaudio --index-url https://download.pytorch.org/whl/cu126
scripts\tts\.venv-tts\Scripts\python.exe -m pip install -r scripts/tts/requirements-tts.txt
```

*(En Linux/macOS usa `bin/python` dentro de `.venv-eval` o `.venv`; `server/pronunciationProxy.ts` detecta `.venv-eval` primero y usa `.venv` como respaldo.)*

Los pesos de [`Misha24-10/F5-TTS_RUSSIAN`](https://huggingface.co/Misha24-10/F5-TTS_RUSSIAN) (~1.26 GiB) se descargan automáticamente en `scripts/tts/models/`, y los modelos Whisper (`onnx-community/whisper-small` ~238.6 MiB INT8 o `openai/whisper-small` ~922 MiB) en `scripts/tts/models/hf_cache/` (ambos excluidos en `.gitignore`).

## 1. Probar las 3 muestras iniciales
```powershell
scripts\tts\.venv\Scripts\python.exe scripts\tts\generate_samples.py
```
Genera 3 archivos en `public/audio/samples/`:
- `sample-01-akanye.mp3`
- `sample-02-homograph.mp3`
- `sample-03-ovs.mp3`

## 2. Generar todo el corpus (cuando apruebes la voz)
```powershell
scripts\tts\.venv\Scripts\python.exe scripts\tts\generate_corpus.py
```
- Lee `scripts/tts/corpus_manifest.json` (convierte tildes agudas `U+0301` al formato `+vocal` de `F5-TTS-Russian`).
- Omite clips ya generados para poder reanudar en segundos.
- Guarda `.mp3` cacheados en `public/audio/corpus/` para que la web app reproduzca a 0 ms de latencia sin depender de la GPU durante el estudio.

## 3. Evaluar pronunciación (`eval_pronunciation.py`)

La web app arranca el evaluador automáticamente en segundo plano (`--server`) al usar `/api/pronunciation`, pero también puede invocarse por CLI:

```powershell
scripts\tts\.venv-eval\Scripts\python.exe scripts\tts\eval_pronunciation.py `
  --audio ruta\a\grabacion.webm `
  --target-text "Здра́вствуйте!" `
  --target-audio public\audio\corpus\conv-u1-d1.mp3
```
