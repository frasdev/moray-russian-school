import ast
import importlib.abc
import importlib.util
import os
import shutil
import sys
import tempfile
import unittest
from pathlib import Path

import librosa
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts" / "tts"))

import eval_pronunciation as ep  # noqa: E402


CORPUS_DIR = ROOT / "public" / "audio" / "corpus"
TEN_CLIPS = [
    "conv-u1-d1.mp3",
    "conv-u1-d2.mp3",
    "conv-u1-d3.mp3",
    "conv-u1-c1.mp3",
    "conv-u1-c2.mp3",
    "conv-u2-d1.mp3",
    "conv-u2-c1.mp3",
    "conv-tile-01.mp3",
    "cyr-mama.mp3",
    "cyr-kto.mp3",
]


def uncached_compute_acoustic_metrics(
    user_samples: np.ndarray,
    user_voiced_sec: float,
    target_audio_path: Path,
    tmp_dir: Path,
):
    target_wav = tmp_dir / "target_16k.wav"
    target_samples, sr = ep.decode_to_wav16k(target_audio_path, target_wav)
    _, target_voiced_sec = ep.measure_speech_activity(target_samples, sr)
    if target_voiced_sec <= 0.05:
        return None
    u_feats = ep.extract_mfcc_features(user_samples, ep.TARGET_SR)
    t_feats = ep.extract_mfcc_features(target_samples, sr)
    if u_feats is None or t_feats is None:
        return None
    if u_feats.shape[0] != t_feats.shape[0] or u_feats.shape[1] < 2 or t_feats.shape[1] < 2:
        return None
    u_norms = np.linalg.norm(u_feats, axis=0)
    t_norms = np.linalg.norm(t_feats, axis=0)
    u_feats = u_feats[:, u_norms > 1e-8]
    t_feats = t_feats[:, t_norms > 1e-8]
    if u_feats.shape[1] < 2 or t_feats.shape[1] < 2:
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


class _TorchImportBlocker(importlib.abc.MetaPathFinder):
    def find_spec(self, fullname, path=None, target=None):
        if fullname == "torch" or fullname.startswith("torch."):
            raise AssertionError(f"Unexpected torch import attempted: {fullname}")
        return None


