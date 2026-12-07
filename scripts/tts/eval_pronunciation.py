import argparse
import difflib
from functools import lru_cache
import importlib.util
import json
import os
import re
import stat
import subprocess
import sys
import tempfile
from pathlib import Path
from typing import Any, Protocol

import librosa
import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parents[2]
HF_CACHE_DIR = ROOT / "scripts" / "tts" / "models" / "hf_cache"
MODEL_ID = "openai/whisper-small"
ONNX_MODEL_ID = "onnx-community/whisper-small"
TARGET_SR = 16000
TARGET_MFCC_CACHE_MAXSIZE = 128

os.environ.setdefault("TOKENIZERS_PARALLELISM", "false")
os.environ.setdefault("HF_HUB_DISABLE_PROGRESS_BARS", "1")
os.environ.setdefault("HF_HUB_CACHE", str(HF_CACHE_DIR))
os.environ.setdefault("HF_HOME", str(HF_CACHE_DIR.parent))


def normalize_ru(text: str) -> str:
    cleaned = text.replace("\u0301", "").lower().replace("ё", "е")
    cleaned = re.sub(r"[^а-я0-9\s]", " ", cleaned)
    return re.sub(r"\s+", " ", cleaned).strip()


def clean_display_word(word: str) -> str:
    return re.sub(r"^[^\wа-яА-ЯёЁ\u0301]+|[^\wа-яА-ЯёЁ\u0301]+$", "", word)


def decode_to_wav16k(src_path: Path, dst_wav: Path) -> tuple[np.ndarray, int]:
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-loglevel",
            "error",
            "-i",
            str(src_path),
            "-ar",
            str(TARGET_SR),
            "-ac",
            "1",
            "-c:a",
            "pcm_s16le",
            str(dst_wav),
        ],
        check=True,
    )
    samples, sr = sf.read(str(dst_wav), dtype="float32")
    return np.asarray(samples, dtype=np.float32).reshape(-1), int(sr)


def measure_speech_activity(samples: np.ndarray, sr: int) -> tuple[float, float]:
    if len(samples) == 0:
        return 0.0, 0.0
    peak = float(np.max(np.abs(samples)))
    win = max(1, int(sr * 0.01))
    n_win = len(samples) // win
    if n_win == 0:
        return peak, 0.0
    frames = samples[: n_win * win].reshape(n_win, win)
    energies = np.sqrt(np.mean(frames ** 2, axis=1))
    thr = max(0.004, peak * 0.025)
    voiced_sec = float(np.sum(energies > thr) * 0.01)
    return peak, voiced_sec


def extract_mfcc_features(samples: np.ndarray, sr: int) -> np.ndarray | None:
    trimmed, _ = librosa.effects.trim(samples, top_db=28)
    signal = trimmed if len(trimmed) >= int(sr * 0.08) else samples
    if len(signal) < 512:
        return None
    mfcc = librosa.feature.mfcc(y=signal, sr=sr, n_mfcc=13)
    # Exclude C0 so microphone volume does not bias acoustic similarity.
    mfcc_no_c0 = mfcc[1:, :]
    n_frames = mfcc_no_c0.shape[1]
    if n_frames >= 3:
        width = min(9, n_frames if n_frames % 2 == 1 else n_frames - 1)
        delta = librosa.feature.delta(mfcc_no_c0, width=width)
        feats = np.vstack([mfcc_no_c0, delta])
    else:
        feats = mfcc_no_c0
    return np.nan_to_num(feats, nan=0.0, posinf=0.0, neginf=0.0)


@lru_cache(maxsize=TARGET_MFCC_CACHE_MAXSIZE)
def _load_target_acoustic_cached(
    real_path: str,
    mtime_ns: int,
    file_size: int,
) -> tuple[float, np.ndarray] | None:
    try:
        with tempfile.TemporaryDirectory() as td:
            target_wav = Path(td) / "target_16k.wav"
            target_samples, sr = decode_to_wav16k(Path(real_path), target_wav)
    except (subprocess.CalledProcessError, OSError, RuntimeError, sf.SoundFileError):
        return None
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


