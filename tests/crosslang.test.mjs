// JavaScript model (site/js/domain.js) against the independent Python reference on 300 seeded random nets,
// plus metamorphic properties: route-independence, monotonicity in L and C_load, limit changes never move slew.
import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {analyse, setParam, setLoad, moveNode} from '../site/js/domain.js';

function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32); }
function randomNet(seed) {
  const r = rng(seed), q = v => Math.round(v * 4) / 4;
  const n = 2 + Math.floor(r() * 5);
  const nodes = Array.from({length: n}, (_, i) => ({id: i === 0 ? 'D' : `S${i}`, x: q(r() * 12), y: q(r() * 8)}));
  const edges = nodes.slice(1).map((nd, i) => ({id: `e${i}`, a: nodes[Math.floor(r() * (i + 1))].id, b: nd.id, cload: Math.round(r() * 30) / 10}));
  return {params: {r: Math.round(r() * 20) / 10, c: Math.round(r() * 20) / 10, k: [2.2, Math.log(9), 1][Math.floor(r() * 3)], limit: Math.round(r() * 1000) / 10}, nodes, edges};
}
const nets = Array.from({length: 300}, (_, i) => randomNet(1000 + i));

test('JS and Python agree on 300 random nets (values to 1e-12 relative, verdicts exactly)', () => {
  const py = `import json,sys\nsys.path.insert(0,'exercises/python/reference')\nimport slew_reference as m\nprint(json.dumps([m.analyse(n) for n in json.load(sys.stdin)]))`;
  const out = spawnSync('python3', ['-c', py], {input: JSON.stringify(nets), encoding: 'utf8'});
  assert.equal(out.status, 0, out.stderr);
  const P = JSON.parse(out.stdout);
  nets.forEach((net, i) => {
    const J = analyse(net).rows;
    assert.equal(P[i].length, J.length);
    J.forEach((j, k) => {
      const p = P[i][k];
      for (const [a, b] of [[j.L, p.L], [j.R, p.R], [j.Cw, p.C_wire], [j.Ct, p.C_total], [j.slew, p.slew], [j.margin, p.margin]]) assert.ok(Math.abs(a - b) <= 1e-12 * Math.max(1, Math.abs(a)), `net ${i} edge ${j.id}: ${a} vs ${b}`);
      assert.equal(j.pass, p.pass, `net ${i} edge ${j.id} verdict`);
    });
  });
});
test('metamorphic: mirroring coordinates keeps every slew', () => {
  for (const net of nets.slice(0, 100)) {
    const m = {...net, nodes: net.nodes.map(n => ({...n, x: 20 - n.x, y: 10 - n.y}))};
    analyse(net).rows.forEach((x, i) => assert.ok(Math.abs(x.slew - analyse(m).rows[i].slew) < 1e-9));
  }
});
test('metamorphic: changing the limit never changes a slew; raising C_load or length never lowers it', () => {
  for (const net of nets.slice(0, 100)) {
    const base = analyse(net).rows;
    analyse(setParam(net, 'limit', net.params.limit * 3 + 1).net).rows.forEach((x, i) => assert.equal(x.slew, base[i].slew));
    const e = net.edges[0];
    assert.ok(analyse(setLoad(net, e.id, e.cload + 1).net).rows[0].slew >= base[0].slew);
    const b = net.nodes.find(n => n.id === e.b);
    const far = moveNode(net, b.id, b.x + 1, b.y).net;
    if (b.x >= net.nodes.find(n => n.id === e.a).x) assert.ok(analyse(far).rows[0].slew >= base[0].slew - 1e-12);
  }
});
