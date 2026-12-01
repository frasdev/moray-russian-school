import argparse
import json
import tempfile
from pathlib import Path

from f5_tts.api import F5TTS

from generate_samples import ensure_model_files, load_reference_voice, to_f5_stress, wav_to_mp3

ROOT = Path(__file__).resolve().parents[2]
MANIFEST_PATH = ROOT / "scripts" / "tts" / "corpus_manifest.json"
CORPUS_DIR = ROOT / "public" / "audio" / "corpus"


def main() -> None:
    parser = argparse.ArgumentParser(description="Genera todo el corpus de audio en MP3 locales.")
    parser.add_argument("--force", action="store_true", help="Regenera clips aunque ya existan.")
    args = parser.parse_args()

    if not MANIFEST_PATH.exists():
        raise FileNotFoundError(f"Falta {MANIFEST_PATH}")

    entries = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    pending = [
        item
        for item in entries
        if args.force or not (CORPUS_DIR / f"{item['id']}.mp3").exists()
    ]
    if not pending:
        print("Todos los clips del corpus ya están cacheados.")
        return

    ckpt_path, vocab_path = ensure_model_files()
    ref_wav, ref_text = load_reference_voice()

    tts = F5TTS(
        model="F5TTS_v1_Base",
        ckpt_file=ckpt_path,
        vocab_file=vocab_path,
        device="cuda",
    )

    with tempfile.TemporaryDirectory() as tmp_dir:
        for idx, item in enumerate(pending, start=1):
            f5_text = item.get("f5_text") or to_f5_stress(item["text_ru"])
            tmp_wav = Path(tmp_dir) / f"{item['id']}.wav"
            out_mp3 = CORPUS_DIR / f"{item['id']}.mp3"
            print(f"[{idx}/{len(pending)}] {item['id']} -> {f5_text}")
            tts.infer(
                ref_file=str(ref_wav),
                ref_text=ref_text,
                gen_text=f5_text,
                nfe_step=32,
                speed=0.95,
                remove_silence=True,
                file_wave=str(tmp_wav),
                seed=42,
            )
            wav_to_mp3(tmp_wav, out_mp3)

    print(f"Completados {len(pending)} clips en {CORPUS_DIR}")


if __name__ == "__main__":
    main()
