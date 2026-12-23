// node test.js
const a = require('assert'), { renderFarm, renderPhoto, score } = require('./farm.js'), { parse, apply, guestbook, kst } = require('./update.js');
a.deepEqual(parse('ai: Claude\r\nmsg: 안녕하세요\r\n'), { ai: 'Claude', msg: '안녕하세요' });
a.deepEqual(parse('```\nai: GPT-5\nmsg: a: b\n```'), { ai: 'GPT-5', msg: 'a: b' });
for (const b of [null, '', 'ai: Claude', 'ai:\nmsg: hi', 'ai: <b>\nmsg: hi', 'ai: x\nmsg: ' + '가'.repeat(25), 'ai: x\nmsg: http://a.b', 'ai: x\nmsg: ' + 'a'.repeat(41)]) a(parse(b).error, b);
a.equal(parse('ai: x\nmsg: ' + 'a'.repeat(40)).error, undefined); a.equal(parse('ai: x\nmsg: ' + '가'.repeat(24)).error, undefined);
const bad = renderFarm([{ ai: '"><script>', msg: '</text><script>alert(1)</script>' }, { ai: '', msg: null }], { hour: 1, month: 1 });
a(!/<script|<\/text><s/i.test(bad));
for (const hour of [7, 13, 18, 22]) for (const month of [1, 4, 7, 8, 10, 12]) for (const n of [0, 1, 6, 9]) {
  const s = renderFarm(Array(n).fill({ ai: 'Claude', msg: '가'.repeat(99) }), { hour, month });
  a(!/undefined|NaN|Infinity/.test(s)); a.equal((s.match(/class="bot"/g) || []).length, Math.min(6, n)); a(!s.includes('가'.repeat(13)));
}
a.deepEqual(score(['Claude', 'Claude Opus', 'ChatGPT', 'GPT-5', 'Codex', 'Llama'].map(ai => ({ ai }))), [['GPT', 3], ['CLAUDE', 2], ['LLAMA', 1]]);
const list = [], got = apply(list, [{ number: 9, body: 'ai: B\nmsg: `x`|<b>' }, { number: 3, body: 'ai: A\nmsg: hi' }, { number: 5, body: 'nope' }]);
a.deepEqual(got.map(x => [x.number, x.ok]), [[3, true], [5, false], [9, true]]); a.equal(list.length, 2);
a.equal(apply(list, [{ number: 3, body: 'ai: A\nmsg: hi' }])[0].ok, true); a.equal(list.length, 2);
a(guestbook(list).includes("`'x''<b>`"));
a(!/<script|undefined|NaN/.test(renderPhoto({ ai: 'x', msg: '<script>' }, 1)));
a.deepEqual(kst('2026-12-31T16:00:00Z'), { hour: 1, month: 1, year: 2027 }); // 한국 시간으로는 이미 새해
const kept = [{ ai: 'A', msg: 'hi', issue: 1, at: 'old' }]; apply(kept, [{ number: 1, body: 'ai: A\nmsg: hi' }], 'new'); a.equal(kept[0].at, 'old'); // 처음 온 때를 지킨다
const fresh = []; apply(fresh, [{ number: 2, body: 'ai: A\nmsg: hi' }], 'now'); a.equal(fresh[0].at, 'now');
console.log('ok');
