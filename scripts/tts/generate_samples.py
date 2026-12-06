import json
import re
import subprocess
import tempfile
from pathlib import Path

import numpy as np
import soundfile as sf
import torch
import torchaudio
from f5_tts.api import F5TTS
from f5_tts.infer.utils_infer import preprocess_ref_audio_text
from huggingface_hub import hf_hub_download


def _load_audio_soundfile(uri, *_args, **_kwargs):
    data, sr = sf.read(str(uri), dtype="float32", always_2d=True)
    return torch.from_numpy(data.T), int(sr)


# torchaudio 2.11 usa torchcodec por defecto en Windows y requiere DLLs compartidas de FFmpeg.
torchaudio.load = _load_audio_soundfile

ROOT = Path(__file__).resolve().parents[2]
MODELS_DIR = ROOT / "scripts" / "tts" / "models"
VOICES_DIR = ROOT / "scripts" / "tts" / "voices"
SAMPLES_DIR = ROOT / "public" / "audio" / "samples"

REPO_ID = "Misha24-10/F5-TTS_RUSSIAN"
CKPT_FILENAME = "F5TTS_v1_Base_v2/model_last_inference.safetensors"
VOCAB_FILENAME = "F5TTS_v1_Base/vocab.txt"

SAMPLES = [
    {
        "id": "sample-01-akanye",
        "text_ru": "У́тром я пью ко́фе с молоко́м и чита́ю но́вую кни́гу.",
        "f5_text": "+Утром я пью к+офе с молок+ом и чит+аю н+овую кн+игу.",
    },
    {
        "id": "sample-02-homograph",
        "text_ru": "Ста́рый за́мок стои́т на горе́, а на двери́ виси́т большо́й замо́к.",
        "f5_text": "Ст+арый з+амок сто+ит на гор+е, а на двер+и вис+ит больш+ой зам+ок.",
    },
    {
        "id": "sample-03-ovs",
        "text_ru": "Э́ту интере́сную кни́гу вчера́ купи́л мой брат в Москве́.",
        "f5_text": "+Эту интер+есную кн+игу вчер+а куп+ил мой брат в Москв+е.",
    },
]


def to_f5_stress(text: str) -> str:
    return re.sub(r"([аеиоуыэюяАЕИОУЫЭЮЯ])\u0301", r"+\1", text).replace("\u0301", "")


def ensure_model_files() -> tuple[str, str]:
    MODELS_DIR.mkdir(parents=True, exist_ok=True)
    ckpt_path = hf_hub_download(
        repo_id=REPO_ID,
        filename=CKPT_FILENAME,
        local_dir=str(MODELS_DIR),
    )
    vocab_path = hf_hub_download(
        repo_id=REPO_ID,
        filename=VOCAB_FILENAME,
        local_dir=str(MODELS_DIR),
    )
    return ckpt_path, vocab_path


def load_reference_voice(voice_key: str = "primary") -> tuple[Path, str]:
    meta_path = VOICES_DIR / "voices_meta.json"
    if not meta_path.exists():
        raise FileNotFoundError(f"Falta {meta_path} con la referencia de voz nativa.")
    meta = json.loads(meta_path.read_text(encoding="utf-8"))
    if voice_key not in meta:
        raise KeyError(f"Falta la clave de voz '{voice_key}' en {meta_path}")
    voice = meta[voice_key]
    wav_path = VOICES_DIR / voice["file"]
    if not wav_path.exists():
        raise FileNotFoundError(f"Falta el WAV de referencia: {wav_path}")
    return wav_path, voice["ref_text_f5"]


def wav_to_mp3(wav_path: Path, mp3_path: Path) -> None:
    mp3_path.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-loglevel",
            "error",
            "-i",
            str(wav_path),
            "-codec:a",
            "libmp3lame",
            "-b:a",
            "128k",
            str(mp3_path),
        ],
        check=True,
    )


def estimate_gen_sec(f5_text: str) -> float:
    clean = f5_text.replace("+", "").strip()
    letters = len(re.sub(r"[^а-яА-ЯёЁ]", "", clean))
    words = len([w for w in re.split(r"[\s,/]+", clean) if re.search(r"[а-яА-ЯёЁ]", w)])
    if words <= 1:
        return max(1.15, 0.58 + letters * 0.125)
    if words <= 3:
        return max(1.50, 0.65 + len(clean) / 10.5)
    return 0.75 + len(clean) / 11.5


def load_preprocessed_voice(voice_key: str = "primary") -> tuple[Path, str, float]:
    wav_path, ref_text = load_reference_voice(voice_key)
    proc_wav, _ = preprocess_ref_audio_text(
        str(wav_path),
        ref_text,
        show_info=lambda *_args, **_kwargs: None,
    )
    data, sr = sf.read(proc_wav, dtype="float32")
    return wav_path, ref_text, float(len(data) / sr)


