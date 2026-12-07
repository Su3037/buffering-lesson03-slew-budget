"""The Python practice: the reference passes every case; the untouched starter passes none; cases are in sync."""
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PY = ROOT / "exercises/python"


def run(*args):
    return subprocess.run([sys.executable, "check.py", *args], cwd=PY, capture_output=True, text=True)


def test_reference_passes():
    r = run("--module", "reference/slew_reference.py")
    assert r.returncode == 0, r.stdout + r.stderr
    assert "All tests passed." in r.stdout


def test_starter_is_all_todo():
    r = run()
    assert r.returncode == 1
    assert "PASS" not in r.stdout
    assert r.stdout.count("TODO") == len(json.loads((PY / "fixtures/cases.json").read_text())["cases"])


def test_browser_bundle_matches_sources():
    ex = json.loads((ROOT / "site/python-lab/exercise.json").read_text())
    assert ex["starter"] == (PY / "slew_starter.py").read_text()
    assert ex["reference"] == (PY / "reference/slew_reference.py").read_text()
    assert ex["fixtures"] == json.loads((PY / "fixtures/cases.json").read_text())


def test_hand_goldens():
    data = json.loads((PY / "fixtures/cases.json").read_text())
    by = {c["name"]: c["expect"] for c in data["cases"]}
    assert [round(r["slew"], 9) for r in by["analyse · teacher"]] == [44, 99, 95.04]
    assert [r["pass"] for r in by["analyse · teacher"]] == [False, False, False]
    assert by["slew_ok · exactly equal passes"] is True
    assert by["slew_ok · 1e-6 over fails"] is False
    assert abs(by["analyse · transfer"][0]["slew"] - 30.8) < 1e-9


def _mutant(tmp_path, old, new):
    src = (PY / "reference/slew_reference.py").read_text()
    assert old in src
    f = tmp_path / "mutant.py"
    f.write_text(src.replace(old, new))
    return run("--module", str(f))


def test_reversed_comparison_fails_and_says_why(tmp_path):
    r = _mutant(tmp_path, "return slew <= limit + tol", "return slew >= limit - tol")
    assert r.returncode == 1 and "FAIL  slew_ok · well under" in r.stdout and "expected True" in r.stdout


def test_missing_load_fails_and_says_why(tmp_path):
    r = _mutant(tmp_path, 'Ct = Cw + e["cload"]', "Ct = Cw")
    assert r.returncode == 1 and "FAIL  analyse · teacher" in r.stdout and "C_total" in r.stdout
