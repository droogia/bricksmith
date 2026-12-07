// Builds every part type from the geometry block inside bricksmith.html and checks
// that each result is a valid, closed solid of plausible size.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import Module from 'manifold-3d/manifold.js';

const html = readFileSync(new URL('../bricksmith.html', import.meta.url), 'utf8');
const block = html.slice(html.indexOf('// ==GEOMETRY START=='), html.indexOf('// ==GEOMETRY END=='));
const { buildParts, DEFAULT_FIT } = new Function(block + '\nreturn { buildParts, DEFAULT_FIT };')();
const W = await Module(); W.setup();

function build(p) {
  const parts = buildParts(W, p);
  const info = parts.map(o => {
    const b = o.m.boundingBox();
    const r = { name: o.name, status: o.m.status(), empty: o.m.isEmpty(), genus: o.m.genus(), volume: o.m.volume(),
      size: [0, 1, 2].map(i => b.max[i] - b.min[i]), min: b.min, max: b.max };
    o.m.delete();
    return r;
  });
  for (const r of info) {
    assert.equal(r.status, 'NoError', `${r.name}: ${r.status}`);
    assert.equal(r.empty, false, `${r.name} is empty`);
    assert.ok(r.volume > 10, `${r.name} volume ${r.volume}`);
  }
  return info;
}

test('2x4 brick has nominal footprint and height', () => {
  const [b] = build({ type: 'brick', w: 2, l: 4, hp: 3 });
  assert.deepEqual(b.size.map(v => +v.toFixed(2)), [15.8, 31.8, 9.6 + DEFAULT_FIT.studH]);
  assert.equal(b.genus, 0);
});
test('plates, tiles and 1xN bricks', () => {
  assert.equal(+build({ type: 'brick', w: 1, l: 4, hp: 1 })[0].size[2].toFixed(2), 5.0);
  assert.equal(+build({ type: 'tile', w: 2, l: 2, hp: 1 })[0].size[2].toFixed(2), 3.2);
});
test('slopes and inverted slopes', () => {
  build({ type: 'slope', w: 2, l: 3, hp: 3, slopeTop: 1, slopeLip: 1.6 });
  build({ type: 'invslope', w: 2, l: 2, hp: 3, slopeTop: 1, slopeLip: 1.6 });
});
test('round parts', () => {
  for (const roundSize of [1, 2]) for (const roundSmooth of [false, true]) build({ type: 'round', roundSize, hp: 1, roundSmooth });
});
test('brackets', () => { build({ type: 'bracket', w: 2, bracketRows: 1 }); build({ type: 'bracket', w: 1, bracketRows: 3 }); });
test('engineering brick has one hole between each pair of studs', () => {
  assert.equal(build({ type: 'ebrick', l: 4 })[0].genus, 3);
  assert.equal(build({ type: 'ebrick', l: 2, techHoles: 'under' })[0].genus, 2);
});
test('engineering beams, axles and pins', () => {
  assert.equal(build({ type: 'ebeam', beamLen: 5 })[0].genus, 5);
  assert.equal(build({ type: 'ebeam', beamLen: 3, beamThin: true, beamAxleEnds: true })[0].genus, 3);
  build({ type: 'eaxle', axleLenStuds: 4 });
  for (const pinKind of ['friction', 'long', 'axle']) build({ type: 'epin', pinKind });
});
test('minipeople: every body, legs and head combination builds', () => {
  for (const mpTorso of ['standard', 'broad', 'slim', 'child'])
    for (const mpLegs of ['standard', 'short', 'robe'])
      for (const mpHead of ['round', 'egg', 'wide', 'block'])
        for (const mpHeadTop of ['stud', 'hollow', 'none']) {
          const parts = build({ type: 'minipeople', mpTorso, mpLegs, mpHead, mpHeadTop });
          assert.equal(parts.length, mpLegs === 'robe' ? 7 : 9);
        }
});
test('minipeople: single part export', () => {
  for (const mpPart of ['head', 'torso', 'arms', 'hands', 'hips', 'legs'])
    assert.ok(build({ type: 'minipeople', mpPart }).length >= 1);
});
test('minipeople feet stand on the ground, head on top', () => {
  const parts = build({ type: 'minipeople' });
  const leg = parts.find(p => p.name === 'Right leg'), head = parts.find(p => p.name === 'Head');
  assert.ok(Math.abs(leg.min[2]) < 1e-6);
  assert.ok(head.max[2] > 38 && head.max[2] < 46, 'figure height ' + head.max[2]);
});
test('minipeople caps fit every head shape', () => {
  for (const mpCap of ['dome', 'visor', 'brim', 'tophat'])
    for (const mpHead of ['round', 'egg', 'wide', 'block']) {
      assert.equal(build({ type: 'minipeople', mpCap, mpHead, mpPart: 'cap' }).length, 1);
      assert.equal(build({ type: 'minipeople', mpCap, mpHead }).length, 10);
    }
});
test('baseplates: thin, studded, square or rounded', () => {
  const [b] = build({ type: 'baseplate', bpW: 16, bpL: 16, bpThick: 1.0, bpRadius: 4 });
  assert.deepEqual(b.size.map(v => +v.toFixed(2)), [127.8, 127.8, 1.0 + DEFAULT_FIT.studH]);
  assert.equal(b.genus, 0);
  build({ type: 'baseplate', bpW: 8, bpL: 12, bpThick: 0.8, bpRadius: 0, hollowStuds: true });
});
test('road baseplates: flat areas only on 32x32, split 7-18-7', () => {
  const base = { type: 'baseplate', bpW: 32, bpL: 32, bpThick: 1.0, bpRadius: 4 };
  const plain = build(base)[0].volume;
  const studVol = (plain - build({ ...base, bpFlat: Array(9).fill(true) })[0].volume) / (32 * 32);
  const straight = build({ ...base, bpFlat: [0, 0, 0, 1, 1, 1, 0, 0, 0].map(Boolean) })[0].volume;
  assert.ok(Math.abs((plain - straight) / studVol - 18 * 32) < 1, 'middle band removes 18 x 32 studs');
  const corner = build({ ...base, bpFlat: [1, 0, 0, 0, 0, 0, 0, 0, 0].map(Boolean) })[0].volume;
  assert.ok(Math.abs((plain - corner) / studVol - 7 * 7) < 1, 'a corner area removes 7 x 7 studs');
  const allFlat = build({ ...base, bpFlat: Array(9).fill(true) })[0];
  assert.ok(Math.abs(allFlat.size[2] - 1.0) < 1e-6, 'all flat = bare plate');
  const small = { ...base, bpW: 16, bpL: 16 };
  assert.equal(build({ ...small, bpFlat: Array(9).fill(true) })[0].volume, build(small)[0].volume, 'ignored on other sizes');
});
test('fit test kits', () => {
  for (const ftWhat of ['tube', 'stud', 'socket', 'hole', 'axlehole'])
    assert.equal(build({ type: 'fittest', ftWhat, ftStart: 0, ftStep: 0.05, ftCount: 4 }).length, 4);
});