def compute_acoustic_metrics(
    user_samples: np.ndarray,
    user_voiced_sec: float,
    target_audio_path: Path,
    tmp_dir: Path,
) -> dict[str, Any] | None:
    try:
        real_path = os.path.realpath(target_audio_path)
        st = os.stat(real_path)
    except OSError:
        return None
    if not stat.S_ISREG(st.st_mode) or st.st_size == 0:
        return None
    cached = _load_target_acoustic_cached(real_path, st.st_mtime_ns, st.st_size)
    if cached is None:
        return None
    target_voiced_sec, t_feats = cached

    u_feats = extract_mfcc_features(user_samples, TARGET_SR)
    if u_feats is None:
        return None
    if u_feats.shape[0] != t_feats.shape[0] or u_feats.shape[1] < 2 or t_feats.shape[1] < 2:
        return None

    # Ensure zero-norm columns do not yield NaN cosine distances.
    u_norms = np.linalg.norm(u_feats, axis=0)
    u_feats = u_feats[:, u_norms > 1e-8]
    if u_feats.shape[1] < 2:
        return None

    dist_mat, wp = librosa.sequence.dtw(X=u_feats, Y=t_feats, metric="cosine")
    mean_cos_dist = float(dist_mat[-1, -1] / max(1, len(wp)))
    if not np.isfinite(mean_cos_dist):
        return None

    acoustic_score = int(round(max(0.0, min(100.0, (1.0 - mean_cos_dist / 0.65) * 100.0))))
    pace_ratio = round(user_voiced_sec / max(0.1, target_voiced_sec), 2)
    if pace_ratio < 0.78:
        pace_note = "Un poco rápido"
    elif pace_ratio > 1.35:
        pace_note = "Un poco lento (bien para empezar)"
    else:
        pace_note = "Ritmo natural"

    return {
        "acousticScorePct": acoustic_score,
        "userVoicedSec": round(user_voiced_sec, 2),
        "targetVoicedSec": round(target_voiced_sec, 2),
        "paceRatio": pace_ratio,
        "paceNoteEs": pace_note,
    }


def split_comparison_tokens(text: str) -> tuple[list[str], list[tuple[int, str]], list[str]]:
    display_words: list[str] = []
    sub_tokens: list[tuple[int, str]] = []
    sub_displays: list[str] = []
    for raw in text.split():
        disp = clean_display_word(raw)
        parts = [p for p in normalize_ru(disp).split() if p]
        if not parts:
            continue
        word_idx = len(display_words)
        display_words.append(disp)
        disp_parts = [p for p in disp.split("-") if normalize_ru(p)]
        for idx, norm_part in enumerate(parts):
            sub_tokens.append((word_idx, norm_part))
            sub_displays.append(disp_parts[idx] if idx < len(disp_parts) else norm_part)
    return display_words, sub_tokens, sub_displays


def score_asr(target_text_ru: str, heard_ru: str) -> tuple[int, list[dict[str, str]]]:
    target_displays, target_subs, _ = split_comparison_tokens(target_text_ru)
    _, heard_subs, heard_sub_displays = split_comparison_tokens(heard_ru)

    target_norm_parts = [norm for _, norm in target_subs]
    heard_norm_parts = [norm for _, norm in heard_subs]

    matcher = difflib.SequenceMatcher(None, target_norm_parts, heard_norm_parts)
    per_word: list[list[tuple[str, str | None]]] = [[] for _ in target_displays]

    for tag, i1, i2, j1, j2 in matcher.get_opcodes():
        if tag == "equal":
            for ti, hi in zip(range(i1, i2), range(j1, j2)):
                word_idx, _ = target_subs[ti]
                per_word[word_idx].append(("match", heard_sub_displays[hi]))
        elif tag == "replace":
            t_slice = list(range(i1, i2))
            h_slice = list(range(j1, j2))
            for k, ti in enumerate(t_slice):
                word_idx, t_norm = target_subs[ti]
                if k < len(h_slice):
                    hi = h_slice[k]
                    sim = difflib.SequenceMatcher(None, t_norm, heard_norm_parts[hi]).ratio()
                    status = "close" if sim >= 0.6 else "missing"
                    per_word[word_idx].append((status, heard_sub_displays[hi]))
                else:
                    per_word[word_idx].append(("missing", None))
        elif tag == "delete":
            for ti in range(i1, i2):
                word_idx, _ = target_subs[ti]
                per_word[word_idx].append(("missing", None))

    feedback: list[dict[str, str]] = []
    word_points = 0.0
    for word_idx, expected_word in enumerate(target_displays):
        sub_results = per_word[word_idx]
        statuses = [s for s, _ in sub_results]
        heard_parts = [h for _, h in sub_results if h]
        if statuses and all(s == "match" for s in statuses):
            status = "match"
            word_points += 1.0
        elif any(s in ("match", "close") for s in statuses):
            status = "close"
            word_points += 0.6
        else:
            status = "missing"

        entry: dict[str, str] = {"expected": expected_word, "status": status}
        if heard_parts:
            entry["heard"] = " ".join(heard_parts)
        feedback.append(entry)

    word_sim = word_points / max(1, len(target_displays))
    char_sim = difflib.SequenceMatcher(
        None, normalize_ru(target_text_ru), normalize_ru(heard_ru)
    ).ratio()
    asr_score = int(round(max(0.0, min(100.0, (0.65 * word_sim + 0.35 * char_sim) * 100.0))))
    return asr_score, feedback


