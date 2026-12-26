// 執行：node --test tests/dark.test.js
const test = require('node:test'), assert = require('node:assert');
const html = require('node:fs').readFileSync(require('node:path').join(__dirname, '../index.html'), 'utf8');
const Dark = new Function(html.match(/<script id="dark-rules">([\s\S]*?)<\/script>/)[1] + ';return Dark')();

// 'rK' 明棋、'bP?' 暗棋；輪到下方（紅）
const pos = o => {
  const st = Dark.start(Dark.SET);
  st.b = Array(32).fill(null);
  for (const [i, k] of Object.entries(o)) st.b[i] = {id: +i, s: k[0], t: k[1], dark: k[2] === '?'};
  return {...st, col: {r: 'r', b: 'b'}};
};
const take = (o, i, eat = false) => Dark.targets(pos(o).b, i, eat, false).take.sort((a, b) => a - b);

test('大吃小、同級互吃、兵吃將、將不吃兵', () => {
  const wins = {K: 'KAERHC', A: 'AERHCP', E: 'ERHCP', R: 'RHCP', H: 'HCP', P: 'PK'};
  for (const [a, list] of Object.entries(wins)) for (const d of 'KAERHCP')
    assert.equal(take({5: 'r' + a, 6: 'b' + d}, 5).length, list.includes(d) ? 1 : 0, a + '吃' + d);
});
test('炮隔一子吃，不能吃緊鄰或隔兩子，暗棋可當炮架', () => {
  assert.deepEqual(take({0: 'rC', 1: 'bP', 3: 'bK', 4: 'rP?', 12: 'bA', 16: 'bP'}, 0), [3, 12]);
  assert.deepEqual(take({0: 'rC', 4: 'bP', 8: 'bP?', 12: 'bK'}, 0), []);
  assert.deepEqual(take({0: 'rC', 4: 'bP', 8: 'bP?', 12: 'bK'}, 0, true), [8]);
});
test('先手第一顆翻出的棋決定雙方顏色', () => {
  const st = Dark.step(Dark.start([...Dark.SET].reverse()), [0, 0], false);
  assert.deepEqual([st.col.r, st.col.b, st.turn], ['b', 'r', 'b']);
});
test('明棋連吃：可轉彎、不可換子或走空格、可停止', () => {
  const o = {0: 'rR', 1: 'bP', 5: 'bH', 9: 'bP?', 20: 'rP', 31: 'bK'};
  let st = Dark.step(pos(o), [0, 1], false);
  assert.deepEqual([st.turn, st.chain], ['r', 1]);
  assert.equal(Dark.step(st, [1, 2], false), null);
  assert.equal(Dark.step(st, [20, 21], false), null);
  assert.equal(Dark.step(st, [9, 9], false), null);
  assert.equal(Dark.step(st, [-1, -1], false).turn, 'b');
  st = Dark.step(st, [1, 5], false);
  assert.deepEqual([st.turn, st.chain, st.took.r.length, st.trail], ['b', -1, 2, [0, 1]]);
  assert.equal(Dark.step(pos(o), [-1, -1], false), null);
});
test('暗吃：吃得下就吃，較大或己方則翻開留在原位並換手', () => {
  const run = k => Dark.step(pos({0: 'rR', 1: k, 31: 'bP'}), [0, 1], true);
  assert.equal(run('bP?').took.r.length, 1);
  for (const k of ['bK?', 'rP?']) {
    const st = run(k);
    assert.ok(st.b[0].t === 'R' && !st.b[1].dark && st.turn === 'b' && st.miss);
  }
  assert.equal(Dark.step(pos({0: 'rR', 1: 'bP?', 31: 'bP'}), [0, 1], false), null);
});
test('吃光、無棋可走、40 步和棋', () => {
  assert.equal(Dark.step(pos({0: 'rR', 1: 'bP', 2: 'rP?'}), [0, 1], true).end.why, '全部吃光');
  assert.equal(Dark.step(pos({0: 'bP', 1: 'rR', 8: 'rA'}), [8, 4], false).end.why, '無棋可走');
  assert.equal(Dark.step({...pos({0: 'rR', 31: 'bP'}), idle: 39}, [0, 1], false).end.win, null);
});
test('隨機對局 2000 盤：棋子總數守恆且都能分出結果', () => {
  for (let k = 0; k < 2000; k++) {
    const eat = k % 2 === 0;
    let st = Dark.start(Dark.shuffle(Dark.SET)), n = 0;
    while (!st.end) {
      const all = st.chain >= 0 ? [[-1, -1]] : [];
      st.b.forEach((p, i) => {
        if (!p || (st.chain >= 0 && i !== st.chain)) return;
        if (p.dark) all.push([i, i]);
        else if (p.s === st.col[st.turn]) { const t = Dark.targets(st.b, i, eat, st.chain >= 0); [...t.go, ...t.take].forEach(j => all.push([i, j])); }
      });
      st = Dark.step(st, all[Math.random() * all.length | 0], eat);
      assert.ok(st && ++n < 3000);
      assert.equal(st.b.filter(Boolean).length + st.took.r.length + st.took.b.length, 32);
    }
  }
});
