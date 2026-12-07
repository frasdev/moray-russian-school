# 09 — Phase 3 Critical Audit & Architectural Blueprint: Performance & Lightweight Models

**Role:** Phase 3 Critical Auditor & Blueprint Architect (`multi-model-research-to-mvp`)  
**Workspace:** `C:\Users\Abraham\orca\workspaces\learn-russian\moray` · branch `Abysalex/feature-escuela-russo-cientifica` · HEAD `5bd679d`  
**Inputs audited:** `docs/research/07-lightweight-asr-tts-models.md` (Track 1) and `docs/research/08-webapp-and-pipeline-performance.md` (Track 2), cross-checked directly against `scripts/tts/eval_pronunciation.py`, `server/pronunciationProxy.ts`, `src/components/PronunciationRecorder.tsx`, `src/components/ConversationalView.tsx`, `scripts/tts/requirements.txt`, `scripts/tts/generate_samples.py`, `scripts/tts/generate_corpus.py`, `scripts/tts/voices/voices_meta.json`, `vite.config.ts`, `package.json`, `README.md`, `scripts/tts/README.md`, `tests/domain.test.ts`, and installed `transformers/modeling_utils.py`.

---

## 1. Executive Audit Verdict

Both Phase 2 reports are evidence-backed and largely sound, **but neither can be implemented verbatim without fixing concrete correctness, UX, and cross-track reconciliation hazards** caught during code inspection.

### What Passes Audit
- **Idle worker RSS/VRAM is the #1 runtime bottleneck (`08`):** `server/pronunciationProxy.ts:202-314` spawns `eval_pronunciation.py --server` once and never terminates it until `server.httpServer.once('close', ...)` (`vite.config.ts:15-17`). Leaving Vite open holds **`~2.14 GiB` process-tree RSS** and **`~477.8 MiB` allocated CUDA VRAM** (`547.6 MiB` peak) indefinitely.
- **Target MP3 re-decoding + MFCC recomputation (`08`):** `compute_acoustic_metrics()` (`scripts/tts/eval_pronunciation.py:92-140`) unconditionally runs `ffmpeg` (`decode_to_wav16k`), `measure_speech_activity`, and `extract_mfcc_features` on immutable reference MP3s every attempt (`~33.5 ms` → `~3 ms` cached, saving `~14%` of warm `~213 ms` latency).
- **Dead `low_cpu_mem_usage=True` kwarg (`08`):** Independently verified in `scripts/tts/.venv/Lib/site-packages/transformers/modeling_utils.py:4179-4181` (`for name in ["mirror", "_fast_init", "low_cpu_mem_usage", ...]: _ = kwargs.pop(name, None)`). `eval_pronunciation.py:261` is dead code and `accelerate` is unnecessary on the eval path.
- **Keep `Misha24-10/F5-TTS_RUSSIAN` authoring-only (`07`):** Verified directly in `generate_samples.py:52-53,71-82`, `generate_corpus.py:34-48`, `voices_meta.json`, and `tests/domain.test.ts:73-77,555-574`. All **276 MP3s (`6.88 MiB`)** are committed on disk, zero files missing, and the curriculum hard-depends on `+vowel` explicit stress + zero-shot cloning of `female_studio` / `male_studio`. No lighter TTS matches both invariants.
- **Keep `librosa` on Pass 1 (`07`, `08`):** Dropping the `294 MiB` `librosa`/`numba`/`llvmlite`/`scipy`/`sklearn` stack without an isolated numerical-parity benchmark risks shifting `mean_cos_dist` and the `/0.65` divisor (`eval_pronunciation.py:124`).
- **Skip YAGNI web micro-optimizations on localhost (`08`):** `vite.config.ts:11-63` mounts `/api/tutor` and `/api/pronunciation` only in `configureServer` (dev server only), `package.json` has no deploy pipeline, full V8 compile is `7.3–7.8 ms`, `reloadAll()` has only 2 call sites, and loopback MP3 fetches take `1.0–1.6 ms`. Skipping `React.lazy`, Dexie rewrites, MP3 re-encoding, and `Audio` pooling holds cleanly.

### Top 6 Correctness, UX & Regression Hazards Caught by This Audit
1. **Infinite phantom timer + premature teardown race in `08`'s H1 snippet (`08:218-236`):**
   - `08` wrote `if (!worker.proc || worker.pendingCount > 0 || worker.lineWaiters.length > 0) { armIdleTimer(); return; }` and proposed calling `armIdleTimer()` after `resetWorker()`. When `!worker.proc` (worker stopped or crashed), that re-arms an infinite 10-minute timer loop forever.
   - `08` also omits a `worker.loading` guard and fails to clear the timer on request entry; under short TTLs (or tests), a timer firing during a slow cold load could race with startup.
   - **Blueprint fix:** Cancel `idleTimer` on request entry and inside `resetWorker()`; capture `expectedProc` at arm time; arm **only** when `worker.proc !== null && !worker.loading && worker.pendingCount === 0 && worker.lineWaiters.length === 0`.
2. **`08`'s proposed `cold: true` response flag does NOT fix the stale `health.ready` UI bug (`08:240`):**
   - `POST /api/pronunciation` only returns *after* the `~8.5 s` cold restart finishes. While waiting (`evaluating === true`, `PronunciationRecorder.tsx:511-520`), a recorder whose React state still has `health.ready === true` from 11 minutes earlier will hide the *"La primera evaluación puede tardar unos segundos…"* warning for the entire 8.5 s freeze.
   - **Blueprint fix:** Couple H1 with H4's shared health store and call a fast (`~1 ms` loopback) `refreshPronunciationHealth({ force: true })` at the start of `handleEvaluate()` *before* sending `POST /api/pronunciation`.