def build_verdict_and_tip(
    score_pct: int,
    word_feedback: list[dict[str, str]],
    pace_note_es: str | None,
) -> tuple[str, str]:
    if score_pct >= 80:
        verdict = "¡Muy bien! Se entiende con claridad"
    elif score_pct >= 55:
        verdict = "Buen intento, ya se reconoce casi todo"
    else:
        verdict = "Sigue probando: escucha el audio objetivo y repite despacio"

    missing = [w["expected"] for w in word_feedback if w["status"] == "missing"]
    close = [w["expected"] for w in word_feedback if w["status"] == "close"]
    tips: list[str] = []
    if missing:
        tips.append(f"Refuerza: {', '.join(missing[:3])}")
    if close:
        tips.append(f"Afina el acento/vocales en: {', '.join(close[:3])}")
    if not tips:
        tips.append("Articulación y acento claros en toda la frase")
    if pace_note_es:
        tips.append(f"Ritmo: {pace_note_es.lower()}")
    return verdict, ". ".join(tips) + "."


class AsrBackend(Protocol):
    def transcribe_ru(self, samples: np.ndarray) -> str: ...


class TransformersWhisperBackend:
    def __init__(self) -> None:
        import torch
        from transformers import AutoModelForSpeechSeq2Seq, AutoProcessor
        from transformers.utils import logging as hf_logging

        self._torch = torch
        hf_logging.set_verbosity_error()
        HF_CACHE_DIR.mkdir(parents=True, exist_ok=True)
        self.device = "cuda" if torch.cuda.is_available() else "cpu"
        self.dtype = torch.float16 if self.device == "cuda" else torch.float32

        self.processor = AutoProcessor.from_pretrained(MODEL_ID, cache_dir=str(HF_CACHE_DIR))
        self.model = AutoModelForSpeechSeq2Seq.from_pretrained(
            MODEL_ID,
            cache_dir=str(HF_CACHE_DIR),
            dtype=self.dtype,
        )
        self.model.to(self.device)
        self.model.eval()

    def transcribe_ru(self, samples: np.ndarray) -> str:
        inputs = self.processor(samples, sampling_rate=TARGET_SR, return_tensors="pt")
        input_features = inputs.input_features.to(device=self.device, dtype=self.dtype)
        with self._torch.no_grad():
            generated_ids = self.model.generate(
                input_features=input_features,
                language="russian",
                task="transcribe",
            )
        return self.processor.batch_decode(generated_ids, skip_special_tokens=True)[0].strip()


class OnnxWhisperBackend:
    def __init__(self, quantization: str | None = None) -> None:
        import onnx_asr

        HF_CACHE_DIR.mkdir(parents=True, exist_ok=True)
        raw_quant = (quantization or os.environ.get("MORAY_ASR_QUANTIZATION") or "int8").strip().lower()
        if raw_quant in ("fp32", "none", ""):
            resolved_quant: str | None = None
        elif raw_quant == "int8":
            resolved_quant = "int8"
        else:
            raise ValueError(f"Unsupported ONNX quantization: {raw_quant}")

        self.quantization = resolved_quant or "fp32"
        self.model = onnx_asr.load_model(
            ONNX_MODEL_ID,
            quantization=resolved_quant,
            providers=["CPUExecutionProvider"],
        )

    def transcribe_ru(self, samples: np.ndarray) -> str:
        pcm = np.asarray(samples, dtype=np.float32).reshape(-1)
        return str(self.model.recognize(pcm, sample_rate=TARGET_SR, language="ru")).strip()


def resolve_asr_backend_name(requested: str | None = None) -> str:
    raw = (requested or os.environ.get("MORAY_ASR_BACKEND") or "auto").strip().lower()
    if raw == "auto":
        return "whisper-onnx" if importlib.util.find_spec("onnx_asr") is not None else "whisper-transformers"
    if raw in ("whisper-onnx", "whisper-transformers"):
        return raw
    raise ValueError(f"Unsupported ASR backend: {raw}")


