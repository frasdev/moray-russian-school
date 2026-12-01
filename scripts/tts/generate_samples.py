import json
import re
import subprocess
import tempfile
from pathlib import Path

import soundfile as sf
import torch
import torchaudio
from f5_tts.api import F5TTS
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


def load_reference_voice() -> tuple[Path, str]:
    meta_path = VOICES_DIR / "voices_meta.json"
    if not meta_path.exists():
        raise FileNotFoundError(f"Falta {meta_path} con la referencia de voz nativa.")
    meta = json.loads(meta_path.read_text(encoding="utf-8"))
    primary = meta["primary"]
    wav_path = VOICES_DIR / primary["file"]
    if not wav_path.exists():
        raise FileNotFoundError(f"Falta el WAV de referencia: {wav_path}")
    return wav_path, primary["ref_text_f5"]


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


def main() -> None:
    ckpt_path, vocab_path = ensure_model_files()
    ref_wav, ref_text = load_reference_voice()

    print(f"Cargando F5-TTS-Russian desde {ckpt_path}...")
    tts = F5TTS(
        model="F5TTS_v1_Base",
        ckpt_file=ckpt_path,
        vocab_file=vocab_path,
        device="cuda",
    )

    with tempfile.TemporaryDirectory() as tmp_dir:
        for item in SAMPLES:
            tmp_wav = Path(tmp_dir) / f"{item['id']}.wav"
            out_mp3 = SAMPLES_DIR / f"{item['id']}.mp3"
            print(f"Sintetizando {item['id']}: {item['f5_text']}")
            tts.infer(
                ref_file=str(ref_wav),
                ref_text=ref_text,
                gen_text=item["f5_text"],
                nfe_step=32,
                speed=0.95,
                remove_silence=True,
                file_wave=str(tmp_wav),
                seed=42,
            )
            wav_to_mp3(tmp_wav, out_mp3)
            print(f"OK -> {out_mp3}")


if __name__ == "__main__":
    main()