3. **Naïve H4 singleton health cache would amplify the H1 stale-state bug:**
   - `ConversationalView.tsx` has **5** `<PronunciationRecorder>` mount sites (`:444`, `:613`, `:708`, `:869`, `:945`), with `:945` always mounted inside the `hidden` Listen-Respond tab and `:444`/`:945` remounting on every phrase/exchange change (`key={activeEnding.fullId}`, `key={lr-rec-${activeTurn.id}}`). Caching `/api/pronunciation/health` once forever prevents duplicate fetches, but freezes `ready: true` across *all* mounted recorders after an idle TTL shutdown unless explicitly synchronized.
4. **Raw-sample cache contradiction & `tmp_dir` pitfall in `08`'s H2 proposal (`08:265`):**
   - `08:265` contradicts itself by writing `(target_samples, sr, target_voiced_sec, t_feats)` while saying not to retain raw samples. Inspection of `eval_pronunciation.py:98-117` proves neither `target_samples` nor `sr` is used after `extract_mfcc_features`, AND zero-norm column filtering (`t_norms > 1e-8`, `:113-115`) depends only on the target. Caching `(target_voiced_sec, t_feats_filtered)` with `t_feats_filtered.flags.writeable = False` (or `None`) is bit-for-bit identical, `~15 KiB`/clip (`~4.5 MiB` for all 276 clips), and must decode inside its own `TemporaryDirectory` so per-request `tmp_dir` never enters the cache key.
5. **Factual error in `08:360` regarding ASR model swaps:**
   - `08:360` claims changing the ASR model requires recalibrating `acousticScorePct` and the `/0.65` threshold (`eval_pronunciation.py:124`). **False:** `compute_acoustic_metrics()` (`:92-140`) uses raw waveforms + `librosa` MFCC-DTW only and is 100% decoupled from ASR. An ASR swap affects `score_asr()` (`:160-217`), the `0.6` close-match threshold (`:183`), the `0.75/0.25` blend (`:306`), the `asr_score < 20 → cap 35` cliff (`:311-312`), and the `80/55` verdict bands (`:225-230` & `PronunciationRecorder.tsx:531-535`).
6. **Unverified non-native learner & short-clip risk for GigaAM v3 CTC (`07`):**
   - GigaAM CTC (`214.3 MiB`, MIT) has dramatically better native Russian WER (`4.74%` RuLS / `9.72%` 9-set avg vs `~22–34%` for `whisper-small`), **but** (a) int8 quantization WER delta is unpublished, (b) CTC behavior on short `0.15–0.5 s` single-word clips (`conv-tile-*`, `cyr-*`) is untested, (c) zero L1-Spanish learner A/B data exists, and (d) swapping without updating `isModelCached()` (`pronunciationProxy.ts:44-52`), health messages (`:375-384`), and UI copy (`PronunciationRecorder.tsx:514`) breaks readiness detection. Therefore Package C **must** ship behind a pluggable backend + mandatory empirical A/B gate before flipping the default.

---

## 2. Cross-Track Reconciliation (`07` vs `08`)

| Dimension | Track 1 (`07`) | Track 2 (`08`) | Reconciled Truth (Verified Against Repo) |
|---|---|---|---|
| **Venv layout (1 venv vs 2 venvs)** | Split into a torch-free daily eval `.venv` (`~0.35–0.45 GiB`) + optional authoring `.venv` (`~4.7 GiB`). | Rejected 2 venvs (`08:318,361`) because duplicating `torch` (`4051 MiB`) wastes `4 GiB` to save `0.60 GiB`. | **Both are right for their respective ASR stack.** If keeping `transformers` Whisper (**Package A**), use **1 `.venv` + 2 requirements files** (`requirements-eval.txt` / `requirements-tts.txt` + compat `requirements.txt`). If dropping PyTorch via `onnx-asr` / `faster-whisper` (**Packages B & C**), use a **torch-free daily `.venv` + optional `.venv-tts`** (zero `torch` duplication). |
| **Cold-start latency** | `7.05 s` = imports `4.87 s` (`transformers` `3.37 s` + `torch` `1.41 s`) + model load `2.17 s` (`07:33`). | `8.22–8.45 s` `spawn → first JSON response` (`08:200,282`), incl. numba JIT `~1.11 s` (`trim` `0.503 s` + `mfcc` `0.501 s` + `dtw` `0.111 s`) + first CUDA `generate` `0.493 s`. | **Consistent.** `07` measured import + model load only; `08` measured full process spawn through first evaluation response. The `+~1.2–1.4 s` delta is numba JIT + first CUDA kernel warmup + spawn/decode overhead. |
| **Worker RAM / VRAM** | `1327 MiB` RSS after model load; `547.6 MiB` `max_memory_allocated` (`07:34-35`). | `2148.5 MiB` process-tree RSS after 1st eval (`2136.2–2136.7 MiB` steady, flat, no leak); `477.8 MiB` allocated / `498.0 MiB` reserved / `547.6 MiB` peak CUDA (`08:203-207`). | **Consistent.** Both measured identical `547.6 MiB` peak CUDA allocation. The `+~810 MiB` RSS delta is LLVM/numba JIT compilation + CUDA runtime/cuDNN workspace + launcher PID after the first real evaluation. Use **`~2.14 GiB` steady RSS** and **`~478 MiB` idle VRAM** as the real H1 savings baseline. |
| **Disk unit notation** | Binary `GiB`/`MiB`: `.venv` `5.06 GiB`, `models` `2.16 GiB`, total `7.22 GiB`, corpus `6.88 MiB`. | Mixed decimal `GB` (`5.2 GB`, `2.21 GB`) and binary `MiB` (`2148.5 MiB`, `6.88 MiB`). | **Same files, different base (`1024` vs `1000`).** Blueprint standardizes strictly on binary `MiB` / `GiB` (`7.22 GiB` baseline). |
| **ASR swap & scoring impact** | Warns GigaAM CTC shifts `asrScorePct`, `scorePct`, `<20→35`, `80/55`, and `0.6` close-match (`07:94,178`). | Claims model swap requires recalibrating `acousticScorePct` and `/0.65` (`08:360`). | **`07` is right; `08:360` is wrong.** `acousticScorePct` (`/0.65`) is pure `librosa` MFCC-DTW on waveforms (`eval_pronunciation.py:92-140`), independent of ASR. Only `asr_score` and the downstream blend/bands depend on ASR. |
| **Webapp localhost vs deploy & YAGNI** | Out of scope (focused on Python models). | Skip `React.lazy`, `manualChunks`, Dexie rewrites, MP3 re-encoding, `Audio` pooling, `mic.ts` TTL reduction, `interleaveByCategory` rewrite (`08:351-364`). | **Confirmed.** `vite.config.ts:14-61` only serves `/api/*` in dev server (`configureServer`). All listed frontend/data items remain YAGNI on localhost. Defer `librosa` replacement (`294 MiB`) out of Pass 1 as both tracks recommend. |
| **Stale documentation & license metadata** | Flags `scripts/tts/README.md` stale numbers (`202` clips, `926 MiB`, 1 venv) (`07:177`); `openai/whisper-small` HF card is `Apache-2.0` (`07:213`). | Notes `requirements*.txt` & `README.md` update under H3 (`08:338`). | **Include doc hygiene in H3:** fix `202 → 276` clips and `~926 → ~922 MiB` in `scripts/tts/README.md:5,20`, and clarify `openai/whisper-small` HF license (`Apache-2.0` card / MIT upstream Whisper) in `README.md:44`. |

