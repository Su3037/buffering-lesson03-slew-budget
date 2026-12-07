"""Reference solution for the slew-budget practice (MIT). Independent of the page's JavaScript."""
from __future__ import annotations

import math

TOL = 1e-9


def manhattan(a, b):
    return abs(b["x"] - a["x"]) + abs(b["y"] - a["y"])


def wire_rc(L, r, c):
    return r * L, c * L


def estimate_slew(R, C_total, k=2.2):
    return k * R * C_total


def slew_ok(slew, limit, tol=TOL):
    return slew <= limit + tol


def _finite(v):
    return isinstance(v, (int, float)) and not isinstance(v, bool) and math.isfinite(v)


def analyse(net):
    p = net.get("params", {})
    for key in ("r", "c", "limit"):
        if not _finite(p.get(key)) or p[key] < 0:
            raise ValueError(f"bad parameter {key}")
    if not _finite(p.get("k")) or p["k"] <= 0:
        raise ValueError("bad parameter k")
    pos = {}
    for n in net["nodes"]:
        if n["id"] in pos:
            raise ValueError(f"duplicate node {n['id']}")
        if not (_finite(n["x"]) and _finite(n["y"])):
            raise ValueError(f"non-finite node {n['id']}")
        pos[n["id"]] = n
    rows = []
    for e in net["edges"]:
        if e["a"] not in pos or e["b"] not in pos:
            raise ValueError(f"edge {e['id']} has a missing endpoint")
        if not _finite(e.get("cload")) or e["cload"] < 0:
            raise ValueError(f"edge {e['id']} has a bad C_load")
        L = manhattan(pos[e["a"]], pos[e["b"]])
        R, Cw = wire_rc(L, p["r"], p["c"])
        Ct = Cw + e["cload"]
        slew = estimate_slew(R, Ct, p["k"])
        rows.append({"id": e["id"], "L": L, "R": R, "C_wire": Cw, "C_total": Ct, "slew": slew,
                     "margin": p["limit"] - slew, "pass": slew_ok(slew, p["limit"])})
    return rows
