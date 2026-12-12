// Run with Node 22.18+ or Node 24: node --test tests/focus-regions.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getConnectedRegion, getAllConnectedRegions, getRegionCenter, isRegionCompleted, sortRegionsByDistance
} from '../src/utils/floodFillUtils.ts';

const map = rows => rows.map(line => [...line].map(key => ({
  key, color: key === '_' ? 'A' : key, isExternal: key === '_'
})));

test('a ring points to a real bead instead of its hole', () => {
  const grid = map(['AAA', 'ABA', 'AAA']);
  const [ring] = getAllConnectedRegions(grid, 'A');
  const anchor = getRegionCenter(ring);
  assert.equal(ring.length, 8);
  assert.equal(grid[anchor.row][anchor.col].color, 'A');
  assert.deepEqual(getConnectedRegion(grid, anchor.row, anchor.col, 'A').length, 8);
  assert.equal(isRegionCompleted(ring, new Set(ring.map(p => p.row + ',' + p.col))), true);
});

test('external and diagonal cells do not connect regions', () => {
  const grid = map(['A_A', 'BAB']);
  const regions = getAllConnectedRegions(grid, 'A');
  assert.deepEqual(regions.map(r => r.length), [1, 1, 1]);
  assert.deepEqual(getConnectedRegion(grid, 0, 1, 'A'), []);
  assert.deepEqual(getConnectedRegion(grid, -1, 0, 'A'), []);
  assert.deepEqual(sortRegionsByDistance(regions, { row: 1, col: 1 })[0], [{ row: 1, col: 1 }]);
});

test('checkerboard and single-block inputs cover all beads once', () => {
  const rows = Array.from({ length: 128 }, (_, i) => (i % 2 ? 'AB' : 'BA').repeat(64));
  assert.equal(getAllConnectedRegions(map(rows), 'A').length, 8192);
  const solid = getAllConnectedRegions(map(Array(128).fill('A'.repeat(128))), 'A');
  assert.deepEqual(solid.map(r => r.length), [16384]);
  assert.deepEqual(getAllConnectedRegions([], 'A'), []);
});
