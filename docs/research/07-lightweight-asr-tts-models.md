# 07 — Lightweight Russian ASR & TTS Models (Track 1)

**Scope:** can `moray` replace or slim `openai/whisper-small` (pronunciation eval) and `Misha24-10/F5-TTS_RUSSIAN` (audio authoring) with something of **equal or better quality** at **lower disk, lower RAM/VRAM and faster cold start** on Windows 11 x64?

**Evidence rules used here:** every external size / license / WER / wheel claim was verified live today (2026-12-07) and is tagged `[primary]` (official repo, HF model card/API, package index, project docs), `[secondary]` (third-party benchmark or self-reported metric), or `[unverified]`. Sizes marked **[measured]** were read from this workspace or measured on this host. No URL, size or metric in this document is invented; anything that could not be fetched is listed in `## Declared Limits`.

---

## 0. Baseline — verified against the repo and this host

### 0.1 What the code actually does

| File | Verified behaviour |
|---|---|
| `scripts/tts/eval_pronunciation.py` | Imports `librosa`, `numpy`, `soundfile`, `torch` at module top. `WhisperEvaluator.__init__` loads `openai/whisper-small` through `transformers.AutoModelForSpeechSeq2Seq` + `AutoProcessor` into `scripts/tts/models/hf_cache`, on `cuda` when available (`float16`) else CPU (`float32`). Transcription is a single `model.generate(..., language="russian", task="transcribe")` call on 16 kHz float32 samples. |
| same | `decode_to_wav16k()` shells out to **system `ffmpeg`** → 16 kHz mono `pcm_s16le` → `soundfile.read`. So `ffmpeg` on `PATH` is a hard dependency of the eval path. |
| same | Acoustic step: `librosa.effects.trim(top_db=28)` → `librosa.feature.mfcc(n_mfcc=13)` → drop C0 → `librosa.feature.delta` → `librosa.sequence.dtw(metric="cosine")` → `acousticScorePct = (1 - mean_cos_dist/0.65)*100`. |
| same | Final score: `0.75 * asr_score + 0.25 * acousticScorePct`, clamped to 35 when `asr_score < 20`. Text comparison uses `normalize_ru()`, which **strips U+0301 stress marks, lowercases and folds `ё`→`е`** — so the ASR output does **not** need punctuation, casing or stress marks. |
| `server/pronunciationProxy.ts` | Spawns `scripts/tts/.venv/Scripts/python.exe eval_pronunciation.py --server`, one JSON line per request. `COLD_TIMEOUT_MS = 90_000`, `WARM_TIMEOUT_MS = 25_000`. `isModelCached()` checks for a directory name containing **`whisper-small`** inside `models/hf_cache` — this is a hard-coded model identity and must change if the ASR model is swapped. |
| `scripts/tts/generate_samples.py`, `generate_corpus.py` | `F5TTS(model="F5TTS_v1_Base", ckpt_file=…/F5TTS_v1_Base_v2/model_last_inference.safetensors, device="cuda")`. Stress is expressed as F5's `+vocal` syntax (`молок+о`), produced by `to_f5_stress()` from U+0301. `torchaudio.load` is monkey-patched to `soundfile` because torchaudio 2.11 needs FFmpeg DLLs via torchcodec on Windows. Reference voices come from `scripts/tts/voices/voices_meta.json` (licenses: CC BY-NC 4.0, CC0 1.0, Public Domain). |
| `scripts/tts/requirements.txt` | `f5-tts>=1.2.0`, `transformers>=5.0.0`, `librosa>=1.0.0`, `soundfile`, `huggingface-hub`, `numpy`, `accelerate`. One venv serves **both** authoring and daily evaluation. |

### 0.2 Measured footprint and cold start (this host: Windows 11 x64, Python 3.12.13, RTX 4060 Ti 16 GiB)

| Item | Value | Source |
|---|---|---|
| `scripts/tts/.venv` | **5,433,848,944 B = 5.06 GiB** | **[measured]** `du -sb` |
| `scripts/tts/models` | **2,319,818,939 B = 2.16 GiB** | **[measured]** `du -sb` |
| ├ `F5TTS_v1_Base_v2/model_last_inference.safetensors` | 1,348,435,761 B = **1286.0 MiB** | **[measured]** |
| └ `hf_cache` `openai/whisper-small` blob | 966,995,080 B = **922.2 MiB** | **[measured]** |
| Committed audio corpus | **276 MP3, 6.88 MiB** in `public/audio/` | **[measured]** |
| Largest site-packages dirs | `torch` 4051 MiB, `bitsandbytes` 118, `llvmlite` 116, `scipy` 99 + `scipy.libs` 20, `pyarrow` 87, `gradio` 78, `transformers` 64, `wandb` 57, `third_party` (BigVGAN) 57, `pandas` 49, `onnxruntime` 49, `sklearn` 29, `matplotlib` 28, `numpy` 26 + `numpy.libs` 21, `numba` 20, `torchcodec` 26, `tokenizers` 8, `torchaudio` 9 | **[measured]** `du -sm` |
| Cold start of the eval process | **7.05 s** total = imports 4.87 s (`transformers` 3.37 s, `torch` 1.41 s) + model load 2.17 s | **[measured]** |
| Process RSS after model load | **1327 MiB** | **[measured]** |
| `torch.cuda.max_memory_allocated` after one transcription | **547.6 MiB** | **[measured]** |
| First `librosa.feature.mfcc` call (numba JIT) | **1.06 s**, second call 0.002 s | **[measured]** |
| `librosa` import time | 0.003 s (`lazy_loader` defers numba; the real cost lands on the first feature call) | **[measured]** |

Cold start of 7.05 s is well inside the 90 s cold budget, so **cold start is not currently a user-visible problem**; disk and VRAM are.

---

## 1. Executive Verdict (TL;DR)

**ASR — YES. A genuinely better and much smaller option exists.**
`GigaAM v3 CTC` (SberDevices, MIT) exported to ONNX and run through the pure-Python `onnx-asr` package removes **all of PyTorch** from the daily evaluation path and is dramatically more accurate on Russian than `whisper-small`:

