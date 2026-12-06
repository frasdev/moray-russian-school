# Pipeline local de audio `F5-TTS-Russian` y evaluación de pronunciación

Este directorio genera el audio ruso de **moray** con [`Misha24-10/F5-TTS_RUSSIAN`](https://huggingface.co/Misha24-10/F5-TTS_RUSSIAN) (marcas explícitas `+` antes de la vocal tónica, p. ej. `молок+о`) y evalúa la pronunciación del aprendiz en local con [`openai/whisper-small`](https://huggingface.co/openai/whisper-small) + alineación acústica `MFCC-DTW`.

> Si solo quieres estudiar con la aplicación web, **no necesitas Python ni GPU**: los **202 clips MP3** ya vienen cacheados en `public/audio/`.

## 0. Prerrequisitos e instalación (`scripts/tts/.venv`)

- **Python 3.12** (probado con `3.12.13`) y **FFmpeg** (`ffmpeg` disponible en `PATH`).
- **PyTorch + torchaudio** ([pytorch.org/get-started/locally](https://pytorch.org/get-started/locally/)): CUDA para generación F5-TTS y Whisper en GPU (probado con `torch 2.14.1+cu126` y `torchaudio 2.11.0+cu126`), o CPU solo para evaluar pronunciación con Whisper.

```powershell
py -3.12 -m venv scripts/tts/.venv
scripts\tts\.venv\Scripts\python.exe -m pip install torch torchaudio --index-url https://download.pytorch.org/whl/cu126
scripts\tts\.venv\Scripts\python.exe -m pip install -r scripts/tts/requirements.txt
```

*(En Linux/macOS usa `scripts/tts/.venv/bin/python`, la misma ruta que detecta `server/pronunciationProxy.ts`.)*

Los pesos de [`Misha24-10/F5-TTS_RUSSIAN`](https://huggingface.co/Misha24-10/F5-TTS_RUSSIAN) (~1.26 GiB) se descargan automáticamente en `scripts/tts/models/`, y [`openai/whisper-small`](https://huggingface.co/openai/whisper-small) (~926 MiB) en `scripts/tts/models/hf_cache/` (ambos excluidos en `.gitignore`).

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
scripts\tts\.venv\Scripts\python.exe scripts\tts\eval_pronunciation.py `
  --audio ruta\a\grabacion.webm `
  --target-text "Здра́вствуйте!" `
  --target-audio public\audio\corpus\conv-u1-d1.mp3
```
