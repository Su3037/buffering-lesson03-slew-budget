"""Checker for the Buffer Insertion Lesson 03 Python practice.

  python3 check.py                                        # checks slew_starter.py
  python3 check.py --module reference/slew_reference.py   # checks the reference

Exit code 0 only when every case passes. Expected values in fixtures/cases.json were computed by the
lesson's independent JavaScript model (site/js/domain.js) and checked by hand for the teacher's net.
Floating-point values are compared with a relative and absolute tolerance of 1e-9; verdicts exactly.
"""
from __future__ import annotations

import argparse
import importlib.util
import json
import math
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent


def load(path: Path):
    spec = importlib.util.spec_from_file_location("student_slew", path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def same(got, exp):
    if isinstance(exp, bool) or exp is None:
        return got is exp or got == exp and type(got) is bool
    if isinstance(exp, (int, float)):
        return isinstance(got, (int, float)) and not isinstance(got, bool) and math.isclose(got, exp, rel_tol=1e-9, abs_tol=1e-9)
    if isinstance(exp, list):
        return isinstance(got, (list, tuple)) and len(got) == len(exp) and all(same(g, e) for g, e in zip(got, exp))
    if isinstance(exp, dict):
        return isinstance(got, dict) and all(k in got and same(got[k], v) for k, v in exp.items())
    return got == exp


def run_case(mod, case, data):
    fn, exp = case["fn"], case.get("expect")
    args = [data["nets"][case["net"]]] if "net" in case else case.get("args", [])
    try:
        if case.get("raises"):
            try:
                getattr(mod, fn)(*args)
            except NotImplementedError:
                raise
            except ValueError:
                return True, "ValueError raised as expected"
            except Exception as e:  # noqa: BLE001
                return False, f"expected ValueError, got {type(e).__name__}: {e}"
            return False, "expected ValueError, nothing was raised"
        got = getattr(mod, fn)(*args)
        if isinstance(got, tuple):
            got = list(got)
        ok = same(got, exp)
        return ok, ("ok" if ok else f"got {got!r}, expected {exp!r}")
    except NotImplementedError:
        return False, "not implemented yet"
    except Exception as e:  # noqa: BLE001
        return False, f"{type(e).__name__}: {e}"


def main(argv=None):
    ap = argparse.ArgumentParser()
    ap.add_argument("--module", default=str(HERE / "slew_starter.py"))
    args = ap.parse_args(argv)
    mod = load(Path(args.module))
    data = json.loads((HERE / "fixtures/cases.json").read_text(encoding="utf-8"))
    ok_all = True
    for case in data["cases"]:
        ok, info = run_case(mod, case, data)
        ok_all &= ok
        tag = "PASS" if ok else ("TODO" if info == "not implemented yet" else "FAIL")
        print(f"{tag}  {case['name']}" + ("" if ok else f"  ({info})"))
    print("All tests passed." if ok_all else "Some tests did not pass.")
    return 0 if ok_all else 1


if __name__ == "__main__":
    sys.exit(main())
