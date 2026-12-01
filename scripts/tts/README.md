# Pipeline local de audio `F5-TTS-Russian` (RTX 4060 Ti)

Este directorio genera el audio ruso de **moray** en tu GPU local usando `Misha24-10/F5-TTS_RUSSIAN` y marcas explícitas de acento (`+` antes de la vocal tónica, p. ej. `молок+о`).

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