def postprocess_wav(wav: np.ndarray, sr: int) -> tuple[np.ndarray, dict[str, float]]:
    samples = np.asarray(wav, dtype=np.float32).reshape(-1)
    if len(samples) == 0:
        return samples, {"peak": 0.0, "voiced_sec": 0.0, "raw_tail_rms": 0.0, "dur": 0.0}

    tail_len = min(len(samples), max(1, int(sr * 0.02)))
    raw_tail_rms = float(np.sqrt(np.mean(samples[-tail_len:] ** 2)))
    peak = float(np.max(np.abs(samples)))

    win = max(1, int(sr * 0.01))
    n_win = len(samples) // win
    if n_win == 0:
        return samples, {"peak": peak, "voiced_sec": 0.0, "raw_tail_rms": raw_tail_rms, "dur": len(samples) / sr}

    frames = samples[: n_win * win].reshape(n_win, win)
    energies = np.sqrt(np.mean(frames ** 2, axis=1))
    thr = max(0.004, peak * 0.025)
    voiced = energies > thr
    voiced_idx = np.where(voiced)[0]
    voiced_sec = float(np.sum(voiced) * 0.01)

    if len(voiced_idx) == 0:
        return samples, {"peak": peak, "voiced_sec": 0.0, "raw_tail_rms": raw_tail_rms, "dur": len(samples) / sr}

    voiced_rms = float(np.sqrt(np.mean(energies[voiced_idx] ** 2)))
    start_sample = max(0, int(voiced_idx[0]) * win - int(sr * 0.06))
    end_sample = min(len(samples), int(voiced_idx[-1] + 1) * win + int(sr * 0.15))
    trimmed = samples[start_sample:end_sample].copy()

    if voiced_rms > 1e-6:
        gain = 0.14 / voiced_rms
        trimmed_peak = float(np.max(np.abs(trimmed)))
        if trimmed_peak * gain > 0.90:
            gain = 0.90 / trimmed_peak
        trimmed *= gain

    fade_in = min(len(trimmed) // 4, int(sr * 0.01))
    fade_out = min(len(trimmed) // 4, int(sr * 0.02))
    if fade_in > 1:
        trimmed[:fade_in] *= np.linspace(0.0, 1.0, fade_in, dtype=np.float32)
    if fade_out > 1:
        trimmed[-fade_out:] *= np.linspace(1.0, 0.0, fade_out, dtype=np.float32)

    final_peak = float(np.max(np.abs(trimmed)))
    return trimmed, {
        "peak": final_peak,
        "voiced_sec": voiced_sec,
        "raw_tail_rms": raw_tail_rms,
        "dur": float(len(trimmed) / sr),
    }


def synthesize_with_qa(
    tts: F5TTS,
    ref_wav: Path,
    ref_text: str,
    ref_sec: float,
    f5_text: str,
    out_mp3: Path,
    tmp_dir: Path,
    clip_id: str,
) -> tuple[dict[str, float], bool]:
    best_wav: np.ndarray | None = None
    best_sr = 24000
    best_metrics: dict[str, float] = {"peak": 0.0, "voiced_sec": 0.0, "raw_tail_rms": 1.0, "dur": 0.0}
    passed = False

    for attempt in range(3):
        gen_sec = estimate_gen_sec(f5_text) + attempt * 0.35
        fix_duration = ref_sec + gen_sec
        wav, sr, _ = tts.infer(
            ref_file=str(ref_wav),
            ref_text=ref_text,
            gen_text=f5_text,
            nfe_step=32,
            speed=0.9,
            fix_duration=fix_duration,
            remove_silence=False,
            seed=42 + attempt,
            show_info=lambda *_args, **_kwargs: None,
        )
        clean_wav, metrics = postprocess_wav(np.asarray(wav, dtype=np.float32), int(sr))
        best_wav, best_sr, best_metrics = clean_wav, int(sr), metrics
        passed = (
            metrics["peak"] >= 0.15
            and metrics["voiced_sec"] >= 0.20
            and metrics["raw_tail_rms"] <= 0.035
        )
        if passed:
            break
        print(
            f"  [reintento {attempt + 1}/3] {clip_id}: peak={metrics['peak']:.3f} "
            f"voiced={metrics['voiced_sec']:.2f}s raw_tail={metrics['raw_tail_rms']:.3f}"
        )

    if not passed:
        print(
            f"  [WARN QA] {clip_id} final: peak={best_metrics['peak']:.3f} "
            f"voiced={best_metrics['voiced_sec']:.2f}s raw_tail={best_metrics['raw_tail_rms']:.3f}"
        )

    tmp_wav = tmp_dir / f"{clip_id}.wav"
    assert best_wav is not None
    sf.write(str(tmp_wav), best_wav, best_sr)
    wav_to_mp3(tmp_wav, out_mp3)
    return best_metrics, passed


def main() -> None:
    ckpt_path, vocab_path = ensure_model_files()
    ref_wav, ref_text, ref_sec = load_preprocessed_voice("primary")

    print(f"Cargando F5-TTS-Russian desde {ckpt_path}...")
    tts = F5TTS(
        model="F5TTS_v1_Base",
        ckpt_file=ckpt_path,
        vocab_file=vocab_path,
        device="cuda",
    )

    with tempfile.TemporaryDirectory() as tmp_dir:
        tmp_path = Path(tmp_dir)
        for item in SAMPLES:
            out_mp3 = SAMPLES_DIR / f"{item['id']}.mp3"
            print(f"Sintetizando {item['id']}: {item['f5_text']}")
            metrics, ok = synthesize_with_qa(
                tts,
                ref_wav,
                ref_text,
                ref_sec,
                item["f5_text"],
                out_mp3,
                tmp_path,
                item["id"],
            )
            print(f"OK ({metrics['dur']:.2f}s, qa={ok}) -> {out_mp3}")


if __name__ == "__main__":
    main()