---

## 3. Phase 4 User Decision Matrix (3 Clean Packages)

All three packages keep **`Misha24-10/F5-TTS_RUSSIAN` authoring-only** (zero change to the 276 committed MP3s, zero loss of `+vowel` stress or cloned voices) and keep **`librosa` intact on Pass 1** (zero drift in `acousticScorePct`). All three include the full verified **H1–H4 performance foundation**.

### Package A — Performance-Only (Zero Model Swap Risk)
- **Scope:** **H1** (10-min idle TTL shutdown + race-safe state machine + pre-eval health refresh fixing stale UI) + **H2** (target MFCC LRU cache, zero numerical drift) + **H3** (`requirements-eval.txt` / `requirements-tts.txt` + `requirements.txt` compat shim + remove dead `low_cpu_mem_usage=True` + doc cleanup) + **H4** (shared deduplicated `/api/pronunciation/health` store synced with H1).
- **Models kept:** `openai/whisper-small` via `transformers` (`922.2 MiB`), `F5-TTS_RUSSIAN` authoring-only (`1286.0 MiB`).
- **Measured / verified net gains:**
  - Frees **`~2.14 GiB` RAM + `~478 MiB` VRAM** after 10 min idle (down from forever-resident).
  - **`~14%` faster** warm eval (`~213 ms → ~183 ms` p50; repeat target `compute_acoustic_metrics` `33.5 ms → ~3 ms`).
  - Avoids **`~0.60 GiB`** authoring wheels + **`1.26 GiB`** F5 checkpoint on clean eval-only installs (`7.22 GiB → ~5.4 GiB`).
  - **Zero pronunciation score drift** (exact bit-for-bit preservation of both `asrScorePct` and `acousticScorePct`).
- **Best if:** You want immediate, rock-solid RAM/VRAM & latency relief with zero ASR behavioral risk.

### Package B — Performance + Torch-Free Same Whisper Weights
- **Scope:** Everything in **Package A** + replace `transformers` + `torch` in daily eval with a torch-free Whisper runtime inside a torch-free `scripts/tts/.venv` (with optional separate `.venv-tts` for F5 authoring):
  - **B1 (Recommended sub-option): `onnx-asr` + `onnx-community/whisper-small` (INT8 `237.5 MiB` or FP32 `923 MiB`).** Daily total **`~0.85 GiB`** (INT8) or **`~1.55 GiB`** (FP32) vs `7.22 GiB`. Pure-Python + `onnxruntime` (no Windows cuBLAS/cuDNN DLL hunting) and lays the exact `onnx-asr` adapter needed if upgrading to GigaAM later. *Caveats:* INT8 Russian WER delta is `[unverified]` (must run a quick 20-clip parity check vs current `transformers` before locking INT8); `onnx-community/whisper-small` HF card license field is empty (upstream `openai/whisper-small` is Apache-2.0); ONNX CPU RTFx for `whisper-small` specifically is `[unverified]` (only `whisper-base` CPU RTFx 23.7/51.6 was published in `07`).
  - **B2 (Alternative sub-option): `faster-whisper` + `Systran/faster-whisper-small` (FP16 CT2 `463.7 MiB`, MIT).** Daily total **`~1.1 GiB`**. Exact FP16 weights, prebuilt `ctranslate2` Win11/Py3.12 wheel, upstream 4× CPU speedup vs `openai/whisper` (`~1.4–2.2 GB` RAM on CPU). *Caveat:* Windows GPU mode requires external cuBLAS + cuDNN 9 DLLs (CPU-only out of the box), and adds `ctranslate2`/`av` instead of reusing `onnxruntime`.
