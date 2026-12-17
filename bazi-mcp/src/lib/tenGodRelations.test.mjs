import test from 'node:test';
import assert from 'node:assert/strict';
import { EightChar } from 'tyme4ts';
import { buildTenGodRelations } from '../../dist/lib/tenGodRelations.js';

const eightChar = new EightChar('戊寅', '己未', '己卯', '辛未');

test('collects repeated ten-god positions across stems and hidden-stem levels', () => {
  const result = buildTenGodRelations({ eightChar, gender: 1 });
  assert.equal(result.日主, '己');
  assert.match(result.说明, /旺衰/);
  assert.ok(result.命局.比肩);
  assert.ok(result.命局.比肩.出现位置.some((p) => p.位置 === '月干' && p.来源 === '天干' && p.透干));
  assert.ok(result.命局.比肩.出现位置.some((p) => p.位置 === '时支' && p.来源 === '藏干' && p.藏干层级 === '主气' && !p.透干));
  assert.ok(result.命局.正官.出现位置.some((p) => p.位置 === '年支' && p.藏干层级 === '主气'));
  assert.ok(!result.命局.正财);
});

test('keeps the complete gendered symbolism directory in each present ten god', () => {
  const result = buildTenGodRelations({ eightChar, gender: 0 });
  assert.deepEqual(result.命局.正官.六亲象.男命, ['子女象（传统以官杀取子女，具体性别另结合取法）']);
  assert.deepEqual(result.命局.正官.六亲象.女命, ['丈夫/正式伴侣象（传统取象，非现实关系断定）']);
});
