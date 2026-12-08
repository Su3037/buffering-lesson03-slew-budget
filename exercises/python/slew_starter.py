"""Buffer Insertion Lesson 03 · slew budget · Python practice.

Fill in every TODO, then run:  python3 check.py

A net is a dict:
    {"params": {"r": 1.0, "c": 1.0, "k": 2.2, "limit": 8.0},
     "nodes": [{"id": "D", "x": 1, "y": 4}, ...],
     "edges": [{"id": "e0", "a": "D", "b": "S0", "cload": 1.0}, ...]}

Model (the same one the page, the lab and the films use):
    L = |dx| + |dy|      R = r * L      C_wire = c * L      C_total = C_wire + C_load
    slew = k * R * C_total      margin = limit - slew      pass  <=>  slew <= limit + tol (tol = 1e-9)
"""
from __future__ import annotations

TOL = 1e-9


def manhattan(a: dict, b: dict) -> float:
    """Manhattan length between two nodes {"x": .., "y": ..}: |dx| + |dy|."""
    raise NotImplementedError  # TODO


def wire_rc(L: float, r: float, c: float) -> tuple[float, float]:
    """Return (R, C_wire) of a wire of length L with resistance r and capacitance c per unit length."""
    raise NotImplementedError  # TODO


def estimate_slew(R: float, C_total: float, k: float = 2.2) -> float:
    """The simplified estimate k * R * C_total."""
    raise NotImplementedError  # TODO


def slew_ok(slew: float, limit: float, tol: float = TOL) -> bool:
    """True when slew <= limit, allowing an absolute rounding tolerance tol. Exactly equal passes."""
    raise NotImplementedError  # TODO


def analyse(net: dict) -> list[dict]:
    """One row per edge, in the given edge order:
        {"id", "L", "R", "C_wire", "C_total", "slew", "margin", "pass"}
    Raise ValueError for bad data: a missing endpoint, a negative or non-finite C_load,
    a negative r / c / limit, or k <= 0. Do not round anything.
    """
    raise NotImplementedError  # TODO


if __name__ == "__main__":
    unit = {"params": {"r": 1, "c": 1, "k": 2.2, "limit": 8},
            "nodes": [{"id": "D", "x": 1, "y": 1}, {"id": "S", "x": 2, "y": 1}],
            "edges": [{"id": "w", "a": "D", "b": "S", "cload": 1}]}
    for row in analyse(unit):
        print(row)
