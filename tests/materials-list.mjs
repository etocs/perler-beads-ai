import assert from 'node:assert/strict';
import test from 'node:test';
import { buildMaterials, countMaterialColors, materialCsv } from '../src/utils/materialsList.ts';
const cell = (color, key = color, isExternal = false) => ({ color, key, isExternal });
test('normalize HEX, omit holes and erasures, preserve real white', () => {
  const counts = countMaterialColors([[cell('#aabbcc'), cell('#AABBCC'), cell('#FFFFFF')],
    [cell('#FFFFFF', 'ERASE'), cell('#FFFFFF', 'TRANSPARENT'), cell('#000000','A',true)]]);
  assert.deepEqual([...counts], [['#AABBCC',2],['#FFFFFF',1]]);
});
test('round reserves independently, preserve unknown and duplicate color labels', () => {
  const c = new Map([['#000002',1],['#000001',1],['#000003',20]]);
  const rows = buildMaterials(c, 5, hex => hex.endsWith('3') ? '?' : 'A01');
  assert.deepEqual(rows.map(x => [x.hex,x.name,x.needed,x.extra,x.prepare]), [
    ['#000003','未映射',20,1,21],['#000001','A01',1,1,2],['#000002','A01',1,1,2]]);
  assert.equal(buildMaterials(c, 0, () => '')[0].extra, 0);
  assert.throws(() => buildMaterials(c, -1, () => ''), RangeError);
});
test('CSV is Excel-readable, label text is escaped, empty grid has only the header', () => {
  const rows = buildMaterials(new Map([['#111111',2]]),10,() => 'A,"2"');
  const csv = materialCsv(rows,'MARD');
  assert.ok(csv.startsWith('\uFEFF')); assert.ok(csv.endsWith('"MARD","A,""2""","#111111","2","1","3"\r\n'));
  assert.equal(materialCsv([], 'MARD').trim().split('\n').length, 1);
});
