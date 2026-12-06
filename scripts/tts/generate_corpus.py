import argparse
import json
import tempfile
from pathlib import Path

from f5_tts.api import F5TTS

from generate_samples import ensure_model_files, load_preprocessed_voice, synthesize_with_qa, to_f5_stress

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
    needed_voices = {"primary"} | {item.get("voice", "primary") for item in pending}
    voices: dict[str, tuple[Path, str, float]] = {}
    for key in sorted(needed_voices):
        try:
            voices[key] = load_preprocessed_voice(key)
        except (KeyError, FileNotFoundError):
            if key == "primary":
                raise

    tts = F5TTS(
        model="F5TTS_v1_Base",
        ckpt_file=ckpt_path,
        vocab_file=vocab_path,
        device="cuda",
    )

    passed_count = 0
    failed_ids: list[str] = []
    with tempfile.TemporaryDirectory() as tmp_dir:
        tmp_path = Path(tmp_dir)
        for idx, item in enumerate(pending, start=1):
            f5_text = item.get("f5_text") or to_f5_stress(item["text_ru"])
            voice_key = item.get("voice", "primary")
            ref_wav, ref_text, ref_sec = voices.get(voice_key, voices["primary"])
            out_mp3 = CORPUS_DIR / f"{item['id']}.mp3"
            metrics, ok = synthesize_with_qa(
                tts,
                ref_wav,
                ref_text,
                ref_sec,
                f5_text,
                out_mp3,
                tmp_path,
                item["id"],
            )
            if ok:
                passed_count += 1
            else:
                failed_ids.append(item["id"])
            print(
                f"[{idx}/{len(pending)}] ({voice_key}) {item['id']} "
                f"dur={metrics['dur']:.2f}s voiced={metrics['voiced_sec']:.2f}s qa={ok} -> {f5_text}"
            )

    print(
        f"Completados {len(pending)} clips en {CORPUS_DIR} | "
        f"QA OK: {passed_count}/{len(pending)}"
        + (f" | Alertas: {', '.join(failed_ids)}" if failed_ids else "")
    )


if __name__ == "__main__":
    main()
