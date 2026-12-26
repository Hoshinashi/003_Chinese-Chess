// 執行：node --test tests/rules.test.js
const test = require('node:test'), assert = require('node:assert');
const html = require('node:fs').readFileSync(require('node:path').join(__dirname, '../index.html'), 'utf8');
const Rules = new Function(html.match(/<script id="rules">([\s\S]*?)<\/script>/)[1] + ';return Rules')();

const at = (r, c) => r*9 + c;
const setup = (...ps) => { const b = Array(90).fill(null); ps.forEach(([k, r, c], id) => b[at(r, c)] = {id, s: k[0], t: k[1]}); return b; };
const same = (a, b) => assert.deepEqual([...a].sort((x, y) => x-y), b.sort((x, y) => x-y));
const kings = [['rK', 9, 3], ['bK', 0, 5]];

test('開局走法總數符合象棋公認的 perft 數字', () => {
  const perft = (b, s, n) => n ? b.reduce((sum, p, i) => p?.s === s
    ? sum + Rules.legal(b, i).reduce((k, to) => k + perft(Rules.play(b, i, to), Rules.other(s), n-1), 0) : sum, 0) : 1;
  assert.deepEqual([1, 2, 3].map(n => perft(Rules.start(), 'r', n)), [44, 1920, 79666]);
});
test('拐馬腳', () => {
  const b = setup(...kings, ['rH', 5, 4], ['rP', 4, 4]);
  same(Rules.legal(b, at(5, 4)), [at(7,3), at(7,5), at(4,2), at(6,2), at(4,6), at(6,6)]);
});
test('塞象眼、象不過河', () => {
  const b = setup(...kings, ['rE', 5, 2], ['bP', 6, 3]);
  same(Rules.legal(b, at(5, 2)), [at(7, 0)]);
});
test('炮隔一子才能吃，不能直接吃相鄰的子', () => {
  const b = setup(...kings, ['rC', 5, 0], ['bP', 5, 1], ['bR', 5, 4]);
  const m = Rules.legal(b, at(5, 0));
  assert.ok(m.includes(at(5, 4)) && !m.includes(at(5, 1)));
});
test('兵過河前只能前進，過河後可橫走，不能後退', () => {
  same(Rules.legal(setup(...kings, ['rP', 5, 0]), at(5, 0)), [at(4, 0)]);
  same(Rules.legal(setup(...kings, ['rP', 4, 1]), at(4, 1)), [at(3, 1), at(4, 0), at(4, 2)]);
});
test('王不見王：擋在中間的棋子不能離開', () => {
  const b = setup(['rK', 9, 4], ['bK', 0, 4], ['rR', 5, 4]);
  assert.ok(Rules.legal(b, at(5, 4)).every(i => i % 9 === 4));
});
test('將死與困斃都算無棋可走', () => {
  const mate = setup(['rK', 9, 3], ['bK', 0, 4], ['rR', 0, 0], ['rR', 1, 0]);
  assert.ok(Rules.inCheck(mate, 'b') && !Rules.canMove(mate, 'b'));
  const stuck = setup(['rK', 9, 4], ['bK', 0, 3], ['rP', 1, 4]);
  assert.ok(!Rules.inCheck(stuck, 'b') && !Rules.canMove(stuck, 'b'));
});