class TestEvalPronunciation(unittest.TestCase):
    def test_zero_pytorch_ast_and_onnx_eval_with_import_blocker(self) -> None:
        source = (ROOT / "scripts" / "tts" / "eval_pronunciation.py").read_text(encoding="utf-8")
        tree = ast.parse(source)
        for node in tree.body:
            if isinstance(node, ast.Import):
                for alias in node.names:
                    self.assertFalse(
                        alias.name == "torch" or alias.name.startswith("torch."),
                        f"Top-level import of {alias.name} found",
                    )
            elif isinstance(node, ast.ImportFrom):
                mod = node.module or ""
                self.assertFalse(
                    mod == "torch" or mod.startswith("torch."),
                    f"Top-level from-import of {mod} found",
                )

        self.assertNotIn("torch", sys.modules)
        self.assertEqual(str(ep.HF_CACHE_DIR), os.environ.get("HF_HUB_CACHE"))
        if importlib.util.find_spec("onnx_asr") is not None:
            blocker = _TorchImportBlocker()
            sys.meta_path.insert(0, blocker)
            try:
                evaluator = ep.WhisperEvaluator(backend="whisper-onnx")
                res = evaluator.evaluate(
                    CORPUS_DIR / "conv-u1-d1.mp3",
                    "Здра́вствуйте! Меня́ зову́т А́нна. Как ва́ши дела́?",
                    CORPUS_DIR / "conv-u1-d1.mp3",
                )
                self.assertTrue(res["ok"])
                self.assertNotIn("torch", sys.modules)
            finally:
                if blocker in sys.meta_path:
                    sys.meta_path.remove(blocker)

    def test_target_mfcc_cache_exact_parity_and_hits(self) -> None:
        ep._load_target_acoustic_cached.cache_clear()
        with tempfile.TemporaryDirectory() as td:
            tmp_dir = Path(td)
            user_samples, sr = ep.decode_to_wav16k(
                CORPUS_DIR / "conv-u1-d1.mp3", tmp_dir / "user_16k.wav"
            )
            _, user_voiced_sec = ep.measure_speech_activity(user_samples, sr)

            first_pass = []
            for clip in TEN_CLIPS:
                target_path = CORPUS_DIR / clip
                expected = uncached_compute_acoustic_metrics(
                    user_samples, user_voiced_sec, target_path, tmp_dir
                )
                actual = ep.compute_acoustic_metrics(
                    user_samples, user_voiced_sec, target_path, tmp_dir
                )
                self.assertEqual(actual, expected, f"Parity mismatch on {clip}")
                first_pass.append(actual)

            info_after_first = ep._load_target_acoustic_cached.cache_info()
            self.assertEqual(info_after_first.misses, len(TEN_CLIPS))
            self.assertEqual(info_after_first.hits, 0)

            for idx, clip in enumerate(TEN_CLIPS):
                actual = ep.compute_acoustic_metrics(
                    user_samples, user_voiced_sec, CORPUS_DIR / clip, tmp_dir
                )
                self.assertEqual(actual, first_pass[idx])

            info_after_second = ep._load_target_acoustic_cached.cache_info()
            self.assertEqual(info_after_second.hits, len(TEN_CLIPS))
            self.assertEqual(info_after_second.misses, len(TEN_CLIPS))

    def test_cached_features_immutable(self) -> None:
        ep._load_target_acoustic_cached.cache_clear()
        target_path = CORPUS_DIR / "conv-u1-d1.mp3"
        real_path = os.path.realpath(target_path)
        st = os.stat(real_path)
        cached = ep._load_target_acoustic_cached(real_path, st.st_mtime_ns, st.st_size)
        self.assertIsNotNone(cached)
        assert cached is not None
        _, t_feats = cached
        self.assertFalse(t_feats.flags.writeable)
        with self.assertRaises(ValueError):
            t_feats[0, 0] = 0.0

    def test_cache_invalidation_on_mtime_and_size_change(self) -> None:
        ep._load_target_acoustic_cached.cache_clear()
        with tempfile.TemporaryDirectory() as td:
            tmp_dir = Path(td)
            sample_copy = tmp_dir / "sample.mp3"
            shutil.copy2(CORPUS_DIR / "conv-u1-d1.mp3", sample_copy)
            user_samples, sr = ep.decode_to_wav16k(
                CORPUS_DIR / "conv-u1-d1.mp3", tmp_dir / "user_16k.wav"
            )
            _, user_voiced_sec = ep.measure_speech_activity(user_samples, sr)

            ep.compute_acoustic_metrics(user_samples, user_voiced_sec, sample_copy, tmp_dir)
            ep.compute_acoustic_metrics(user_samples, user_voiced_sec, sample_copy, tmp_dir)
            info = ep._load_target_acoustic_cached.cache_info()
            self.assertEqual((info.misses, info.hits), (1, 1))

            st = os.stat(sample_copy)
            os.utime(sample_copy, ns=(st.st_atime_ns, st.st_mtime_ns + 1_000_000))
            ep.compute_acoustic_metrics(user_samples, user_voiced_sec, sample_copy, tmp_dir)
            info = ep._load_target_acoustic_cached.cache_info()
            self.assertEqual((info.misses, info.hits), (2, 1))

            shutil.copy2(CORPUS_DIR / "conv-u1-d2.mp3", sample_copy)
            res = ep.compute_acoustic_metrics(user_samples, user_voiced_sec, sample_copy, tmp_dir)
            self.assertIsNotNone(res)
            info = ep._load_target_acoustic_cached.cache_info()
            self.assertEqual((info.misses, info.hits), (3, 1))

    def test_missing_target_returns_none(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            tmp_dir = Path(td)
            samples = np.zeros(16000, dtype=np.float32)
            res = ep.compute_acoustic_metrics(
                samples, 0.5, tmp_dir / "does-not-exist.mp3", tmp_dir
            )
            self.assertIsNone(res)

    def test_invalid_targets_return_none_safely(self) -> None:
        with tempfile.TemporaryDirectory() as td:
            tmp_dir = Path(td)
            samples = np.zeros(16000, dtype=np.float32)

            empty_file = tmp_dir / "empty.mp3"
            empty_file.write_bytes(b"")
            self.assertIsNone(
                ep.compute_acoustic_metrics(samples, 0.5, empty_file, tmp_dir)
            )

            corrupt_file = tmp_dir / "corrupt.mp3"
            corrupt_file.write_bytes(b"not-a-valid-mp3-stream-1234567890")
            self.assertIsNone(
                ep.compute_acoustic_metrics(samples, 0.5, corrupt_file, tmp_dir)
            )

            subdir = tmp_dir / "folder.mp3"
            subdir.mkdir()
            self.assertIsNone(
                ep.compute_acoustic_metrics(samples, 0.5, subdir, tmp_dir)
            )

    def test_invalid_asr_backend_raises_value_error(self) -> None:
        with self.assertRaises(ValueError):
            ep.resolve_asr_backend_name("invalid-backend")


if __name__ == "__main__":
    unittest.main()
