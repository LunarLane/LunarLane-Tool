import test from 'node:test';
import assert from 'node:assert/strict';
import { TEN_GOD_MEANINGS } from '../../dist/lib/tenGods.js';

const names = ['比肩', '劫财', '食神', '伤官', '正财', '偏财', '正官', '七杀', '正印', '偏印'];

test('provides complete meanings for all ten gods and both genders', () => {
  assert.deepEqual(Object.keys(TEN_GOD_MEANINGS).sort(), [...names].sort());
  for (const name of names) {
    const meaning = TEN_GOD_MEANINGS[name];
    for (const values of [meaning.人物象, meaning.六亲象.男命, meaning.六亲象.女命, meaning.社会关系象, meaning.事物象, meaning.行为象, meaning.心理象, meaning.正向象意, meaning.失衡象意]) {
      assert.ok(values.length > 0, name + ' must provide every meaning category');
    }
  }
});

test('treats peer gods as multiple social roles rather than one fixed relative', () => {
  assert.ok(TEN_GOD_MEANINGS.比肩.人物象.includes('兄弟姐妹'));
  assert.ok(TEN_GOD_MEANINGS.比肩.人物象.includes('同事'));
  assert.ok(TEN_GOD_MEANINGS.劫财.人物象.includes('伙伴'));
  assert.ok(TEN_GOD_MEANINGS.劫财.人物象.includes('竞争者'));
});

test('distinguishes gender-dependent relative meanings', () => {
  assert.notDeepEqual(TEN_GOD_MEANINGS.正财.六亲象.男命, TEN_GOD_MEANINGS.正财.六亲象.女命);
  assert.notDeepEqual(TEN_GOD_MEANINGS.正官.六亲象.男命, TEN_GOD_MEANINGS.正官.六亲象.女命);
  assert.notDeepEqual(TEN_GOD_MEANINGS.食神.六亲象.男命, TEN_GOD_MEANINGS.食神.六亲象.女命);
});