- **Best if:** You want to drop `4.05 GiB` of PyTorch from daily usage **without** changing ASR model family or recalibrating learner scoring bands (accepting `whisper-small`'s baseline ~22–34% Russian WER).

### Package C — Performance + `GigaAM v3 CTC` INT8 ONNX (Pluggable + Mandatory A/B Gate)
- **Scope:** Everything in **Package A** + pluggable `AsrBackend` abstraction in `eval_pronunciation.py` + `onnx-asr` + `istupakov/gigaam-v3-onnx` (`v3_ctc.int8.onnx`, **`214.3 MiB`**, MIT, zero PyTorch) + dynamic cache/health/UI backend reporting + **mandatory empirical A/B validation gate** before switching the default away from `whisper-small`.
- **Measured / projected net gains:**
  - Drops daily install from `7.22 GiB` to **`~0.57–0.66 GiB`** (`~91%` disk reduction; optional authoring `.venv-tts` stays separate).
  - Dramatically better native Russian accuracy (`4.74%` RuLS / `9.72%` 9-set avg vs `~22–34%` `whisper-small`), runs fast on CPU (`RTFx 52.2` int8 / `58.8` fp32 upstream — no GPU needed).
  - Expected cold start drop from `7.05–8.45 s` to `<3 s` (`[unverified]` until measured locally) by eliminating `import torch` (`1.43 s`) + `import transformers` (`2.97 s`).
- **Mandatory risk gate:** Because CTC transcribes literally (no LM auto-repair), it can penalize beginner Spanish-accented speech or collapse on short `0.15–0.5 s` single-word clips, and INT8 WER delta is `[unverified]`. Default stays `whisper-transformers` (or `whisper-onnx`) until the §4.5 A/B gate passes on native corpus + short clips + real learner recordings.
- **Best if:** You want both the `~91%` disk/RAM win **and** a major Russian ASR accuracy upgrade, and are willing to run one short empirical A/B check before flipping the default.

### Tight Decision Comparison Table

| Criterion | Baseline (Today) | Package A (Perf-Only) | Package B (Perf + Torch-Free Whisper) | Package C (Perf + GigaAM v3 CTC Gated) |
|---|---|---|---|---|
| **Disk — Daily eval-only** | `7.22 GiB` (`5.06` venv + `2.16` models) | **`~5.4 GiB`** (`~4.5` venv + `0.90` model) | **`~0.85 GiB`** (B1 INT8) / **`~1.1 GiB`** (B2 FP16) | **`~0.57–0.66 GiB`** (`~0.4` venv + `0.21` model) |
| **Disk — Full (with F5 authoring)** | `7.22 GiB` (1 shared venv) | **`~6.6–7.2 GiB`** (1 shared venv) | **`~6.8–7.1 GiB`** (2 venvs, 0 torch dup.) | **`~6.6 GiB`** (2 venvs, 0 torch dup.) |
| **Idle RAM / VRAM (after 10 min)** | `2.14 GiB` RAM / `478 MiB` VRAM *(forever)* | **`0 MiB` / `0 MiB`** *(after TTL)* | **`0 MiB` / `0 MiB`** *(after TTL)* | **`0 MiB` / `0 MiB`** *(after TTL)* |
| **Active Warm Eval Latency (p50)** | `~213 ms` (`33.5 ms` acoustic) | **`~183 ms`** (`~3 ms` cached acoustic, `−14%`) | `[unverified]` *(CPU-viable; cached acoustic `~3 ms`)* | `[unverified]` *(CPU RTFx 52.2 upstream; cached acoustic `~3 ms`)* |
| **Cold Start (`spawn → 1st JSON`)** | `8.22–8.45 s` (GPU) | `8.22–8.45 s` (unchanged; UI now warns accurately) | `[unverified]` *(drops `4.4–4.9 s` torch+transformers import)* | `[unverified]` *(expected `<2–3 s`; drops torch+transformers import)* |
| **Russian ASR Quality** | Weak (`~22–34%` native RU WER) | Unchanged | Same Whisper weights *(INT8 delta `[unverified]`)* | **Much better native RU** (`4.74%` RuLS / `9.72%` avg); stricter on learner errors |
| **Pronunciation Scoring Drift Risk** | Baseline | **Zero** (bit-for-bit identical) | **Low** (check INT8 parity on B1; decoding parity on B2) | **Medium–High** (requires §4.5 A/B gate & possible band/threshold tuning) |
| **Implementation Blast Radius** | — | **Small** (4 files + tests + docs) | **Medium** (Package A + backend adapter + health/env + 2-venv docs) | **Medium–High** (Package A + pluggable backend + health/UI copy + A/B harness) |

---

## 4. Implementation Blueprint & Spec-First Invariants

### 4.1 H1 — Idle TTL Shutdown & Worker State Machine (`server/pronunciationProxy.ts`)

**Files touched:** `server/pronunciationProxy.ts` (and `tests/domain.test.ts`).

**State Machine:**
```
                  ensureWorker()                 stdout 'line' (pendingCount==0)
   ┌──────────┐ ─────────────────► ┌──────────┐ ────────────────────────────────► ┌───────────┐
   │   DEAD   │                    │ STARTING │                                   │ WARM_IDLE │
   │ proc=null│ ◄───────────────── │loading=T │ ──► [BUSY: pendingCount > 0] ───► │idleTimer!=│
   │ timer=nil│  exit/err/timeout  │timer=nil │     (idleTimer ALWAYS cleared)    │   null    │
   └──────────┘  /shutdown/idleTTL └──────────┘ ◄──────────────────────────────── └───────────┘
        ▲                                                 new request arrives            │
        └──────────────────────────── idleTimer fires (proc===expectedProc && idle) ─────┘
```

**Types & symbols to add/modify in `server/pronunciationProxy.ts`:**
- `const DEFAULT_IDLE_TTL_MS = 10 * 60_000;`
- `let configuredIdleTtlMs = DEFAULT_IDLE_TTL_MS;`
- `let idleTimer: ReturnType<typeof setTimeout> | null = null;`
- `export function setPronunciationIdleTtlMs(ms: number): void` — clamps/validates positive finite integer (used by tests to run real child-process TTL verification in `~120 ms` without touching `handlePronunciationRequest`'s `(rawBody, repoRootOverride)` signature; `reset` helper or `DEFAULT_IDLE_TTL_MS` export restores default in `afterEach`).
- `function clearIdleTimer(): void` — `if (idleTimer) { clearTimeout(idleTimer); idleTimer = null; }`
- `function armIdleTimer(expectedProc: ChildProcessWithoutNullStreams): void`:
  1. `clearIdleTimer();`
  2. Guard: if `worker.proc !== expectedProc || worker.loading || worker.pendingCount > 0 || worker.lineWaiters.length > 0` → return (do **not** arm).
  3. `idleTimer = setTimeout(() => { idleTimer = null; if (worker.proc !== expectedProc) return; if (worker.loading || worker.pendingCount > 0 || worker.lineWaiters.length > 0) return; resetWorker(new Error('Evaluador detenido por inactividad.'), expectedProc, { graceful: true }); }, configuredIdleTtlMs);`
  4. `idleTimer.unref();`

**Hook points & Windows shutdown refinement:**
1. **`resetWorker(err, expectedProc, opts?: { graceful?: boolean })` (`:219-249`):**
   - Immediately after `if (expectedProc && worker.proc !== expectedProc) return;`, call `clearIdleTimer()`. **Never** arm a timer inside `resetWorker()`.
   - When `opts?.graceful` is true (idle TTL shutdown & `shutdownPronunciationWorker()`), close `procToStop.stdin.end()` first and let the `2000 ms` `forceKillTimer` run `procToStop.kill()` / `procToStop.kill('SIGKILL')` only if the process has not exited yet. Why: when idle, Python is guaranteed blocked on `for raw_line in sys.stdin:` (`eval_pronunciation.py:354`), so EOF exits cleanly with code `0` in `0.58–0.67 s` (`08:208`) without abruptly terminating the Windows venv launcher stub. On non-graceful resets (request timeout / error), keep immediate `stdin.end()` + `procToStop.kill()` + 2 s `SIGKILL` fallback so hung workers die promptly.
2. **`ensureWorker(repoRoot)` (`:255-314`):**
   - Call `clearIdleTimer()` whenever returning an existing live worker or spawning a new one.
3. **`handlePronunciationRequest(...)` (`:468-490`):**
   - Immediately when `worker.pendingCount += 1` (`:468`), call `clearIdleTimer()`.
   - In `finally` (`:487-490`), after `worker.pendingCount = Math.max(0, worker.pendingCount - 1)`: if `worker.pendingCount === 0 && worker.proc && !worker.proc.killed && !worker.loading && worker.lineWaiters.length === 0`, call `armIdleTimer(worker.proc)`.

**Spec-First Invariants (H1):**
- **I1.1 (No phantom timers):** Whenever `worker.proc === null`, `idleTimer === null`.
- **I1.2 (No mid-flight or mid-queue kill):** While `worker.pendingCount > 0 || worker.lineWaiters.length > 0 || worker.loading`, idle TTL NEVER terminates `worker.proc`.
- **I1.3 (No cross-generation kill — preserves C2):** A timer armed for `procA` cannot terminate `procB` (`worker.proc !== expectedProc`).
- **I1.4 (Cold timeout recovery after idle shutdown):** After idle TTL fires, `worker.warm === false`, `getPronunciationHealth().ready === false`, and the subsequent `handlePronunciationRequest` automatically selects `COLD_TIMEOUT_MS` (`90_000 ms`) at `pronunciationProxy.ts:323`.
- **I1.5 (Zero regression on C2):** Existing test #8 (`tests/domain.test.ts:999-1153`) passes unchanged.

---

### 4.2 H2 — Target MFCC LRU Cache (`scripts/tts/eval_pronunciation.py`)

**Files touched:** `scripts/tts/eval_pronunciation.py` (plus Python unit test script, e.g. `tests/test_eval_pronunciation.py`).

**Exact Refactor Design:**
Extract target loading/feature computation out of `compute_acoustic_metrics()` (`:92-140`) into a pure cached helper:
```python
from functools import lru_cache

TARGET_MFCC_CACHE_MAXSIZE = 128  # ~15 KiB/clip -> ~2 MiB max; 300 covers all 276 clips in ~4.5 MiB

@lru_cache(maxsize=TARGET_MFCC_CACHE_MAXSIZE)
def _load_target_acoustic_cached(
    real_path: str,
    mtime_ns: int,
    file_size: int,
) -> tuple[float, np.ndarray] | None:
    with tempfile.TemporaryDirectory() as td:
        target_wav = Path(td) / "target_16k.wav"
        target_samples, sr = decode_to_wav16k(Path(real_path), target_wav)
    _, target_voiced_sec = measure_speech_activity(target_samples, sr)
    if target_voiced_sec <= 0.05:
        return None
    t_feats = extract_mfcc_features(target_samples, sr)
    if t_feats is None or t_feats.shape[1] < 2:
        return None
    t_norms = np.linalg.norm(t_feats, axis=0)
    t_feats = t_feats[:, t_norms > 1e-8]
    if t_feats.shape[1] < 2:
        return None
    t_feats = np.ascontiguousarray(t_feats)
    t_feats.flags.writeable = False
    return target_voiced_sec, t_feats
```
Inside `compute_acoustic_metrics(user_samples, user_voiced_sec, target_audio_path, tmp_dir)`:
1. Resolve stat safely:
   ```python
   try:
       real_path = os.path.realpath(target_audio_path)
       st = os.stat(real_path)
   except OSError:
       return None
   cached = _load_target_acoustic_cached(real_path, st.st_mtime_ns, st.st_size)
   if cached is None:
       return None
   target_voiced_sec, t_feats = cached
   ```
2. Compute `u_feats = extract_mfcc_features(user_samples, TARGET_SR)` and apply the exact existing checks (`u_feats is None`, `u_feats.shape[0] != t_feats.shape[0]`, `u_feats.shape[1] < 2`, `u_norms > 1e-8`, `u_feats.shape[1] < 2`) before calling `librosa.sequence.dtw(X=u_feats, Y=t_feats, metric="cosine")`.
3. Note `tmp_dir` parameter signature on `compute_acoustic_metrics` can stay unchanged (or be dropped if no external caller depends on it; verified only internal caller is `eval_pronunciation.py:300`). Keeping the signature avoids breaking any external script importing `compute_acoustic_metrics`.

**Spec-First Invariants (H2):**
- **I2.1 (Bit-for-bit zero numerical drift):** For any `(user_samples, target_audio_path)`, cached `compute_acoustic_metrics()` returns a dict strictly equal (`==`) to the uncached computation (same `acousticScorePct`, `userVoicedSec`, `targetVoicedSec`, `paceRatio`, `paceNoteEs`, and identical `t_feats` array via `np.array_equal`).
- **I2.2 (Immutability):** `t_feats.flags.writeable is False`; attempting mutation raises `ValueError`.
- **I2.3 (Invalidation on file mutation):** Changing file content (size) or touching `mtime_ns` produces a cache miss and recomputes fresh features.
- **I2.4 (Bounded memory & no raw WAV retention):** Cache stores only `(float, np.ndarray[24, T])` (no `target_samples`), bounded at `TARGET_MFCC_CACHE_MAXSIZE` entries.
- **I2.5 (Graceful missing-file handling):** If `target_audio_path` vanishes before `os.stat`, returns `None` cleanly so `evaluate()` falls back to `score_pct = asr_score`.

---

### 4.3 H3 — Requirements Split, Dead Kwarg Removal & Doc Hygiene

**Files touched:**
- `scripts/tts/eval_pronunciation.py`: remove `low_cpu_mem_usage=True` (`:261`).
- `scripts/tts/requirements-eval.txt` *(new)*:
  - Under **Package A**: `transformers>=5.0.0`, `librosa>=1.0.0`, `soundfile>=0.14.0`, `huggingface-hub>=1.0.0`, `numpy>=2.0.0` (with PyTorch install comment; no `f5-tts`, no `accelerate`).
  - Under **Package B / C**: `onnx-asr[cpu,hub]>=0.12.0` (or `faster-whisper>=1.2.1`), `librosa>=1.0.0`, `soundfile>=0.14.0`, `numpy>=2.0.0` (zero `torch`, zero `transformers`, zero `accelerate`).
- `scripts/tts/requirements-tts.txt` *(new)*:
  - Under **Package A**: `-r requirements-eval.txt` + `f5-tts>=1.2.0` + `accelerate>=1.0.0`.
  - Under **Package B / C**: standalone authoring list (`f5-tts>=1.2.0`, `transformers>=5.0.0`, `soundfile>=0.14.0`, `huggingface-hub>=1.0.0`, `numpy>=2.0.0`, `accelerate>=1.0.0`) targeting optional `scripts/tts/.venv-tts`.
- `scripts/tts/requirements.txt`: replace body with `-r requirements-tts.txt` (plus brief header comment) for 100% backward compatibility with existing commands/docs.
- `scripts/tts/README.md` & `README.md`: update `202 → 276` clips, `~926 → ~922 MiB`, Apache-2.0 card note for `openai/whisper-small`, and document `requirements-eval.txt` vs `requirements-tts.txt` (and optional `.venv-tts` if Package B/C).

---

### 4.4 H4 — Deduplicated Shared Health Store & H1 TTL Sync (`src/components/PronunciationRecorder.tsx`)

**Files touched:** `src/lib/pronunciationHealth.ts` *(new, ~55 lines)* and `src/components/PronunciationRecorder.tsx`. *(Extracting a tiny pure-TS module also makes H4 directly unit-testable in Vitest's `node` environment without needing jsdom!)*

**Module Contract (`src/lib/pronunciationHealth.ts`):**
```ts
export interface PronunciationHealth {
  ready: boolean;
  loading: boolean;
  pythonAvailable: boolean;
  ffmpegAvailable: boolean;
  modelCached: boolean;
  messageEs: string;
  backend?: string;     // populated in Package B/C
  modelLabel?: string;  // populated in Package B/C
}

export function getPronunciationHealthSnapshot(): PronunciationHealth | null;
export function subscribePronunciationHealth(listener: (h: PronunciationHealth | null) => void): () => void;
export function fetchPronunciationHealth(options?: {
  force?: boolean;
  fetchImpl?: typeof fetch;
}): Promise<PronunciationHealth | null>;
export function markPronunciationWarm(): void;
export function resetPronunciationHealthStore(): void; // for deterministic unit tests
```

**Sync & Deduplication Invariants (H4 + H1):**
- **I4.1 (Single initial HTTP fetch across N mounted recorders):** If 1–N `PronunciationRecorder` instances mount simultaneously (e.g., `ConversationalView.tsx:444,613,708,869,945`), `fetchPronunciationHealth()` returns the same `inflightPromise` when a request is active, or immediately resolves the cached snapshot when `snapshot !== null && !force`. Result: **1** `GET /api/pronunciation/health` on page load instead of 2–5+.
- **I4.2 (Self-healing on transient failure):** If `fetch` throws or returns `!res.ok`, `inflightPromise` is cleared in `.finally()` and `snapshot` is NOT poisoned with a permanent error; subsequent mounts or `handleEvaluate` retry cleanly.
- **I4.3 (Stale-UI prevention after H1 idle TTL):** At the start of `handleEvaluate()` in `PronunciationRecorder.tsx:368-375`, before `POST /api/pronunciation`:
  1. Set `setEvaluating(true)` and run `await fetchPronunciationHealth({ force: true })` (takes `~1–2 ms` on loopback; can run in parallel with `blobToBase64(recordedBlob)` via `Promise.all`!).
  2. If the worker was shut down by H1's 10-min TTL, the shared store broadcasts `ready: false` to all mounted recorders *before* `POST /api/pronunciation` blocks for `~8.5 s`, so the status banner (`:511-520`) immediately displays *"La primera evaluación puede tardar unos segundos mientras se carga el modelo local."*
- **I4.4 (Warm/crash fan-out):** When `POST /api/pronunciation` returns `res.ok && data.ok`, call `markPronunciationWarm()` (notifies all mounted recorders `ready: true, loading: false`). When `POST` fails with HTTP `502`/`503` or network error, call `void fetchPronunciationHealth({ force: true })` so a dead worker is reflected immediately rather than staying stuck on `ready: true`.

---

### 4.5 Delta Contracts if Package B or Package C Is Selected

**Additional files touched:**
- `scripts/tts/eval_pronunciation.py`:
  - Introduce lightweight `AsrBackend` protocol: `transcribe_ru(samples: np.ndarray) -> str` (no heavy framework imports at module top — move `import torch` inside `TransformersWhisperBackend.__init__`, so ONNX/CT2 backends never import PyTorch!).
  - Select backend via `MORAY_ASR_BACKEND` env var (CLI flag `--backend` optional):
    - `whisper-transformers` (current baseline, default until A/B gate passes)
    - `whisper-onnx` (`onnx-asr` + `onnx-community/whisper-small`, Package B1)
    - `whisper-ct2` (`faster-whisper` + `Systran/faster-whisper-small`, Package B2)
    - `gigaam-v3-ctc` (`onnx-asr` + `istupakov/gigaam-v3-onnx` `v3_ctc.int8.onnx` or fp32 via `MORAY_ASR_QUANTIZATION=int8|fp32`, Package C)
  - **Cache-location invariant:** Set `os.environ.setdefault("HF_HUB_CACHE", str(HF_CACHE_DIR))` *before* importing `onnx_asr` / `faster_whisper` / `huggingface_hub` so downloaded models live inside gitignored `scripts/tts/models/hf_cache/` and never leak into `%USERPROFILE%\.cache\huggingface`.
- `server/pronunciationProxy.ts`:
  - Read `const backend = process.env.MORAY_ASR_BACKEND || '<default>';`.
  - Generalize `isModelCached(repoRoot, backend)` (`:44-52`) with an explicit lookup map (`whisper-transformers` → `whisper-small`, `whisper-onnx` → `onnx-community--whisper-small`, `whisper-ct2` → `faster-whisper-small`, `gigaam-v3-ctc` → `gigaam-v3-onnx`).
  - Include `backend` and `modelLabel` (e.g., `'Whisper local'` vs `'GigaAM v3 local'`) in `getPronunciationHealth()` (`:386-394`) and use `modelLabel` in `messageEs` (`:375-384`).
- `src/components/PronunciationRecorder.tsx`:
  - Replace hard-coded `"Evaluando pronunciación con Whisper local…"` (`:514`) with `Evaluando pronunciación con ${health?.modelLabel ?? 'el evaluador local'}…`.
- **Mandatory Empirical A/B Calibration Gate (required before flipping default in Package C; lightweight parity check for Package B1 INT8):**
  - Run a standalone read-only evaluation script over:
    1. **30 native corpus clips** from `public/audio/corpus/` stratified into: 10 long dialogue lines (`>3 s`), 10 medium chunks (`1–3 s`), and **10 short single-word clips (`0.15–0.5 s` voiced, e.g. `conv-tile-*`, `cyr-*`)**.
    2. **12–20 real L1-Spanish learner recordings** (good, accented-understandable, and wrong-word) + **3 silence/ambient-noise clips**.
  - **Pass gates before switching default:**
    - `0` crashes and `0` empty-transcript collapses on native short (`0.15–0.5 s`) clips (all 10 native short clips score `>= 80`).
    - All 3 silence/noise clips still return `no_speech` or `scorePct <= 35`.
    - Native corpus median `asrScorePct` >= baseline (`whisper-transformers`); for INT8, verify `v3_ctc.int8.onnx` vs `v3_ctc.onnx` (fp32) has `<= 3 pp` median `asrScorePct` delta (if larger, default to fp32 or stay on Whisper).
    - Learner speech check: compare `scorePct` and `80/55` verdict agreement vs baseline; if understandable accented speech drops systematically `> 8 pts` under CTC, explicitly tune `score_asr` (`0.6` close-match threshold or `0.65/0.35` word/char ratio) in a documented calibration step before flipping default.
    - Measured cold start `< 3.0 s`, warm p50 `<= 213 ms`, and steady RSS `< 600 MiB`.

---

### 4.6 Concrete Verification & Benchmark Plan (Vitest + `fast-check` + Python + Before/After)

1. **Vitest + `fast-check` tests (`tests/domain.test.ts`):**
   - **H1 Idle TTL lifecycle (real Node-as-Python worker, `setPronunciationIdleTtlMs(120)`):**
     - Worker serves request #1 (`warm=true`, `ready=true`), stays idle for `>160 ms`, exits cleanly → `getPronunciationHealth().ready === false` → request #2 succeeds on fresh worker using cold timeout.
     - Worker busy (`pendingCount > 0` with a 200 ms slow fake worker while TTL is `80 ms`) is **never** killed mid-flight; only shuts down after response completes and idle window elapses.
     - Rapid burst + stale-worker crash (C2) with short TTL never cross-kills the replacement worker (`expectedProc` guard).
   - **H4 Shared health store (`src/lib/pronunciationHealth.ts`):**
     - `fc.assert` / unit test: `N ∈ [1..12]` concurrent `fetchPronunciationHealth()` calls trigger **exactly 1** `fetch` call and resolve identically.
     - Failed fetch does not poison subsequent retries.
     - `markPronunciationWarm()` notifies all subscribers with `ready: true, loading: false`; `fetchPronunciationHealth({ force: true })` overrides warm state back to `ready: false` after simulated TTL expiry.
2. **Python unit & property tests (`tests/test_eval_pronunciation.py`, runnable via `scripts\tts\.venv\Scripts\python.exe -m unittest`):**
   - **H2 exact numerical parity:** Run uncached reference vs cached `compute_acoustic_metrics()` across 10 real clips from `public/audio/corpus/` → assert exact dict equality (`==`) and `cache_info().hits == 9` on repeat calls.
   - **H2 immutability:** Assert `t_feats.flags.writeable is False`.
   - **H2 invalidation:** Copy a corpus MP3 to `tmp`, call twice (hit), modify bytes / bump `mtime_ns` (`os.utime`), call again → assert miss and updated `cache_info().misses`.
   - **H2 missing target:** Pass nonexistent path → returns `None` without raising.
   - **H3 smoke check:** Instantiate `WhisperEvaluator()` without `low_cpu_mem_usage` and confirm zero warnings/errors and identical transcription on 1 corpus clip.
3. **Before/After Benchmark Gate (Phase 5):**
   - `npm test` (all existing 33+ tests + new H1/H4 tests green) & `npm run build` (`tsc -b && vite build`).
   - Run `08` §4.3 worker benchmark comparing:
     - Idle RSS & VRAM after TTL expiry (`2136 MiB` / `477.8 MiB` → **`0 MiB` / `0 MiB`**).
     - Warm p50 latency over ≥6 runs on fixed `(conv-u1-d1.mp3, conv-u1-d2.mp3)` (`~213 ms` → **`~183 ms`**; `compute_acoustic_metrics` `33.5 ms` → **`~3 ms`**).
     - Clean shutdown exit code `0` in `<1 s` with 0 orphaned Python PIDs (`psutil`).

---

## Declared Limits

1. **Read-only audit — no code modified and no models installed:** This Phase 3 audit inspected repository files and existing Phase 2 measurements only; no candidate ASR engine (`onnx-asr`, `faster-whisper`, `gigaam-v3-onnx`, `onnx-community/whisper-small`) was installed or timed on this host.
2. **Unmeasured runtime candidates:** Cold-start times, RSS, and CPU/GPU warm latencies for Package B and Package C remain projections from upstream benchmarks (`07`) until measured locally in Phase 5.
3. **Unverified quantization & learner-speech accuracy:** INT8 Russian WER deltas for `v3_ctc.int8.onnx` and `onnx-community/whisper-small`, GigaAM CTC behavior on short (`0.15–0.5 s`) single-word clips, and L1-Spanish learner speech score distributions are all unmeasured and explicitly gated in §4.5.
4. **Live browser DevTools profiling not run:** Frontend parse/render/LCP and live browser network waterfall for H4 deduplication were verified statically in `ConversationalView.tsx` and `PronunciationRecorder.tsx`, not traced in Chrome DevTools / Orca browser (deferred to Phase 5B-2 visual/browser audit).
5. **Windows hung-child tree-kill caveat:** On graceful idle shutdown (H1), `stdin.end()` cleanly terminates the real Python child in `0.58–0.67 s` (`08:208`). However, if Python ever hangs *inside* CUDA `generate()` or `ffmpeg` during a hard timeout, `proc.kill()` kills the Windows `.venv` launcher stub while relying on pipe EOF for the child; full process-tree termination (`taskkill /PID <pid> /T /F`) is noted as an optional hardening follow-up outside minimal Pass 1 scope.
6. **External repos gated during Track 1 (`07:282`):** `snakers4/silero-models` HF card, `ai-sage/GigaAM-v2`, and `bond005/whisper-small-ru` / `whisper-medium-ru` returned HTTP 401 during Track 1 and remain unevaluated here.
