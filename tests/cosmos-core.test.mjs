import test from 'node:test';
import assert from 'node:assert/strict';
import { clamp, createRng, median } from '../js/math.js';
import { QualityController } from '../js/quality.js';
import { compileWorldFragment, VERTEX_SHADER } from '../js/glsl.js';
import { galaxy } from '../js/worlds/galaxy.js';
import { blackhole } from '../js/worlds/blackhole.js';
import { aurora } from '../js/worlds/aurora.js';

test('math utilities clamp, median, and deterministic RNG work accurately', () => {
  assert.equal(clamp(12, 0, 10), 10);
  assert.equal(clamp(-3, 0, 10), 0);
  assert.equal(median([30, 10, 20]), 20);
  const rngA = createRng(42);
  const rngB = createRng(42);
  assert.equal(rngA(), rngB());
});

test('QualityController enforces Intel UHD 620 DPR <= 1.5 budget', () => {
  const qc = new QualityController({ mode: 'ultra' });
  assert.ok(qc.getSettings().dpr <= 1.5, 'Ultra DPR must not exceed 1.5');
  assert.equal(qc.setMode('eco'), true);
  assert.equal(qc.getSettings().maxFps, 30);
  assert.equal(qc.setMode('invalid-mode'), false);
});

test('GLSL prelude compiles all core world shaders cleanly', () => {
  assert.match(VERTEX_SHADER, /gl_Position/);
  for (const world of [galaxy, blackhole, aurora]) {
    const fragment = compileWorldFragment(world);
    assert.match(fragment, /precision highp float;/);
    assert.match(fragment, /u_resolution/);
  }
});