* `GigaAM v3 CTC` via `onnx-asr`: **WER 4.74 %** on a Russian LibriSpeech test subset `[primary]`; official GigaAM average over 9 Russian test sets: v3 CTC **9.72 %**, v4 CTC **6.33 %**, vs `Whisper large-v3` **16.01 %** `[primary]`.
* `openai/whisper-small` on Russian: **WER 33.58 %** on `golos-test-crowd` (normalised) and **24.92 %** raw / **17.49 %** normalised on Common Voice 15 RU `[secondary, self-reported]`; `whisper.cpp small` **21.9 %** on Russian LibriSpeech `[secondary]`.
* Weights: **214.3 MiB** (`v3_ctc.int8.onnx`) or 844.3 MiB fp32 `[primary]`, replacing **922.2 MiB** of `whisper-small`.
* Runtime deps: `onnx-asr` (pure Python, 3.8 MiB wheel) + `onnxruntime` (already installed) + `numpy` + `huggingface-hub` — **no PyTorch, no `transformers`, no FFmpeg requirement inside the package** `[primary]`.

**TTS — NO. No lighter model matches `Misha24-10/F5-TTS_RUSSIAN` on the two properties `moray` depends on** (explicit lexical stress control **and** zero-shot cloning of the project's own reference voices). Every lighter candidate is **DISQUALIFIED** for quality parity — see §3.2. **Recommendation: do not swap the TTS model. Split it out of the daily runtime instead** (all 276 MP3s are already committed, so authoring is a rare, optional operation).

### Projected savings

| Scenario | Daily (eval) venv | Daily models | Authoring venv | Authoring models | Total on disk |
|---|---|---|---|---|---|
| **Today** | 5.06 GiB | 922.2 MiB (whisper-small) | *(same venv)* | 1286.0 MiB | **7.22 GiB** |
| **Option 1** — GigaAM v3 CTC int8 + `onnx-asr`, authoring split out, `librosa` kept | **≈ 0.35–0.45 GiB** | **214.3 MiB** | ≈ 4.7 GiB (optional) | 1286.0 MiB | 6.6 GiB if authoring kept; **≈ 0.57–0.66 GiB** for a study-only install |
| **Option 1b** — same, `librosa` stack also dropped | **≈ 0.06–0.12 GiB** | 214.3 MiB | ≈ 4.7 GiB (optional) | 1286.0 MiB | **≈ 0.27–0.33 GiB** for a study-only install |
| **Option 2** — same weights, torch-free (`faster-whisper` small fp16, CPU) | ≈ 0.65 GiB | 463.7 MiB | ≈ 4.7 GiB (optional) | 1286.0 MiB | ≈ 1.1 GiB study-only |
| **Option 3** — no model swap, only split the venv | ≈ 4.5 GiB (torch stays) | 922.2 MiB | ≈ 4.7 GiB | 1286.0 MiB | ≈ 5.4 GiB daily |

**Net:** the daily evaluation footprint drops from **7.22 GiB → ≈ 0.6 GiB (~91 % less)** with Option 1, and from **7.22 GiB → ≈ 0.3 GiB (~95 % less)** if the `librosa`/`numba` stack is also replaced. The daily-venv figures are arithmetic on **measured** package directory sizes (see §4.2 for the overlap caveat), not measured installs. Cold start should fall from the measured **7.05 s** to roughly the import cost of `numpy` + `onnxruntime` plus a 214 MiB load — expected well under 2 s, but **not measured here** (`[unverified]`, no candidate was installed).

---

## 2. ASR Comparison

### 2.1 Candidates

| Model / engine | Disk (model) | Disk (deps) | RAM / VRAM | PyTorch needed? | Win11 + Py3.12 wheels | Russian quality vs `whisper-small` | License | Verdict |
|---|---|---|---|---|---|---|---|---|
| **`openai/whisper-small` via `transformers` (baseline)** | **922.2 MiB** `[primary]` | `torch` 4051 MiB + `transformers` 64 + `tokenizers` 8 + librosa stack ≈ 294 MiB **[measured]** | RSS **1327 MiB**, CUDA alloc **547.6 MiB** **[measured]** | **Yes** | yes (installed today) | baseline: 33.58 % WER golos-crowd, 24.92 % CV15-RU `[secondary]` | Apache-2.0 `[primary]` | Keep only if nothing else is accepted |
| **`faster-whisper` 1.2.1 + CTranslate2 4.9.2, `Systran/faster-whisper-small`** | **463.7 MiB** (fp16 CT2) `[primary]` | `ctranslate2` cp312 win_amd64 **22.0 MiB** + `tokenizers` + `huggingface-hub` + `onnxruntime` + `av` + `tqdm`; `faster-whisper` itself is a pure-Python wheel `[primary]` | upstream "Small model on CPU": fp32 **2257 MB**, int8 **1477 MB** (13 min audio, beam 5) `[primary]` | **No** — `requires_dist` has no torch; torch only under the `conversion` extra `[primary]` | **Yes**: `ctranslate2-4.9.2-cp312-cp312-win_amd64.whl` exists `[primary]` | **Equal** (identical weights). int8 delta on Russian not published `[unverified]` | MIT `[primary]` | **Viable, zero-risk torch removal, no accuracy gain.** GPU on Windows additionally needs cuBLAS + cuDNN 9 DLLs `[primary]` |
| **`whisper.cpp` / `pywhispercpp` 1.5.1, `ggml-small-q8_0`** | **252.2 MiB** (q8_0); 465.0 MiB (fp16); 181.3 MiB (q5_1) `[primary]` | `pywhispercpp-1.5.1-cp312-cp312-win_amd64.whl` **1.3 MiB** + numpy/requests/tqdm/platformdirs `[primary]` | upstream table: small ≈ **852 MB** mem `[primary]` | **No** | **Yes** — prebuilt CPU wheels on PyPI `[primary]` | **Equal within noise**: q8_0 vs fp16 RU WER **+0.10 pp** (Common Voice 13 RU, n=50) `[secondary]` | MIT `[primary]` | **Viable for disk/RAM.** CUDA needs a source build with `GGML_CUDA=1` `[primary]` → CPU-only in practice on Windows |
| **`onnx-asr` 0.12.0 + `istupakov/gigaam-v3-onnx` (GigaAM v3 CTC)** | **214.3 MiB** int8 / 844.3 MiB fp32 `[primary]` | `onnx-asr` **3.8 MiB** pure-Python wheel + `onnxruntime` 15.9 MiB wheel + numpy + `huggingface-hub` `[primary]` | not published `[unverified]` | **No** — README: "no need for PyTorch, Transformers, or FFmpeg" `[primary]` | **Yes** — pure-Python wheel; `onnxruntime-1.32.0-cp312-cp312-win_amd64.whl` exists `[primary]` | **Much better**: WER **4.74 %** on RuLS test subset via `onnx-asr` `[primary]`; official 9-set RU average **9.72 %** vs Whisper large-v3 16.01 % `[primary]` | **MIT** (GigaAM repo LICENSE + README; ONNX repos tagged `mit`) `[primary]` | **RECOMMENDED.** Best Russian accuracy at the smallest disk, zero torch |
| **`onnx-asr` + `istupakov/gigaam-v4-onnx` (GigaAM v4 CTC)** | **235.7 MiB** int8 / 896.8 MiB fp32 `[primary]` | same as above | not published `[unverified]` | **No** | **Yes** | **Best**: WER **4.60 %** RuLS subset `[primary]`; official RU average **6.33 %**, Golos Crowd **5.05 %** `[primary]` | MIT `[primary]` | Strongest accuracy; slightly newer/less battle-tested than v3. Also has RNN-T/E2E heads |
| **`onnx-asr` + `onnx-community/whisper-small` (whisper-small, torch-free)** | fp32 **923 MiB** (encoder 336.5 + merged decoder 586.8); int8 **237.5 MiB** (88.0 + 149.5) `[primary]` | same as above | not published `[unverified]` | **No** | **Yes** | **Equal weights**; int8 delta for this export not published `[unverified]` | model card license field empty `[unverified]`; upstream `openai/whisper-small` is Apache-2.0 `[primary]` | **Best "keep the same model" option** if the user refuses a model change |
| **`sherpa-onnx` 2.0.3 + `csukuangfj/sherpa-onnx-whisper-small`** | encoder 390.56 / int8 107.23 MiB + decoder 533.23 / int8 250.08 MiB `[primary]` | `sherpa-onnx` 2.4 MiB + `sherpa-onnx-core` **16.4 MiB** win_amd64 `[primary]` | not published `[unverified]` | **No** | **Yes** | same weights as whisper-small | Apache-2.0 (package) `[primary]` | Viable but strictly dominated by `onnx-asr` (heavier core wheel, no GigaAM-via-`onnx-asr` convenience) |
| **`vosk` 0.3.45 + `vosk-model-small-ru-0.22`** | **45 MiB** `[primary]` | `vosk-0.3.45-py3-none-win_amd64.whl` **13.3 MiB** + cffi/requests/tqdm/srt/websockets `[primary]` | not published `[unverified]` | **No** | **Yes** (py3-none wheel) | **Worse than GigaAM, ~comparable to whisper-small**: WER 22.71 % (openstt audiobooks), 31.97 % (youtube), 29.89 % (sova devices), 11.79 % (golos crowd) `[primary]`; **14.53 %** on the RuLS subset via `onnx-asr` `[primary]` | Apache-2.0 `[primary]` | **Not recommended.** Smallest on disk, but dominated by GigaAM int8 (214 MiB, 4.74 % WER) |
| **`vosk-model-ru-0.42` (big)** | **1.8 GiB** `[primary]` | same | not published `[unverified]` | **No** | **Yes** | WER 4.5 % (own audiobooks), 4.4 % (golos crowd), 11.1 % (openstt audiobooks), 36.0 % (calls) `[primary]` | Apache-2.0 `[primary]` | **Rejected** — 1.8 GiB is larger than GigaAM fp32 and worse on several sets |

### 2.2 Speed / cold-start evidence

* `onnx-asr` benchmarks (Ryzen 7 9800X3D CPU, RTX 5070 Ti GPU) `[primary]`: **GigaAM v3 CTC** RTFx **58.8** (fp32) / **52.2** (int8) on CPU, **240.9** on CUDA. For scale, `Whisper base` is 23.7 / 51.6 on CPU and `Whisper large-v3-turbo` 2.9 / 3.9. Note `GigaAM v2 CTC` int8 is *slower* than fp32 on CPU (16.7 vs 53.0) — do not assume int8 is always faster.
* `onnx-asr` "Comparison with Original Implementations" (RuLS test subset) `[primary]`: GigaAM v3 CTC via `onnx-asr` reaches the same WER as the original `gigaam` package (4.74 % vs 4.72 %) while being faster on both CPU (RTFx 54.9 vs 43.2) and GPU (915.9 vs 487.1). This is the strongest available evidence that the ONNX path is a faithful, faster port.
* Measured baseline today: 7.05 s cold start, of which **4.87 s is `import transformers` + `import torch`** and 2.17 s is weight loading **[measured]**. Removing both imports is the single largest cold-start win available; candidate cold starts were **not measured** (`[unverified]`).
* `faster-whisper` upstream benchmark (13 min audio, beam 5) `[primary]`: on GPU `faster-whisper` fp16 1m03s vs `transformers` (SDPA) 1m52s; on CPU `small` model `faster-whisper` int8 1m42s / 1477 MB vs `openai/whisper` fp32 6m58s / 2335 MB.

### 2.3 Why GigaAM is a *behavioural* change, not just a faster one — read before choosing

1. **Whisper's decoder is a language model; GigaAM CTC is not.** A seq2seq decoder tends to "repair" non-native speech toward plausible Russian words. A character-level CTC head transcribes more literally. For pronunciation assessment this is arguably *better* (more sensitive to learner errors) but it **will move `asrScorePct`**, and with it `scorePct` (0.75/0.25 weighting), the `asr_score < 20 → cap 35` rule, the 80/55 verdict bands and the `0.6` "close" similarity threshold. **An A/B on real learner recordings is mandatory before shipping.** No public benchmark covers non-native Russian learner speech for any of these models (`[unverified]`).
2. **Output format is compatible.** GigaAM CTC emits lowercase text without punctuation; `normalize_ru()` already strips punctuation, casing, `ё` and U+0301, and `score_asr()` compares normalised token sequences. The `e2e` variants add punctuation/normalisation and are **not** needed here.
3. **Short utterances.** `eval_pronunciation.py` rejects clips with `< 0.15 s` voiced audio; behaviour of GigaAM on very short clips (0.15–0.5 s) is untested (`[unverified]`). `onnx-asr` warns that "most models comfortably handle 20–30-second audio segments", so upper bounds are fine for a ≤500-char phrase.
4. **License is clean.** MIT for the GigaAM code and weights `[primary]`, MIT on both `istupakov` ONNX repos `[primary]`. This is *better* than the current TTS model's CC BY-NC-4.0.
5. **Windows GPU is optional.** `onnxruntime` CPU is enough (RTFx 52–59 on a desktop CPU). If CUDA is wanted, `onnxruntime-gpu` is a separate install — unlike `faster-whisper`, no external cuBLAS/cuDNN DLL hunting is documented as required `[primary]`.

### 2.4 `librosa` / `llvmlite` / `scipy` / `sklearn` replacement audit

`librosa 1.0.1` hard-requires `numba>=0.61`, `numpy`, `scipy>=1.15`, `scikit-learn>=1.6`, `joblib`, `decorator`, `soundfile`, `pooch`, `soxr`, `lazy_loader`, `msgpack` `[primary]`. Local cost of that stack, excluding `numpy`/`soundfile` which are needed anyway: `llvmlite` 116 + `numba` 20 + `scipy` 99 + `scipy.libs` 20 + `sklearn` 29 + `joblib` 2 + `soxr` 1 + `pooch` 1 + `lazy_loader` 1 + `decorator` 1 + `msgpack` 1 + `librosa` 3 ≈ **294 MiB** **[measured]**, plus a **1.06 s one-off numba JIT penalty** on the first `mfcc` call per process **[measured]**.

Can it be replaced? Technically yes, in two steps:

* **Step 1 (low risk, ≈ 174 MiB):** keep `scipy` (STFT + `scipy.fft.dct`), drop `numba`/`llvmlite`/`sklearn`/`joblib`/`soxr`/`pooch`/`lazy_loader`/`decorator`/`msgpack`/`librosa` by implementing `trim`, mel filterbank, MFCC, delta and DTW directly. `python_speech_features 0.6` is a 5.6 KB pure-Python sdist (numpy + scipy only) `[primary]` and can supply `mfcc`/`delta`, **but it does not reproduce librosa's defaults** (librosa uses `n_fft=2048`, `hop_length=512`, `n_mels=128`, Slaney-normalised mel, `htk=False`; `python_speech_features` defaults to `nfft=512`, `nfilt=26`, HTK-style). Using it as-is changes the numbers.
* **Step 2 (higher risk, ≈ 294 MiB):** also drop `scipy` and do STFT/DCT in `numpy` only.

**Recommendation: do not do this in the same change as the ASR swap.** Any reimplementation shifts `mean_cos_dist` and therefore `acousticScorePct` and the hard-coded `/0.65` divisor, so it needs its own A/B and recalibration. Keep `librosa` for the first pass; revisit it as a separate, isolated task.

---

## 3. TTS Comparison

### 3.1 The two requirements that decide everything

1. **Explicit lexical stress control.** `moray` distinguishes homographs by hand (`з+амок` vs `зам+ок` in `sample-02-homograph`), and `to_f5_stress()` converts U+0301 marks to F5's `+vocal` syntax. A model without a reliable, *text-level* stress override fails the curriculum, not just the audio quality.
2. **Voice identity.** `generate_corpus.py` clones the project's own reference WAVs (`ref_primary.wav`, `ref_secondary.wav`, `ref_v2_albus865.wav`, `ref_v3_create.wav`). Any model without zero-shot cloning changes the voice of all 276 clips — that is a product decision, not a performance one.

### 3.2 Candidates

| Model / engine | Disk size | Explicit stress control | Naturalness vs `F5-TTS_RUSSIAN` | License | Verdict |
|---|---|---|---|---|---|
| **`Misha24-10/F5-TTS_RUSSIAN` (baseline)** | **1286.0 MiB** checkpoint `[primary]` (local 1,348,435,761 B **[measured]**) | **Yes** — `+` before the stressed vowel, documented on the model card; `F5TTS_v1_Base_v2` was trained with full stress markup `[primary]` | baseline; 5 000+ h of RU/EN training data, zero-shot cloning `[primary]` | **CC BY-NC-4.0** `[primary]` — non-commercial | **Keep, but authoring-only.** No lighter model matches it |
| **`snakers4` Silero `v5_ru` / `v5_6_ru`** | `v5_ru.pt` 145,382,211 B (**138.6 MiB**); `v5_6_ru.pt` 147,664,410 B (**140.8 MiB**); `v4_ru.pt` 40,107,184 B (**38.3 MiB**) `[primary]` | **Yes** — the official notebook uses explicit marks with the Russian v5 model: `example_text = 'В недрах тундры выдры в г+етрах т+ырят в вёдра ядра к+едров.'` with `put_accent=True, put_yo=True`; the README states Russian-only models support automated stress **and** homographs `[primary]` | **Unproven.** No public A/B against F5-TTS Russian (`[unverified]`). Different class: fixed speakers (`aidar`, `baya`, `kseniya`, `xenia`, `eugene`), **no voice cloning** — the whole corpus voice would change | **CC BY-NC-SA 4.0** (repo LICENSE) `[primary]`; HF repo returned HTTP 401 so its model card could not be read `[unverified]` | **Only viable lightweight alternative for stress**, but it does **not** preserve the cloned voice → not a quality-parity replacement. Also still needs PyTorch |
| **Silero `v4_ru`** | 38.3 MiB `[primary]` | auto-stress only (README: `v4_ru` auto-stress = yes) `[primary]`; explicit `+` not demonstrated for v4 `[unverified]` | same caveats as v5, older model | CC BY-NC-SA 4.0 `[primary]` | **DISQUALIFIED for parity** (no demonstrated explicit override, no cloning) |
| **`piper-tts` 1.9.0 + `ru_RU-irina` / `-dmitri` / `-ruslan` / `-denis`** | **60.3 MiB** each (`.onnx`) `[primary]` | **No text-level control.** Phonemisation is espeak-ng (`"espeak": {"voice": "ru"}`); the CLI supports `[[ raw phonemes ]]` injection `[primary]` and the Russian voices' `phoneme_id_map` does contain IPA primary stress U+02C8 `[primary]`, so stress *can* be forced — but only by hand-authoring IPA per word, with vowel reduction (а́канье) also on you | Single-speaker VITS at **22.05 kHz** vs F5-TTS 24 kHz zero-shot cloning. No A/B published `[unverified]` | Engine **GPL-3.0-or-later** `[primary]`. Per-voice dataset licenses: `irina` **"Unknown"** (RHVoice), `dmitri` **CC0**, `denis` **CC0**, `ruslan` **CC BY-NC-SA 4.0** `[primary]` | **DISQUALIFIED for quality parity** — no reliable text-level stress control, prosody gap, and one voice has an unknown dataset license |
| **`hexgrad/Kokoro-82M`** | 312.1 MiB `.pth` `[primary]` | n/a | **No Russian.** `VOICES.md` lists American English, British English, Japanese, Mandarin, Spanish, French, Hindi, Italian, Brazilian Portuguese only `[primary]` | Apache-2.0 `[primary]` | **DISQUALIFIED — language not supported** |
| **`RHVoice`** | small statistical models (README: "small footprints") `[primary]` | no `+` syntax documented `[unverified]` | README states plainly that the voices "**lack the naturalness** of the synthesizers which generate speech by combining segments of the recordings themselves" `[primary]` — HMM/statistical parametric synthesis | GPL (repo) `[unverified]` — license file not fetched | **DISQUALIFIED — documented naturalness deficit** |
| **`facebook/mms-tts-rus`** | 138.5 MiB `model.safetensors` `[primary]` | **No** stress mechanism on the card `[primary]` | VITS, single speaker; no A/B `[unverified]` | **CC BY-NC-4.0** `[primary]` | **DISQUALIFIED — no explicit stress control** |
| **`coqui/XTTS-v2`** | `model.pth` **1781.4 MiB** + `dvae.pth` 200.8 MiB `[primary]` | not the `+` syntax `[unverified]` | the F5-TTS Russian card positions itself against XTTS and FishSpeech in its own demo `[primary]` | `other` (non-commercial Coqui licence) `[primary]` | **Rejected — larger than the current model, non-commercial** |

### 3.3 Consequence

**There is no equal-quality, lighter Russian TTS.** The only candidate that keeps explicit stress control (Silero v5) also removes voice cloning and still requires PyTorch, so it is not a like-for-like swap. Every other option is disqualified above.

**Therefore: keep `Misha24-10/F5-TTS_RUSSIAN`, and make it an optional authoring dependency.** This is safe because all **276 MP3s (6.88 MiB)** are already committed to `public/audio/` **[measured]** — a learner never needs the TTS model at runtime.

One packaging note, verified on this host: `import f5_tts.api` **succeeds** with `gradio`, `gradio_client` and `bitsandbytes` blocked, and **fails** with `wandb`, `datasets` or `matplotlib` blocked **[measured]**. So an authoring venv installed with `--no-deps` plus an explicit dependency list can drop `bitsandbytes` (118 MiB) and the whole `gradio` tree (≈ 118 MiB) — roughly **236 MiB** — without touching the model. It cannot drop `wandb`, `datasets` or `matplotlib`, because `f5_tts/model/__init__.py` imports `trainer` (→ `wandb`, `accelerate`) and `dataset` (→ `datasets`), and `infer/utils_infer.py` imports `matplotlib` at module level.

---

## 4. Architecture Split Analysis — authoring vs daily runtime

Today one venv (`scripts/tts/.venv`, **5.06 GiB**) serves two jobs with almost disjoint needs.

### 4.1 What the daily evaluation path actually needs

`eval_pronunciation.py` uses: `numpy`, `soundfile`, `librosa` (+ numba/llvmlite/scipy/sklearn), `torch` **only** for `torch.cuda.is_available()` and `from_pretrained`, `transformers`, and system `ffmpeg`. With GigaAM + `onnx-asr` the `torch` and `transformers` imports disappear entirely.

### 4.2 What drops out of the daily venv if authoring is split out

| Package group | MiB **[measured]** | Needed by daily eval after the swap? |
|---|---|---|
| `torch` (+ `torchgen`, CUDA libs) | 4051 | **No** |
| `bitsandbytes` | 118 | **No** |
| `gradio` + `gradio_client` + fastapi/uvicorn/starlette/pydantic/pydantic_core/typer/rich/pygments/httpx/orjson/opentelemetry/… | ≈ 118 | **No** |
| `wandb` | 57 | **No** |
| `datasets` + `pyarrow` + `pandas` + `dill` + `multiprocess` | ≈ 145 | **No** |
| `matplotlib` (+ `fontTools`, `PIL`, `kiwisolver`, `contourpy`) | ≈ 58 | **No** |
| `transformers` + `tokenizers` | 72 | **No** |
| `torchaudio` + `torchcodec` | 35 | **No** |
| `third_party` (BigVGAN, vendored by f5-tts) | 57 | **No** |
| f5-tts inference-only deps (`x_transformers`, `vocos`, `ema_pytorch`, `torchdiffeq`, `einops`, `einx`, `pypinyin` 4, `rjieba` 5, `unidecode`, `cached_path`, `hydra` 2, `omegaconf`, `pydub`, `accelerate` 3, `safetensors`, `ruaccent`, `pymorphy3` + `pymorphy3_dicts_ru` 16, `sympy` 42, `networkx` 9, `boto3` 2 + `botocore` 27) | ≈ 130 | **No** |
| **Kept:** `numpy` (+`numpy.libs`) 47, `onnxruntime` 49, `huggingface_hub` 6, `hf_xet` 10, `soundfile` ~1, `librosa` stack 294 | **≈ 407** | **Yes** (≈ 113 if the librosa stack is later replaced) |

**Daily venv: 5.06 GiB → ≈ 0.35–0.45 GiB** (≈ 0.06–0.12 GiB without the librosa stack). **Daily models: 922.2 MiB → 214.3 MiB.** The range, not a single number, because the removal list is arithmetic on measured directory sizes and a few small packages (`pydantic`, `rich`, `httpx`, `sympy`) are shared between groups; no candidate venv was actually built.

### 4.3 What the authoring venv keeps

`torch` (CUDA build — `generate_samples.py`/`generate_corpus.py` hard-code `device="cuda"`), `torchaudio`, `f5-tts` + its inference deps, `wandb`, `datasets`, `matplotlib`, `transformers`, `soundfile`, `numpy`. ≈ **4.7 GiB**, plus `models/F5TTS_v1_Base_v2` (1286.0 MiB). This venv is only created when someone regenerates audio.

### 4.4 Follow-up code changes this implies (NOT made by this track)

* `server/pronunciationProxy.ts` → `isModelCached()` matches the literal string `whisper-small` in `models/hf_cache`; it must be updated to whatever the new model directory is, or the health endpoint will report "not cached" forever.
* `scripts/tts/requirements.txt` must be split into an eval requirements file and an authoring requirements file (or an extras group).
* `scripts/tts/README.md` states 202 clips / 926 MiB / one venv; all three numbers are now stale (276 clips, 922.2 MiB blob, two venvs).
* `eval_pronunciation.py` scoring constants (`0.65`, `0.6`, `0.75/0.25`, 80/55 bands, `<20 → 35`) need recalibration after the ASR swap.

---

## 5. Actionable Decision Options (Phase 4 input)

### Option 1 — GigaAM v3 CTC (int8) via `onnx-asr` + split venvs  ← recommended
* **Disk:** daily 7.22 GiB → **≈ 0.6 GiB** (≈ 0.3 GiB if the librosa stack is also replaced later); authoring becomes an optional ≈ 4.7 GiB + 1.26 GiB.
* **Quality:** Russian WER improves from ~22–34 % (whisper-small, comparable RU sets) to **4.74 %** on the RuLS subset / **9.72 %** official 9-set average.
* **Speed/RAM:** drops `import torch` + `import transformers` (4.87 s of the measured 7.05 s cold start) and ~4051 MiB of `torch`; CPU RTFx 52–59, CUDA 240.9 upstream.
* **Effort:** medium — new eval backend, health-check string, requirements split, score recalibration.
* **Regression risk:** **medium-high.** CTC is literal where Whisper's decoder repairs; `asrScorePct` distribution will shift and the verdict bands may need retuning. Requires an A/B on real learner recordings before release. int8 WER is not published (`[unverified]`).

### Option 2 — keep the same weights, drop PyTorch (`faster-whisper` small fp16 on CPU, or `onnx-community/whisper-small` via `onnx-asr`)
* **Disk:** daily → **≈ 1.1 GiB** (`faster-whisper`: 463.7 MiB model) or **≈ 0.85 GiB** (whisper-small ONNX int8: 237.5 MiB model).
* **Quality:** **identical weights → no accuracy change**, no recalibration expected beyond decoding details.
* **Speed/RAM:** still removes `torch`/`transformers` from the daily path; `faster-whisper` upstream shows 4× over `openai/whisper` on CPU.
* **Effort:** low.
* **Regression risk:** **low** — but you keep `whisper-small`'s weak Russian accuracy (~22–34 % WER), which is the actual product weakness.
* **Caveat:** `faster-whisper` on Windows GPU needs cuBLAS + cuDNN 9 DLLs from a third-party archive; CPU works out of the box.

### Option 3 — no model swap at all; only split the authoring venv
* **Disk:** daily 7.22 GiB → **≈ 5.4 GiB** (torch stays because `transformers` Whisper needs it).
* **Quality / speed:** unchanged.
* **Effort:** very low. **Regression risk:** near zero.
* **Verdict:** only worth it if the user rejects Options 1 and 2; it saves ≈ 1.8 GiB of the 7.22 GiB and leaves the biggest cost (`torch`, 4051 MiB) in the daily path.

### TTS decision (all options)
**Do not swap the TTS model.** Keep `Misha24-10/F5-TTS_RUSSIAN` as an optional authoring-only dependency. If the user later wants a lighter authoring stack and accepts losing the cloned reference voice, Silero `v5_ru` (138.6 MiB, explicit `+` stress, CC BY-NC-SA 4.0) is the only candidate worth an A/B — and it should be evaluated by ear on the three existing samples (`sample-01-akanye`, `sample-02-homograph`, `sample-03-ovs`) before any decision.

---

## 6. Verified References

### ASR — models and weights (sizes read from the Hugging Face API `?blobs=true` today)
* `openai/whisper-small` — `model.safetensors` 922.2 MiB, Apache-2.0 — https://huggingface.co/openai/whisper-small `[primary]`
* `Systran/faster-whisper-small` — 463.7 MiB, MIT — https://huggingface.co/Systran/faster-whisper-small `[primary]`
* `Systran/faster-whisper-medium` — 1459.7 MiB — https://huggingface.co/Systran/faster-whisper-medium `[primary]`
* `deepdml/faster-whisper-large-v3-turbo-ct2` — 1546.5 MiB — https://huggingface.co/deepdml/faster-whisper-large-v3-turbo-ct2 `[primary]`
* `ggerganov/whisper.cpp` — `ggml-small.bin` 465.0 MiB, `ggml-small-q8_0.bin` 252.2 MiB, `ggml-small-q5_1.bin` 181.3 MiB, `ggml-medium-q5_0.bin` 514.2 MiB, `ggml-large-v3-turbo-q5_0.bin` 547.4 MiB — https://huggingface.co/ggerganov/whisper.cpp `[primary]`
* `onnx-community/whisper-small` — encoder 336.5 MiB / int8 88.0 MiB; `decoder_model_merged` 586.8 MiB / int8 149.5 MiB — https://huggingface.co/onnx-community/whisper-small `[primary]`
* `istupakov/gigaam-v2-onnx` — `v2_ctc.onnx` 889.4 MiB / `v2_ctc.int8.onnx` 225.5 MiB, MIT — https://huggingface.co/istupakov/gigaam-v2-onnx `[primary]`
* `istupakov/gigaam-v3-onnx` — `v3_ctc.onnx` 844.3 MiB / `v3_ctc.int8.onnx` 214.3 MiB, MIT — https://huggingface.co/istupakov/gigaam-v3-onnx `[primary]`
* `istupakov/gigaam-v4-onnx` — `v4_ctc.onnx` 896.8 MiB / `v4_ctc.int8.onnx` 235.7 MiB, MIT — https://huggingface.co/istupakov/gigaam-v4-onnx `[primary]`
* `ai-sage/GigaAM-v3` (428.1 MiB) and `ai-sage/GigaAM-v4` (463.7 MiB), MIT — https://huggingface.co/ai-sage/GigaAM-v3 , https://huggingface.co/ai-sage/GigaAM-v4 `[primary]`
* `Smirnov75/GigaAM-v3-sherpa-onnx` — `gigaam_v3_ctc_int8.onnx` 304.4 MiB, MIT — https://huggingface.co/Smirnov75/GigaAM-v3-sherpa-onnx `[primary]`
* `csukuangfj/sherpa-onnx-whisper-small` — encoder 390.56 / int8 107.23 MiB, decoder 533.23 / int8 250.08 MiB — https://huggingface.co/csukuangfj/sherpa-onnx-whisper-small `[primary]`
* Vosk model list with sizes and WER — https://alphacephei.com/vosk/models `[primary]`

### ASR — engines, benchmarks, licences
* GigaAM README (MIT licence, ONNX export, version history) — https://github.com/salute-developers/GigaAM `[primary]`
* GigaAM evaluation tables (Russian WER, 9 test sets, incl. Whisper large-v3) — https://github.com/salute-developers/GigaAM/blob/main/evaluation.md `[primary]`
* GigaAM LICENSE (MIT) — https://github.com/salute-developers/GigaAM/blob/main/LICENSE `[primary]`
* GigaAM paper (Interspeech 2025, "outperforms Whisper-large-v3 by 50 %") — https://arxiv.org/abs/2506.01192 `[primary]`
* `onnx-asr` README (no PyTorch/Transformers/FFmpeg; Python 3.11–3.14; Windows) — https://github.com/istupakov/onnx-asr `[primary]`
* `onnx-asr` supported model names, quantisation, numpy-array input — https://istupakov.github.io/onnx-asr/usage/ `[primary]`
* `onnx-asr` benchmarks (RTFx CPU/CUDA/TensorRT, incl. int8) — https://istupakov.github.io/onnx-asr/benchmarks/ `[primary]`
* `onnx-asr` comparison vs original implementations (RuLS WER/CER, RTFx) — https://istupakov.github.io/onnx-asr/comparison/ `[primary]`
* `faster-whisper` README (benchmarks, "FFmpeg not needed", Windows cuBLAS/cuDNN note) — https://github.com/SYSTRAN/faster-whisper `[primary]`
* CTranslate2 quantisation docs — https://github.com/OpenNMT/CTranslate2/blob/master/docs/quantization.md `[primary]`
* `whisper.cpp` README (memory table, quantisation, Windows MSVC/MinGW) — https://github.com/ggml-org/whisper.cpp `[primary]`
* `pywhispercpp` README (prebuilt CPU wheels; CUDA needs `GGML_CUDA=1` build) — https://github.com/absadiki/pywhispercpp `[primary]`
* `whisper-small` Russian WER (golos-test-crowd 0.3358; CV15 0.2492 raw / 0.1749 normalised) — https://huggingface.co/waveletdeboshir/whisper-small-ru-pruned `[secondary — self-reported on a third-party model card]`
* TypeWhisper STT benchmark, Russian LibriSpeech suite (whisper.cpp small 21.9 %, medium 13.9 %, large-v3 8.1 %, GigaAM v3 CTC 4.2 %) — https://typewhisper.github.io/typewhisper-benchmark/?suite=clean-speech-ruls-ru&view=suite `[secondary]`
* Whisper quantisation benchmark (small-q8_0 vs fp16: RU WER +0.10 pp, n=50, Common Voice 13 RU) — https://gist.github.com/in0vik/8cd17a3bc51d88f740b8a7c190ea154f `[secondary]`

### Package index (wheel availability, dependencies, licences)
* `faster-whisper` 1.2.1 — no torch in `requires_dist` — https://pypi.org/project/faster-whisper/ `[primary]`
* `ctranslate2` 4.9.2 — `cp312-win_amd64` 22.0 MiB — https://pypi.org/project/ctranslate2/ `[primary]`
* `pywhispercpp` 1.5.1 — `cp312-win_amd64` 1.3 MiB — https://pypi.org/project/pywhispercpp/ `[primary]`
* `onnx-asr` 0.12.0 — pure-Python wheel 3.8 MiB; extras `cpu`/`gpu`/`hub` — https://pypi.org/project/onnx-asr/ `[primary]`
* `onnxruntime` 1.32.0 — `cp312-win_amd64` 15.9 MiB — https://pypi.org/project/onnxruntime/ `[primary]`
* `sherpa-onnx` 2.0.3 (2.4 MiB) + `sherpa-onnx-core` 2.0.3 (16.4 MiB, win_amd64) — https://pypi.org/project/sherpa-onnx/ , https://pypi.org/project/sherpa-onnx-core/ `[primary]`
* `vosk` 0.3.45 — `py3-none-win_amd64` 13.3 MiB — https://pypi.org/project/vosk/ `[primary]`
* `librosa` 1.0.1 — requires `numba>=0.61`, `scipy>=1.15`, `scikit-learn>=1.6`, `joblib`, `soxr`, `pooch`, `lazy_loader`, `msgpack`, `decorator`, `soundfile` — https://pypi.org/project/librosa/ `[primary]`
* `python_speech_features` 0.6 — single 5.6 KB sdist, no wheel — https://pypi.org/project/python_speech-features/ `[primary]`

### TTS
* `Misha24-10/F5-TTS_RUSSIAN` card — CC BY-NC-4.0, `+` stress syntax, 1286.0 MiB checkpoint, training data, comparison demo — https://huggingface.co/Misha24-10/F5-TTS_RUSSIAN `[primary]`
* Silero models README (auto-stress + homographs for Russian-only models; `к+ошка` convention; standalone use needs PyTorch 1.12+) — https://github.com/snakers4/silero-models `[primary]`
* Silero LICENSE — CC BY-NC-SA 4.0 — https://github.com/snakers4/silero-models/blob/master/LICENSE `[primary]`
* Silero Russian v5 notebook — explicit `+` stress with `put_accent=True, put_yo=True` — https://github.com/snakers4/silero-models/blob/master/examples_tts.ipynb `[primary]`
* Silero weights (HTTP `Content-Length`): `v5_ru.pt` 145,382,211 B; `v5_5_ru.pt` 145,420,684 B; `v5_6_ru.pt` 147,664,410 B; `v4_ru.pt` 40,107,184 B; `v5_ru.onnx` / `v4_ru.onnx` → **404** — https://models.silero.ai/models/tts/ru/ `[primary]`
* `silero` 0.5.5 (requires `torch>=1.12`, `omegaconf`, `numpy`) — https://pypi.org/project/silero/ `[primary]`
* `silero-stress` 1.5 (36.9 MiB, requires torch) — https://pypi.org/project/silero-stress/ `[primary]`
* Piper voices, Russian: `ru_RU-irina-medium.onnx` / `-dmitri` / `-ruslan` / `-denis` 60.3 MiB each; MODEL_CARDs with dataset licences — https://huggingface.co/rhasspy/piper-voices/tree/main/ru/ru_RU `[primary]`
* Piper Russian voice configs (`"espeak": {"voice": "ru"}`, 22 050 Hz, `phoneme_id_map` contains U+02C8) — https://huggingface.co/rhasspy/piper-voices/raw/main/ru/ru_RU/dmitri/medium/ru_RU-dmitri-medium.onnx.json `[primary]`
* `piper-tts` 1.9.0 — GPL-3.0-or-later, `cp39-abi3-win_amd64` 33.2 MiB, deps `onnxruntime` + `pathvalidate` — https://pypi.org/project/piper-tts/ `[primary]`
* Piper raw-phoneme injection `[[ … ]]` — https://github.com/OHF-Voice/piper1-gpl/blob/main/docs/CLI.md `[primary]`
* Piper Python API (no phoneme *input*, only `phonemes` in the output chunk) — https://github.com/OHF-Voice/piper1-gpl/blob/main/docs/API_PYTHON.md `[primary]`
* Piper voice-licensing policy — https://github.com/OHF-Voice/piper1-gpl/blob/main/docs/LICENSING.md `[primary]`
* Kokoro-82M — `kokoro-v1_0.pth` 312.1 MiB, Apache-2.0; `VOICES.md` language list (no Russian) — https://huggingface.co/hexgrad/Kokoro-82M , https://huggingface.co/hexgrad/Kokoro-82M/raw/main/VOICES.md `[primary]`
* RHVoice README — statistical parametric synthesis, "lack the naturalness…" — https://github.com/RHVoice/RHVoice `[primary]`
* `facebook/mms-tts-rus` — 138.5 MiB, CC BY-NC-4.0, VITS, no stress mechanism — https://huggingface.co/facebook/mms-tts-rus `[primary]`
* `coqui/XTTS-v2` — `model.pth` 1781.4 MiB, `dvae.pth` 200.8 MiB, licence `other` — https://huggingface.co/coqui/XTTS-v2 `[primary]`

---

## Declared Limits

1. **No local A/B on audio.** Nothing was installed, downloaded or benchmarked against the project's own corpus or against learner recordings. Every quality number for a candidate comes from upstream documentation or third-party benchmarks. In particular **no benchmark anywhere covers non-native Russian learner speech**, which is exactly `moray`'s input distribution.
2. **No candidate cold start, RAM or VRAM was measured.** The only measured runtime numbers are for the current `whisper-small` + `transformers` + `torch` stack (§0.2). Candidate RAM/VRAM cells marked "not published" are genuinely unpublished; the "≈ 0.35–0.45 GiB / ≈ 0.06–0.12 GiB / ≈ 0.65 GiB" daily-venv figures are arithmetic on **measured** package directory sizes, not measured installs.
3. **int8 quality is unverified for GigaAM and for `onnx-community/whisper-small`.** `onnx-asr` publishes RTFx for int8 but no WER. The only measured quantisation-quality evidence found is third-party and small-sample: `small-q8_0` vs fp16 on 50 Common Voice 13 RU clips (+0.10 pp).
4. **WER figures are not directly comparable across sources.** `whisper-small` numbers come from a self-reported model card (golos-test-crowd, CV15) and from TypeWhisper (RuLS, whisper.cpp); GigaAM numbers come from SberDevices' own 9-set protocol and from `onnx-asr`'s RuLS subset. Normalisation rules differ (the GigaAM protocol applies Russian `ё` normalisation and Golos word substitutions). Treat the *direction and magnitude* as reliable, individual decimals as indicative only.
5. **HTTP 401 / gated repos — could not be read today:** `huggingface.co/snakers4/silero-models` (so the HF model-card licence for Silero weights is unconfirmed; only the GitHub LICENSE was read), `huggingface.co/ai-sage/GigaAM-v2` (v2 PyTorch weights unverified; the v2 ONNX conversion by `istupakov` *was* readable and is MIT), `huggingface.co/bond005/whisper-small-ru` and `bond005/whisper-medium-ru` (Russian fine-tuned Whisper cards, therefore **not evaluated** — a Russian fine-tuned `whisper-small` in CTranslate2 form is a plausible Option-2 variant that this document does not cover).
6. **Silero v4 explicit stress** is not demonstrated in any document read; only v5 Russian models are shown with `+` marks.
7. **RHVoice licence** was not fetched (only the README); its Russian voices' stress handling was not investigated beyond the absence of a documented `+` syntax.
8. **Cloud TTS was deliberately excluded** from scope (not offline), so no cloud Russian voice was evaluated.
9. **The `librosa` replacement path was not prototyped.** Whether a numpy/scipy reimplementation reproduces `librosa`'s exact MFCC/DTW numbers closely enough to keep `acousticScorePct` stable is unverified; the recommendation to defer it is a risk judgement, not a measurement.
10. **The 236 MiB authoring-venv saving** (dropping `bitsandbytes` + `gradio` via `--no-deps`) was verified only at *import* level for `f5_tts.api`; it does not prove that a full `generate_corpus.py` run is unaffected.
11. This track changed **no source files**. The follow-ups in §4.4 (health-check string, requirements split, README numbers, score recalibration) are listed for whoever implements the chosen option.
