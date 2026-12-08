"""Bundle the Python practice for the in-browser interpreter (site/python-lab/exercise.json)."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
EXERCISE = ROOT / 'exercises/python'
RUNNER = '''import json, types
from pathlib import Path
import grader

def _viz(mod, data):
    out = {}
    for nid in ('tinybuf', 'unit'):
        try:
            rows = mod.analyse(data['nets'][nid])
            out[nid] = [{'id': str(r['id']), 'slew': float(r['slew']), 'pass': bool(r['pass'])} for r in rows]
        except NotImplementedError:
            out[nid] = {'error': 'not implemented yet'}
        except Exception as e:
            out[nid] = {'error': f'{type(e).__name__}: {e}'}
    return out

def execute(source, mode):
    mod = types.ModuleType('__main__' if mode == 'run' else 'student_solution')
    mod.__file__ = 'slew_starter.py'
    try:
        exec(compile(source, 'slew_starter.py', 'exec'), mod.__dict__)
    except SystemExit as e:
        if mode != 'run' or e.code not in (None, 0):
            raise
    if mode == 'run':
        return json.dumps({'kind': 'run'})
    data = json.loads(Path('fixtures/cases.json').read_text())
    rows = []
    for case in data['cases']:
        passed, info = grader.run_case(mod, case, data)
        status = 'pass' if passed else 'incomplete' if info == 'not implemented yet' else 'fail'
        rows.append({'name': case['name'], 'status': status, 'detail': info})
    return json.dumps({'kind': 'tests', 'rows': rows, 'viz': _viz(mod, data)})
'''
SAMPLE = '''# Edge e0 of the example net, by hand: D(1, 4) -> S0(5, 4), C_load 1, r = c = 1, k = 2.2, limit 8.
L = abs(5 - 1) + abs(4 - 4)
R, C_wire = 1 * L, 1 * L
C_total = C_wire + 1.0
slew = 2.2 * R * C_total
print("L =", L, " R =", R, " C_total =", C_total)
print("slew =", slew, " margin =", 8 - slew, " pass =", slew <= 8 + 1e-9)
assert abs(slew - 44) < 1e-9
'''
data = {'id': 'buf03', 'filename': 'slew_starter.py',
        'starter': (EXERCISE / 'slew_starter.py').read_text(),
        'reference': (EXERCISE / 'reference/slew_reference.py').read_text(),
        'grader': (EXERCISE / 'check.py').read_text(),
        'fixtures': json.loads((EXERCISE / 'fixtures/cases.json').read_text()),
        'runner': RUNNER, 'sample': SAMPLE}
destination = ROOT / 'site/python-lab/exercise.json'
destination.parent.mkdir(parents=True, exist_ok=True)
destination.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n')
print(f'Browser Python exercise: {len(data["fixtures"]["cases"])} cases')
