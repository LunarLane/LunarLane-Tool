import test from 'node:test';
import assert from 'node:assert/strict';
import { getBaziDetail } from '../../dist/index.js';

test('appends ten-god relations without changing existing bazi fields', async () => {
  const result = await getBaziDetail({ solarDatetime: '1998-07-31T14:10:00+08:00', gender: 1 });
  assert.equal(result.性别, '男');
  assert.equal(result.八字, '戊寅 己未 己卯 辛未');
  assert.ok(result.年柱);
  assert.ok(result.月柱);
  assert.ok(result.日柱);
  assert.ok(result.时柱);
  assert.ok(result.大运);
  assert.equal(result.十神关系.日主, '己');
  assert.ok(result.十神关系.命局.比肩);
  assert.deepEqual(result.十神关系.命局.正官.当前命盘六亲象, ['子女象（传统以官杀取子女，具体性别另结合取法）']);
});

test('selects female current relative meanings while preserving both gender directories', async () => {
  const result = await getBaziDetail({ solarDatetime: '1998-07-31T14:10:00+08:00', gender: 0 });
  assert.equal(result.性别, '女');
  assert.deepEqual(result.十神关系.命局.正官.当前命盘六亲象, ['丈夫/正式伴侣象（传统取象，非现实关系断定）']);
  assert.ok(result.十神关系.命局.正官.六亲象.男命);
  assert.ok(result.十神关系.命局.正官.六亲象.女命);
});
