import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

const source = fs.readFileSync('libs/components/common/FuzzyCritterFooter.tsx', 'utf8');
const physics = source.split('// #region physics')[1].split('// #endregion')[0];
const code = ts.transpileModule(physics, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
const exports = {};
vm.runInNewContext(code, { exports });
const { makeBody, dropStart, restInRow, stepBodies, bodyAt, arcFor, bendFor } = exports;
const world = { w: 600, h: 350, floor: 20, gravity: 2600, bounce: 0.32 };

test('dropped critters fall, bounce and remain inside the floor and walls', () => {
  const body = makeBody(35, 45);
  dropStart(body, 0, 1, world, () => 0.5);
  assert.ok(body.y > world.h);
  let landed = false, bounced = false;
  for (let i = 0; i < 1800; i++) {
    const hits = stepBodies([body], world, 1 / 180, null);
    if (hits[0] > 0) landed = true;
    if (landed && body.vy > 0) bounced = true;
    assert.ok(body.x >= body.wall && body.x <= world.w - body.wall);
    assert.ok(body.y >= world.floor + body.r);
  }
  assert.ok(landed && bounced);
  assert.ok(Math.abs(body.vy) < 1);
});

test('colliding critters separate and exchange closing momentum', () => {
  const a = makeBody(40), b = makeBody(40);
  Object.assign(a, { live: true, x: 250, y: 200, vx: 100 });
  Object.assign(b, { live: true, x: 300, y: 200, vx: -100 });
  stepBodies([a, b], { ...world, gravity: 0 }, 1 / 180, null);
  assert.ok(b.x - a.x >= 73.5);
  assert.ok(a.vx < 0 && b.vx > 0);
});

test('grabs pull toward the pointer without escaping stage bounds', () => {
  const body = makeBody(40, 50);
  Object.assign(body, { live: true, held: true, x: 300, y: 100 });
  for (let i = 0; i < 300; i++) stepBodies([body], world, 1 / 180, { x: 2000, y: 2000 });
  assert.ok(body.x <= world.w - body.wall);
  assert.ok(body.y <= world.h - body.r * 0.6);
  assert.equal(bodyAt([body], body.x, body.y), 0);
  assert.equal(bodyAt([body], -100, -100), -1);
});

test('reduced-motion layout is upright and stationary; wordmark settles straight', () => {
  const bodies = [makeBody(35), makeBody(40), makeBody(30)];
  restInRow(bodies, world);
  for (const body of bodies) {
    assert.ok(body.live && body.onFloor);
    assert.equal(body.vx + body.vy + body.a + body.va, 0);
    assert.equal(body.y, world.floor + body.r);
  }
  assert.equal(bendFor(0, 500, 1000), 0);
  assert.equal(arcFor(0, 7, 0).y, 0);
});