class WhisperEvaluator:
    def __init__(self, backend: str | None = None, quantization: str | None = None) -> None:
        self.backend_name = resolve_asr_backend_name(backend)
        self.backend_impl: AsrBackend
        if self.backend_name == "whisper-onnx":
            self.backend_impl = OnnxWhisperBackend(quantization=quantization)
        else:
            self.backend_impl = TransformersWhisperBackend()

    def transcribe_ru(self, samples: np.ndarray) -> str:
        return self.backend_impl.transcribe_ru(samples)

    def evaluate(
        self,
        audio_path: Path,
        target_text_ru: str,
        target_audio_path: Path | None = None,
    ) -> dict[str, Any]:
        with tempfile.TemporaryDirectory() as td:
            tmp_dir = Path(td)
            user_wav = tmp_dir / "user_16k.wav"
            samples, sr = decode_to_wav16k(audio_path, user_wav)
            peak, voiced_sec = measure_speech_activity(samples, sr)
            if voiced_sec < 0.15 or peak < 0.008:
                return {
                    "ok": False,
                    "code": "no_speech",
                    "messageEs": "No se detectó voz clara. Acércate al micrófono e inténtalo de nuevo.",
                }

            heard_ru = self.transcribe_ru(samples)
            asr_score, word_feedback = score_asr(target_text_ru, heard_ru)

            acoustic_metrics: dict[str, Any] | None = None
            if target_audio_path and target_audio_path.exists():
                acoustic_metrics = compute_acoustic_metrics(
                    samples, voiced_sec, target_audio_path, tmp_dir
                )

            if acoustic_metrics is not None:
                score_pct = int(
                    round(0.75 * asr_score + 0.25 * acoustic_metrics["acousticScorePct"])
                )
            else:
                score_pct = asr_score

            if asr_score < 20:
                score_pct = min(score_pct, 35)

            pace_note = acoustic_metrics["paceNoteEs"] if acoustic_metrics else None
            verdict_es, tip_es = build_verdict_and_tip(score_pct, word_feedback, pace_note)

            result: dict[str, Any] = {
                "ok": True,
                "scorePct": score_pct,
                "asrScorePct": asr_score,
                "heardRu": heard_ru,
                "targetRu": target_text_ru,
                "wordFeedback": word_feedback,
                "verdictEs": verdict_es,
                "tipEs": tip_es,
                "userVoicedSec": round(voiced_sec, 2),
            }
            if acoustic_metrics is not None:
                result.update(acoustic_metrics)
            return result


def main() -> None:
    if hasattr(sys.stdin, "reconfigure"):
        sys.stdin.reconfigure(encoding="utf-8")
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    if hasattr(sys.stderr, "reconfigure"):
        sys.stderr.reconfigure(encoding="utf-8", errors="replace")

    parser = argparse.ArgumentParser(description="Evaluador local de pronunciación rusa (Whisper + MFCC-DTW).")
    parser.add_argument("--server", action="store_true", help="Modo servidor persistente JSON por stdin/stdout.")
    parser.add_argument(
        "--backend",
        choices=["auto", "whisper-onnx", "whisper-transformers"],
        default=None,
        help="Backend ASR (auto, whisper-onnx o whisper-transformers).",
    )
    parser.add_argument(
        "--quantization",
        choices=["int8", "fp32"],
        default=None,
        help="Cuantización ONNX (int8 o fp32).",
    )
    parser.add_argument("--audio", type=str, help="Ruta al archivo de audio grabado.")
    parser.add_argument("--target-text", type=str, help="Texto ruso objetivo.")
    parser.add_argument("--target-audio", type=str, default=None, help="Audio de referencia opcional.")
    args = parser.parse_args()

    real_stdout = sys.stdout
    sys.stdout = sys.stderr

    evaluator = WhisperEvaluator(backend=args.backend, quantization=args.quantization)

    if args.server:
        for raw_line in sys.stdin:
            line = raw_line.strip()
            if not line:
                continue
            try:
                req = json.loads(line)
                audio_path = Path(req["audioPath"])
                target_text = str(req["targetTextRu"])
                t_audio = req.get("targetAudioPath")
                target_audio_path = Path(t_audio) if t_audio else None
                res = evaluator.evaluate(audio_path, target_text, target_audio_path)
            except Exception as exc:
                res = {
                    "ok": False,
                    "code": "eval_error",
                    "messageEs": f"No se pudo evaluar el audio: {exc}",
                }
            real_stdout.write(json.dumps(res, ensure_ascii=True) + "\n")
            real_stdout.flush()
        return

    if not args.audio or not args.target_text:
        parser.error("En modo CLI son obligatorios --audio y --target-text.")

    target_audio = Path(args.target_audio) if args.target_audio else None
    res = evaluator.evaluate(Path(args.audio), args.target_text, target_audio)
    real_stdout.write(json.dumps(res, ensure_ascii=False, indent=2) + "\n")
    real_stdout.flush()


if __name__ == "__main__":
    main()
