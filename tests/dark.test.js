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
const take = (o, i, opt = {}) => Dark.targets(pos(o).b, i, opt, false).take.sort((a, b) => a - b);

test('大吃小、同級互吃、兵吃將、將不吃兵', () => {
  const wins = {K: 'KAERHC', A: 'AERHCP', E: 'ERHCP', R: 'RHCP', H: 'HCP', P: 'PK'};
  for (const [a, list] of Object.entries(wins)) for (const d of 'KAERHCP')
    assert.equal(take({5: 'r' + a, 6: 'b' + d}, 5).length, list.includes(d) ? 1 : 0, a + '吃' + d);
});
test('炮隔一子吃，不能吃緊鄰或隔兩子，暗棋可當炮架', () => {
  assert.deepEqual(take({0: 'rC', 1: 'bP', 3: 'bK', 4: 'rP?', 12: 'bA', 16: 'bP'}, 0), [3, 12]);
  assert.deepEqual(take({0: 'rC', 4: 'bP', 8: 'bP?', 12: 'bK'}, 0), [8]);
});
test('先手第一顆翻出的棋決定雙方顏色', () => {
  const st = Dark.step(Dark.start([...Dark.SET].reverse()), [0, 0], {});
  assert.deepEqual([st.col.r, st.col.b, st.turn], ['b', 'r', 'b']);
});
test('連吃：明暗可混吃、可轉彎、不可換子或走空格、可停止', () => {
  const o = {0: 'rR', 1: 'bP', 5: 'bH', 2: 'bP?', 20: 'rP', 31: 'bK'};
  let st = Dark.step(pos(o), [0, 1], {});
  assert.deepEqual([st.turn, st.chain], ['r', 1]);
  assert.equal(Dark.step(st, [1, 0], {}), null);
  assert.equal(Dark.step(st, [20, 21], {}), null);
  assert.equal(Dark.step(st, [2, 2], {}), null);
  assert.equal(Dark.step(st, [-1, -1], {}).turn, 'b');
  st = Dark.step(st, [1, 5], {});
  assert.deepEqual([st.turn, st.chain, st.took.r.length, st.trail], ['b', -1, 2, [0, 1]]);
  st = Dark.step(Dark.step(pos(o), [0, 1], {}), [1, 2], {});
  assert.deepEqual([st.took.r.length, st.b[2].t], [2, 'R']);
  assert.equal(Dark.step(pos(o), [-1, -1], {}), null);
});
test('暗吃：吃得下就吃，較大或己方則翻開留在原位並換手', () => {
  const run = k => Dark.step(pos({0: 'rR', 1: k, 31: 'bP'}), [0, 1], {});
  assert.equal(run('bP?').took.r.length, 1);
  for (const k of ['bK?', 'rP?']) {
    const st = run(k);
    assert.ok(st.b[0].t === 'R' && !st.b[1].dark && st.turn === 'b' && st.miss);
  }
});
test('車衝：直線吃第一顆棋，可吃暗棋，不能吃較大的，走空格仍是一格', () => {
  assert.deepEqual(take({0: 'rR', 3: 'bP', 20: 'bH?', 24: 'bP'}, 0, {rush: true}), [3, 20]);
  assert.deepEqual(take({0: 'rR', 3: 'bP', 20: 'bH?'}, 0), []);
  assert.deepEqual(take({0: 'rR', 3: 'bA', 20: 'rP', 24: 'bP'}, 0, {rush: true}), []);
  assert.deepEqual(Dark.targets(pos({0: 'rR'}).b, 0, {rush: true}, false).go.sort(), [1, 4]);
  assert.deepEqual(take({0: 'rR', 3: 'bP'}, 0, {diag: true}), []); // 只開馬斜時車不能衝
  assert.deepEqual(take({0: 'rA', 3: 'bP'}, 0, {rush: true}), []);
});
test('馬斜：斜向一格吃棋，可吃暗棋，不能吃較大的，不能斜走空格', () => {
  const o = {5: 'rH', 0: 'bP', 2: 'bR', 8: 'bK?', 6: 'bC'};
  assert.deepEqual(take(o, 5, {diag: true}), [0, 6, 8]);
  assert.deepEqual(take(o, 5), [6]);
  assert.deepEqual(take(o, 5, {rush: true}), [6]); // 只開車衝時馬不能斜吃
  assert.deepEqual(Dark.targets(pos({5: 'rH'}).b, 5, {diag: true}, false).go.sort((a, b) => a - b), [1, 4, 6, 9]);
  assert.deepEqual(take({3: 'rH', 4: 'bP', 8: 'bP'}, 3, {diag: true}), []); // 不能繞過棋盤邊緣
});
test('吃光、無棋可走、40 步和棋', () => {
  assert.equal(Dark.step(pos({0: 'rR', 1: 'bP', 2: 'rP?'}), [0, 1], {}).end.why, '全部吃光');
  assert.equal(Dark.step(pos({0: 'bP', 1: 'rR', 8: 'rA'}), [8, 4], {}).end.why, '無棋可走');
  assert.equal(Dark.step({...pos({0: 'rR', 31: 'bP'}), idle: 39}, [0, 1], {}).end.win, null);
});
test('隨機對局 2000 盤：棋子總數守恆且都能分出結果', () => {
  for (let k = 0; k < 2000; k++) {
    const opt = {rush: k % 2 === 0, diag: k % 4 < 2};
    let st = Dark.start(Dark.shuffle(Dark.SET)), n = 0;
    while (!st.end) {
      const all = st.chain >= 0 ? [[-1, -1]] : [];
      st.b.forEach((p, i) => {
        if (!p || (st.chain >= 0 && i !== st.chain)) return;
        if (p.dark) all.push([i, i]);
        else if (p.s === st.col[st.turn]) { const t = Dark.targets(st.b, i, opt, st.chain >= 0); [...t.go, ...t.take].forEach(j => all.push([i, j])); }
      });
      st = Dark.step(st, all[Math.random() * all.length | 0], opt);
      assert.ok(st && ++n < 3000);
      assert.equal(st.b.filter(Boolean).length + st.took.r.length + st.took.b.length, 32);
    }
  }
});
