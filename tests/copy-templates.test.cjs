const test = require('node:test');
const assert = require('node:assert/strict');
const copy = require('../js/copy-templates.js');
const { classifyIntro } = copy;

test('provides fifty complete cross-domain copy templates', () => {
  assert.equal(copy.templates.length, 50);
  assert.equal(new Set(copy.templates.map(item => item.id)).size, 50);
  copy.templates.forEach(item => {
    assert.equal(typeof item.title, 'string');
    assert.equal(typeof item.author, 'string');
    assert.equal(typeof item.intro, 'string');
    assert.ok(item.title && item.author && item.intro);
  });
});

test('distributes intros across the three layout bands', () => {
  const counts = { one: 0, two: 0, overflow: 0 };
  copy.templates.forEach(template => {
    counts[classifyIntro(template.intro)] += 1;
  });
  assert.deepEqual(counts, { one: 16, two: 18, overflow: 16 });
});

test('draws without replacement and avoids a boundary repeat after reset', () => {
  const draw = copy.createTemplateDeck(() => 0);
  const firstRound = Array.from({ length: 50 }, draw);
  assert.equal(new Set(firstRound.map(item => item.id)).size, 50);
  const next = draw();
  assert.notEqual(next.id, firstRound.at(-1).id);
});

test('returns copies so editing one item does not mutate the template library', () => {
  const draw = copy.createTemplateDeck(() => 0.5);
  const item = draw();
  const original = item.title;
  item.title = '已修改';
  assert.equal(copy.templates.find(template => template.id === item.id).title, original);
});
