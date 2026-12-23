// renderFarm(entries, {hour, month}) -> SVG 문자열. 브라우저 시안과 GitHub Actions(node)가 같은 파일을 쓴다.
// entries: [{ai:'Claude', msg:'한마디'}], 마지막 SLOTS대만 그린다. hour(시) · month(월)는 한국 시간.
(function (root) {
  const W = 210, H = 96, SLOTS = 6;
  const C = { K:'#1c2145', W:'#f4f7ff', E:'#10142e', O:'#f08a3c', P:'#f2a0a8', G:'#2f6b57', g:'#214d44', S:'#dbe6ff',
    s:'#aebfe8', T:'#5a3826', R:'#d8484f', Y:'#ffd76a', y:'#fff2b8', B:'#a9744f', D:'#3b2a35', C:'#e39a4f', I:'#39406e' };

  const tint = (c, t) => '#' + [1, 3, 5].map((i, k) => Math.min(255, Math.round(parseInt(c.slice(i, i + 2), 16) * t[k])).toString(16).padStart(2, '0')).join('');

  class Grid {
    constructor() { this.m = new Map(); }
    set(x, y, c) { x |= 0; y |= 0; if (x >= 0 && x < W && y >= 0 && y < H) this.m.set(y * W + x, c); }
    rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c); }
    sprite(rows, x, y) { rows.forEach((r, j) => [...r].forEach((ch, i) => { if (C[ch]) this.set(x + i, y + j, C[ch]); })); return this; }
    svg(t = [1, 1, 1]) { // 같은 색이 이어지는 칸을 한 줄로 합쳐 파일을 작게
      const by = {};
      for (const k of [...this.m.keys()].sort((a, b) => a - b)) {
        const c = this.m.get(k), y = (k / W) | 0, x = k % W, runs = (by[c] ||= []), l = runs[runs.length - 1];
        if (l && l[1] === y && l[0] + l[2] === x) l[2]++; else runs.push([x, y, 1]);
      }
      return Object.entries(by).map(([c, r]) => `<path fill="${tint(c, t)}" d="${r.map(([x, y, w]) => `M${x} ${y}h${w}v1h-${w}z`).join('')}"/>`).join('');
    }
  }
  const spr = (rows, t, x = 0, y = 0) => new Grid().sprite(rows, x, y).svg(t);
  const rng = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  const PENGUIN = [['...KKKK...','..KKKKKK..','..KKWWKW..','..KKWEWE..','..KKWWOO..','.KKKWWWK..','.KKWWWWWK.','.KKWWWWWK.','.KKWWWWWK.','..KWWWWW..'],['..OO..O...'],['...O..OO..']];
  const CAT = [['..........C..C','C.........CCCC','C.........CECE','CC........CCPC','.CCCCCCCCCCCC.','..CCCCCCCCCC..','..CWCCCWCCC...'],['..C.C...C.C...'],['...C.C.C.C....']];
  const RABBIT = [['......B.B..','......BPBP.','......BBBB.','..BBB.BEBB.','.BBBBBBBBB.','WBBBBBBBB..','WBBBBBBB...'],['..BB..BB...'],['...BB.B.B..']];
  const SNOWMAN = ['...KKKK...','...KKKK...','..KKKKKK..','...WWWs...','..WEWEWs..','..WWOOWs..','...WWWs...','..RRRRRR..','..WWWRWs..','.WWEWRWWs.','.WWWWWWWs.','.WWEWWWWs.','..WWWWss..'];
  const PUMPKIN = ['...g....','.OOgOOO.','OOCOOCOO','OECOOCEO','OOCOOCOO','.OOOOOO.'];
  // M 몸통, d 어두운 몸통, L 화면, e 눈빛
  // 동그란 머리, 밝은 얼굴, 큰 눈, 볼터치. M 몸 · d 그늘 · h 윤기 · F 얼굴 · E 눈 · P 볼 · Y 불빛 · G 새싹
  const ROBOT = [
    ['......Y......','......d......','...hhMMMMM...','..hMMMMMMMM..','.MMFFFFFFFMM.','.MFEEFFFEEFM.','dMFEEFFFEEFMd','.MFPFFEFFPFM.','..MFFFFFFFM..','...dMMMMMd...','...MMMYMMM...','...MMMMMMM...','....dd.dd....'],
    ['.Y.........Y.','.MM.......MM.','.MMhhMMMMMMM.','.MhMMMMMMMMM.','.MMFFFFFFFMM.','.MFEEFFFEEFM.','.MFEEFFFEEFM.','.MFPFFEFFPFM.','..MFFFFFFFM..','...dMMMMMd...','...MMYYYMM...','...MMMMMMM...','...ddd.ddd...'],
    ['.....G.GG....','......G......','....hhMMM....','..hhMMMMMMM..','.hMFFFFFFFMM.','.MFEEFFFEEFM.','MMFEEFFFEEFMM','MMFPFFEFFPFMM','.MMFFFFFFFMM.','..dMMMMMMMd..','...MMMYMMM...','...MMMMMMM...','....dd.dd....'],
  ];
  const BOT_CSS = '@keyframes bob{50%{transform:translateY(-1px)}}@keyframes blink{0%,93%{opacity:1}94%,98%{opacity:0}}@keyframes hi{0%,69%{opacity:0}70%,76%,84%,90%{opacity:1}77%,83%,91%{opacity:0}}@keyframes lo{0%,69%{opacity:1}70%,76%,84%,90%{opacity:0}77%,83%,91%{opacity:1}}.bot{animation:bob 1.6s step-end infinite}.eye{animation:blink 4.3s step-end infinite}.hi{opacity:0;animation:hi 5s step-end infinite}.lo{animation:lo 5s step-end infinite}';
  const AI = { CLAUDE: '#d97757', GEMINI: '#5b8def', GPT: '#3fae8c' }, OTHER = ['#b07cd8', '#d8b24a', '#8a97b8', '#e07a9a'];
  // 이름이 달라도 같은 집안이면 한 팀으로 센다 (Claude Opus, ChatGPT ...)
  const label = ai => clean(ai, 20).toUpperCase().replace(/[^A-Z0-9-]/g, '') || 'AI';
  const team = ai => { const n = label(ai); return /CLAUDE/.test(n) ? 'CLAUDE' : /GEMINI/.test(n) ? 'GEMINI' : /GPT|CODEX|OPENAI/.test(n) ? 'GPT' : n; };
  const colorOf = t => AI[t] || OTHER[hash(t) % OTHER.length];
  const score = all => { const m = new Map(); all.forEach(e => m.set(team(e.ai), (m.get(team(e.ai)) || 0) + 1)); return [...m].sort((a, b) => b[1] - a[1]); };
  const hash = n => [...n].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  // 3x5 글꼴: 글자마다 15비트(윗줄부터)
  const FONT = { A:'010101111101101',B:'110101110101110',C:'011100100100011',D:'110101101101110',E:'111100110100111',F:'111100110100100',G:'011100101101011',H:'101101111101101',I:'111010010010111',J:'001001001101010',K:'101101110101101',L:'100100100100111',M:'101111111101101',N:'101111111111101',O:'010101101101010',P:'110101110100100',Q:'010101101110011',R:'110101110101101',S:'011100010001110',T:'111010010010010',U:'101101101101111',V:'101101101101010',W:'101101111111101',X:'101101010101101',Y:'101101010010010',Z:'111001010100111',0:'111101101101111',1:'010110010010111',2:'110001010100111',3:'110001010001110',4:'101101111001001',5:'111100110001110',6:'011100111101111',7:'111001010010010',8:'111101111101111',9:'111101111001110','-':'000000111000000','.':'000000000000010' };
  function text(g, str, cx, y, c) {
    const s = [...String(str).toUpperCase()].filter(ch => FONT[ch]);  // 글꼴에 없는 문자는 버린다 = 이름으로 코드 못 심음
    const t = s.length > 8 ? [...s.slice(0, 7), '.'] : s;
    let x = Math.round(cx - (t.length * 4 - 1) / 2);
    for (const ch of t) { [...FONT[ch]].forEach((b, i) => { if (b === '1') g.set(x + i % 3, y + (i / 3 | 0), c); }); x += 4; }
  }

  const SKY = {
    dawn: ['#4f6fb0', '#7a8cc4', '#a9a3cf', '#d9b4c6', '#f3c5b5', '#fbdcb4'], day: ['#4c9be0', '#62abe8', '#7abbee', '#95cbf3', '#b1daf7', '#cde8fa'],
    dusk: ['#33306b', '#5a3f80', '#8c4f86', '#c4657c', '#ea8a68', '#f9b86a'], night: ['#0d1233', '#121a45', '#182356', '#213069', '#2d3f7e', '#3d5192'], rain: ['#6f7f98', '#7b8ba3', '#8998ae', '#97a5b8', '#a5b2c2', '#b3bfcc'] };
  const LAND = { // [먼 산, 산 그늘, 언덕 윗면, 언덕, 땅 윗면, 땅, 풀 어둡게, 풀 밝게, 활엽수 어둡게, 활엽수, 활엽수 밝게]
    spring: ['#7f9fb5', '#6b8aa3', '#a5d07e', '#86bb68', '#c3e48e', '#a3d176', '#86bb62', '#c9ea9a', '#d97fa5', '#f3a9c4', '#fdd3e0'], summer: ['#5f8f8f', '#4d7b80', '#74b25a', '#5a9a4c', '#97cd62', '#77b653', '#5c9c45', '#a5d870', '#2f7a42', '#469a4e', '#74bf62'],
    autumn: ['#8c8a9c', '#76748a', '#c9a55a', '#ad8748', '#dcbc6c', '#c6a058', '#a9843f', '#e8cd84', '#b0482c', '#dd7a34', '#f3ac4a'], winter: ['#6d7fb8', '#5a6ba6', '#c9d6f6', '#aebfe8', '#ffffff', '#e6eefd', '#cad8f5', '#fafcff', '', '', ''] };
  const seasonOf = m => m >= 3 && m <= 5 ? 'spring' : m >= 6 && m <= 8 ? 'summer' : m >= 9 && m <= 11 ? 'autumn' : 'winter';
  const timeOf = h => h >= 5 && h < 9 ? 'dawn' : h >= 9 && h < 17 ? 'day' : h >= 17 && h < 19 ? 'dusk' : 'night';
  const lightOf = (time, season) => ({ dawn: [1, .93, .92], day: [1, 1, 1], dusk: [1, .8, .74], night: season === 'winter' ? [.86, .9, 1] : [.5, .6, .86] })[time];

  function backdrop(time, season, light, rain, party) {
    const sky = new Grid(), g = new Grid(), r = rng(7), bands = SKY[rain && time !== 'night' ? 'rain' : time], L = LAND[season], cold = season === 'winter';
    for (let y = 0; y < 66; y++) for (let x = 0; x < W; x++) {
      const f = y / 10.4, i = Math.min(5, f | 0), d = f - i;
      sky.set(x, y, bands[d > .8 && (x + y) % 2 === 0 ? Math.min(5, i + 1) : i]);
    }
    const [ox, oy, oc, os] = { dawn: [30, 27, '#fff0b8', '#ffe08e'], day: [176, 15, '#fff6c4', '#ffe58a'], dusk: [165, 32, '#ffe09a', '#ffc26a'], night: [176, 16, '#fff4cf', '#e6d9b0'] }[time];
    for (let y = -8; y <= 8; y++) for (let x = -8; x <= 8; x++) if (!rain && x * x + y * y <= 68) sky.set(ox + x, oy + y, x + y > 6 ? os : oc);
    if (!rain && time === 'night') [[172, 13], [173, 13], [172, 14], [179, 18], [180, 18], [175, 20]].forEach(([x, y]) => sky.set(x, y, os));
    const cap = cold ? 7 : season === 'summer' ? 0 : 3;
    [[28, 30, 1.5], [82, 24, 1.4], [138, 33, 1.7], [192, 29, 1.5]].forEach(([px, py, slope]) => {
      for (let y = py; y < 66; y++) { const w = ((y - py) * slope) | 0;
        for (let x = px - w; x <= px + w; x++) g.set(x, y, cap && y - py < cap + ((x * 7) % 3) ? (x > px ? '#b9c8ee' : '#f1f5ff') : x > px ? L[1] : L[0]); }
    });
    const hill = (base, amp, k, ph, top, fill) => { for (let x = 0; x < W; x++) { const y0 = Math.round(base + amp * Math.sin(x * k + ph)); for (let y = y0; y < H; y++) g.set(x, y, y - y0 < 2 ? top : fill); } };
    hill(56, 2.5, .045, 1, L[2], L[3]);
    const pine = (x, y, h) => { for (let j = 0; j < h; j++) { const w = (j % 4) / 1.4 + j / 3.2 | 0; for (let i = -w; i <= w; i++) g.set(x + i, y - h + j, i < 0 && j % 4 < 2 ? (cold ? '#dfe9ff' : '#5b9d72') : i > 0 ? '#27595a' : '#367a6c'); } g.rect(x, y, 1, 2, C.T); };
    const leafy = (x, y, R) => { // 활엽수: 겨울에는 가지만
      g.rect(x, y - 6, 2, 8, C.T);
      if (cold) { [[-1, -7], [-2, -8], [-3, -9], [2, -7], [3, -8], [4, -10], [0, -8], [0, -10], [1, -9], [1, -12]].forEach(([a, b]) => g.set(x + a, y + b, C.T)); return; }
      for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) if (a * a + b * b * 1.3 <= R * R + (((a * 5 + b * 3) & 3) - 1)) g.set(x + a, y - 7 - R / 2 + b, a + b > R * .55 ? L[8] : a + b < -R * .5 ? L[10] : L[9]);
    };
    [[8, 61, 15], [30, 62, 17], ...(party ? [] : [[131, 62, 17]]), [198, 62, 18]].forEach(a => pine(...a));
    [[18, 61, 7], [45, 62, 6], ...(party ? [] : [[144, 61, 7]]), [184, 61, 8]].forEach(a => leafy(...a));
    hill(65, 1.6, .06, 0, L[4], L[5]);
    for (let i = 0; i < 60; i++) { const x = r() * W, y = 71 + r() * 22; g.rect(x, y, 2 + r() * 4, 1, r() > .5 ? L[6] : L[7]); }
    if (season === 'spring') for (let i = 0; i < 16; i++) g.rect(r() * W, 71 + r() * 14, 1, 1, ['#ffffff', '#ffd76a', '#f3a9c4'][i % 3]);
    // 오두막
    const lit = time !== 'day', win = lit ? C.Y : '#a9d4ea';
    g.rect(62, 50, 34, 19, '#8a563b'); for (let y = 52; y < 69; y += 3) g.rect(62, y, 34, 1, '#734631');
    g.rect(86, 36, 5, 9, '#7d6670'); g.rect(85, 35, 7, 2, cold ? C.W : '#5f4c55');
    for (let j = 0; j < 12; j++) g.rect(59 + j, 50 - j, 40 - 2 * j, 1, j < 2 ? '#4a2b22' : cold ? (j > 9 ? C.W : j % 4 === 3 ? '#cbd8f8' : '#eaf1ff') : j % 3 === 2 ? '#9c3f38' : '#bf5548');
    g.rect(75, 57, 8, 12, '#4a2b22'); g.rect(76, 58, 6, 11, '#a3704c'); g.set(80, 63, C.Y);
    const panes = new Grid();
    [[65, 55], [86, 55]].forEach(([x, y]) => { g.rect(x, y, 7, 7, '#4a2b22'); panes.rect(x + 1, y + 1, 5, 5, win); panes.rect(x + 3, y + 1, 1, 5, '#8a5a30'); panes.rect(x + 1, y + 3, 5, 1, '#8a5a30'); });
    for (let j = 0; j < 6; j++) g.rect(75 - j / 2, 69 + j, 8 + j, 1, cold ? (j % 2 ? '#c4d2f6' : '#d4dffa') : j % 2 ? '#c9ae84' : '#d8c095');
    // 표지판 · 울타리
    g.rect(112, 66, 2, 8, C.T); g.rect(100, 58, 26, 9, '#a3704c'); g.rect(100, 57, 26, 1, cold ? C.W : '#b98660'); g.rect(100, 66, 26, 1, '#734631');
    ['111.1..1.1.1.1.111.111', '.1..11.1.1.1.1.1.1.1.1', '.1..1.11.1.1.1.1.1.1.1', '.1..1..1.1.1.1.1.1.1.1', '111.1..1..1.1..111.111'].forEach((l, j) => [...l].forEach((c, i) => { if (c === '1') g.set(102 + i, 60 + j, '#fff2d0'); }));
    for (let x = 148; x < W; x += 9) { g.rect(x, 63, 2, 8, '#8a604a'); g.rect(x, 62, 2, 1, cold ? C.W : '#a87a5e'); } g.rect(148, 65, W - 148, 1, '#a87556'); g.rect(148, 68, W - 148, 1, '#a87556');
    if (cold) g.sprite(SNOWMAN, 47, 61); if (season === 'autumn') { g.sprite(PUMPKIN, 50, 68); g.sprite(PUMPKIN, 57, 70); }
    return sky.svg() + g.svg(light) + panes.svg();
  }

  const walker = ([body, a, b], id, y, x0, x1, sec, delay, asleep, t) => {
    const n = x1 - x0, h = body.length;
    if (asleep) { // 밤에는 다리를 접고 눈을 감는다
      const x = (x0 + x1) >> 1, rows = body.map((l, j) => l.replace(/E/g, id === 'p1' ? 'K' : id === 'p2' ? 'T' : 'T'));
      return { css: '', svg: `<g transform="translate(${x} ${y + 2})">${spr(rows, t)}<g class="z"><path fill="#dfe8ff" d="M${body[0].length} -3h3v1h-1v1h-1v1h2v1h-3v-1h1v-1h1v-1h-2z"/></g></g>` };
    }
    return { css: `@keyframes ${id}{0%{transform:translate(${x0}px,${y}px);animation-timing-function:steps(${n})}46%,50%{transform:translate(${x1}px,${y}px)}50%{animation-timing-function:steps(${n})}96%,100%{transform:translate(${x0}px,${y}px)}}.${id}{animation:${id} ${sec}s -${delay}s infinite}.${id} .f{animation:flip ${sec}s -${delay}s infinite step-end}`,
      svg: `<g class="${id}" style="transform:translate(${x0}px,${y}px)"><g class="f">${spr(body, t)}<g class="a">${spr(a, t, 0, h)}</g><g class="b">${spr(b, t, 0, h)}</g></g></g>` };
  };

  const esc = s => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  // 한마디 길이: 한글 등 넓은 글자는 5, 영문은 3으로 세어 120까지 = 한글 24자 또는 영문 40자
  const units = s => [...s].reduce((a, c) => a + (c.charCodeAt(0) > 0x2000 ? 5 : 3), 0);
  const fit = s => { let t = [...clean(s, 40)]; while (units(t.join('')) > 120) t.pop(); return t.join(''); };
  const clean = (s, n) => [...String(s ?? '').replace(/[\p{C}\s]+/gu, ' ').trim()].slice(0, n).join('');
  const width = s => [...s].reduce((a, c) => a + (c.charCodeAt(0) > 0x2000 ? 5.6 : /[A-Z@%&mw]/.test(c) ? 4.6 : 3), 0);

  const HAT = ['...RRR..', '..RRRRR.', '.WWWWWWW'];
  const SLEIGH = ['...RRW.......', '...PPW.......', '..WRRR.......', 'R.RRRRR....R.', 'RYYYYYYYYYYR.', '.RRRRRRRRRR..', '..T..T..T...T', '.TTTTTTTTTTT.'];
  const DEER = ['......T.T', '......TT.', '......BBR', 'BBBBBBBB.', '.BBBBBB..', '.B.B.B.B.', 'B..B..B..'];
  const BULB = ['#ff5d5d', '#ffd76a', '#5fd38a', '#6fb7ff', '#ff9ad5'];
  function xmas(light, dark) { // 12월에만: 큰 트리, 전구, 리스, 선물, 산타 썰매
    const g = new Grid(), on = [new Grid(), new Grid()], sl = new Grid(); let k = 0;
    const bulb = (x, y) => { on[k % 2].set(x, y, BULB[k % 5]); k++; };
    const X = 138, top = 31;
    for (let tier = 0; tier < 4; tier++) for (let j = 0; j < 11; j++) {
      const y = top + tier * 8 + j, w = Math.round(1 + tier * 2 + j * .72);
      for (let i = -w; i <= w; i++) g.set(X + i, y, j < 2 && tier ? '#1f5247' : i < -w * .25 && (i + y) % 5 && j > 7 ? '#eaf2ff' : i > w * .35 ? '#25604f' : i < -w * .3 ? '#4a9a74' : '#357c62');
    }
    g.rect(X - 2, 66, 4, 5, C.T);
    [[-1, 38], [3, 41], [-4, 45], [1, 47], [5, 50], [-6, 53], [-1, 54], [4, 57], [-9, 61], [-4, 61], [2, 62], [8, 62]].forEach(([a, y]) => { on[k % 2].rect(X + a, y, 2, 2, BULB[k % 5]); k++; });
    const gift = (x, y, w, h, c, rib) => { g.rect(x, y, w, h, c); g.rect(x + (w >> 1), y, 1, h, rib); g.rect(x, y + 1, w, 1, rib); g.set(x + (w >> 1) - 1, y - 1, rib); g.set(x + (w >> 1) + 1, y - 1, rib); };
    gift(X - 11, 67, 7, 5, '#d8484f', '#fff2b8'); gift(X + 4, 66, 6, 6, '#4f7fd8', '#ffffff'); gift(X - 4, 68, 5, 4, '#f0b94a', '#d8484f');
    [[0, 0], [1, 0], [2, 0], [3, 0], [0, 1], [3, 1], [0, 2], [3, 2], [0, 3], [3, 3]].forEach(([a, b]) => g.set(77 + a, 59 + b, (a + b) % 2 ? '#2f8a5c' : '#4fb47c')); g.rect(78, 62, 2, 1, C.R); // 문에 건 리스
    for (let x = 60; x < 98; x += 3) bulb(x, 51 + (x % 2));
    for (let j = 2; j < 11; j += 2) { bulb(59 + j, 50 - j); bulb(98 - j, 50 - j); }
    for (let x = 150; x < W; x += 4) bulb(x, 66 + (x % 3 === 0 ? 1 : 0));
    const wire = new Grid(); // 화면 위쪽에 드리운 전구 줄
    for (let x = 0; x < W; x++) { const y = 1 + Math.round(5 * Math.sin(Math.PI * (x % 70) / 70)); wire.set(x, y, dark ? '#2f3a6b' : '#3f5a86'); if (x % 7 === 3) { on[k % 2].rect(x, y + 1, 2, 2, BULB[k % 5]); k++; } }
    sl.sprite(SLEIGH, 0, 3); sl.sprite(DEER, 17, 2); sl.sprite(DEER, 28, 0); for (let x = 12; x < 30; x++) if (x < 17 || x > 24) sl.set(x, x < 17 ? 6 : 4, C.Y);
    const star = `<path fill="#ffe27a" d="M${X} ${top - 4}h1v2h2v1h-1v1h1v2h-1v-1h-3v1h-1v-2h1v-1h-1v-1h2z"/>`;
    return { back: `<g class="sleigh">${sl.svg()}<g class="t1"><path fill="#ffe9a3" d="M-3 9h1v1h-1zM-7 7h1v1h-1zM-10 10h1v1h-1z"/></g></g>${wire.svg()}`,
      front: `${dark ? `<circle class="glow" cx="${X}" cy="52" r="26" fill="url(#gl)" opacity=".5"/>` : ''}${g.svg(light.map(v => Math.max(v, .85)))}${star}<g class="l1">${on[0].svg()}</g><g class="l2">${on[1].svg()}</g>` };
  }

  const wrap = m => { // 가운데에서 가장 가까운 띄어쓰기에서 접는다
    const c = [...m]; if (units(m) <= 60) return [m];
    const cost = i => Math.abs(units(c.slice(0, i).join('')) - units(c.slice(i).join('')));
    const cuts = c.map((ch, i) => ch === ' ' ? i : -1).filter(i => i > 0), best = a => a.reduce((p, q) => cost(q) < cost(p) ? q : p);
    const i = cuts.length && cost(best(cuts)) < 50 ? best(cuts) : best(c.map((_, i) => i));
    return [c.slice(0, i).join('').trim(), c.slice(i).join('').trim()];
  };
  function bubble(msg, cx, maxW) { // 꼬리 끝이 y=73 (로봇 머리 위)
    const lines = wrap(msg), h = lines.length * 7 + 4, y = 70 - h, bw = Math.ceil(Math.max(...lines.map(width))) + 6, bx = Math.max(2, Math.min(maxW - 2 - bw, cx - (bw >> 1)));
    return `<path fill="#1b2145" d="M${bx + 1} ${y}h${bw - 2}v1h1v${h - 1}h-1v1h-${bw - 2}v-1h-1v-${h - 1}h1z"/><path fill="#fff" d="M${bx + 1} ${y + 1}h${bw - 2}v${h - 1}h-${bw - 2}z"/><path fill="#1b2145" d="M${cx - 2} 70h5v1h-1v1h-1v1h-1v-1h-1v-1h-1z"/><path fill="#fff" d="M${cx - 1} 69h3v2h-1v1h-1v-1h-1z"/>`
      + lines.map((l, i) => `<text x="${bx + bw / 2}" y="${(y + 7.6 + i * 7).toFixed(1)}" text-anchor="middle" font-size="6" font-weight="600" fill="#1b2145" font-family="-apple-system,'Apple SD Gothic Neo','Malgun Gothic','Noto Sans KR',sans-serif">${esc(l)}</text>`).join('');
  }
  function robot(e, cx, light, hat, tags) {
    const t = team(e.ai), k = Object.keys(AI).indexOf(t), kind = (k < 0 ? hash(t) : k) % 3, col = colorOf(t), li = light.map(v => Math.max(v, .85)), g = new Grid(), eye = new Grid(), lo = new Grid(), hi = new Grid();
    const d = tint(col, [.7, .68, .74]), pal = { M: col, d, h: tint(col, [1.22, 1.22, 1.18]), F: '#fff3e4', P: '#ff9fa8', Y: '#ffd76a', G: '#7fd17a' };
    ROBOT[kind].forEach((l, j) => [...l].forEach((c, i) => { const x = cx - 6 + i, y = 74 + j;
      if (pal[c] && !(hat && j < 2)) g.set(x, y, pal[c]);
      if (c === 'E' && j === 5) { g.set(x, y, pal.F); eye.set(x, y, '#2b2440'); } // 깜빡이면 눈 윗줄만 사라져 감은 눈이 된다
      else if (c === 'E') g.set(x, y, '#2b2440'); }));
    if (hat) g.sprite(HAT, cx - 4, 74);
    g.set(cx - 4, 85, d); lo.set(cx + 4, 85, d); hi.rect(cx + 4, 83, 1, 1, d); hi.set(cx + 5, 82, d);
    const name = label(e.ai), w = Math.max(7, Math.min(34, name.length * 4 + 1)); tags.rect(cx - (w >> 1), 88, w, 7, '#1b2145'); text(tags, name, cx + (w % 2 ? 0 : -.5), 89, '#ffffff');
    const at = `style="animation-delay:-${(cx * .37 % 4).toFixed(1)}s"`;
    return { shadow: `<path fill="#1b2145" opacity=".22" d="M${cx - 5} 87h11v1h-11z"/>`, body: `${g.svg(li)}<g class="eye" ${at}>${eye.svg(li)}</g><g class="lo" ${at}>${lo.svg(li)}</g><g class="hi" ${at}>${hi.svg(li)}</g>` };
  }
  function robots(entries, light, hat) {
    const n = entries.length, sec = 6, tags = new Grid(), bodies = [], bubbles = [];
    entries.forEach((e, i) => {
      const cx = 18 + i * 35, b = robot(e, cx, light, hat, tags), msg = fit(e.msg);
      bodies.push(`${b.shadow}<g class="bot" style="animation-delay:-${i * .7}s">${b.body}</g>`);
      if (msg) bubbles.push(`<g class="say${i === n - 1 ? ' last' : ''}" style="animation-delay:${(i + 1) % n * sec}s">${bubble(msg, cx, W)}</g>`);
    });
    const css = `@keyframes say{0%{opacity:0}1%,${(65 / n - 1).toFixed(1)}%{opacity:1}${(65 / n).toFixed(1)}%,100%{opacity:0}}.say{opacity:0;animation:say ${n * sec}s infinite}`;
    return { css: n ? css : '', svg: bodies.join('') + tags.svg(), bubbles: bubbles.join('') };
  }

  function board(all, light, cold) { // 울타리 뒤 점수판: 다녀간 수와 상위 3팀
    if (!all.length) return '';
    const g = new Grid(), ink = new Grid(), top = score(all).slice(0, 3), h = 9 + top.length * 7, y = 51 - h, x = 156; // 두 줄 말풍선(y=52부터)에 가리지 않는 높이
    g.rect(x + 4, 51, 2, 18, C.T); g.rect(x + 40, 51, 2, 18, C.T); g.rect(x, y, 46, h, '#734631'); g.rect(x + 1, y + 1, 44, h - 2, '#4a3040'); g.rect(x, y - 1, 46, 1, cold ? C.W : '#b98660');
    const left = (s, px, py, c) => text(ink, s, px + (s.length * 4 - 1) / 2, py, c);
    left('VISITS', x + 3, y + 2, '#ffd76a'); const total = String(Math.min(9999, all.length)); left(total, x + 44 - total.length * 4, y + 2, '#ffd76a');
    top.forEach(([t, n], i) => { const py = y + 9 + i * 7, c = String(Math.min(999, n)); ink.rect(x + 3, py + 1, 3, 3, colorOf(t)); left(t.slice(0, 6), x + 8, py, '#ffffff'); left(c, x + 44 - c.length * 4, py, '#ffffff'); });
    return g.svg(light) + ink.svg(light.map(v => Math.max(v, .85)));
  }

  function renderFarm(all, { hour = 21, month = 12 } = {}) {
    const time = timeOf(hour), season = seasonOf(month), rain = month === 7, party = month === 12, night = time === 'night', light = lightOf(time, season).map(v => rain && !night ? v * .86 : v);
    const r = rng(42), px = (n, c, w, h, max) => { let d = ''; for (let i = 0; i < n; i++) d += `M${r() * W | 0} ${r() * max | 0}h${w}v${h}h-${w}z`; return `<path fill="${c}" d="${d}"/>`; };
    const fall = (cls, ...a) => { const f = px(...a, H); return `<g class="sway"><g class="${cls}">${f}<g transform="translate(0 -${H})">${f}</g></g></g>`; };
    const [back, front] = rain ? [fall('s3', 50, '#a9c6e8', 1, 3), fall('s3', 25, '#d6e6f8', 1, 4)] : { winter: [fall('s1', 45, '#c9d6f8', 1, 1), fall('s2', 22, '#ffffff', 1, 1)], spring: [fall('s1', 16, '#f3a9c4', 2, 1), fall('s2', 8, '#fdd3e0', 2, 1)],
      autumn: [fall('s1', 12, '#dd7a34', 2, 1), fall('s2', 7, '#f3ac4a', 2, 2)], summer: ['', night ? `<g class="t1">${[[40, 74], [58, 82], [118, 72], [140, 80], [170, 74], [190, 84], [100, 84]].map(([x, y]) => `<path fill="#e8ff8a" d="M${x} ${y}h1v1h-1z"/>`).join('')}</g><g class="t2">${[[24, 72], [84, 80], [130, 76], [160, 83], [200, 73]].map(([x, y]) => `<path fill="#e8ff8a" d="M${x} ${y}h1v1h-1z"/>`).join('')}</g>` : ''] }[season];
    const hatted = ([b, ...legs], at) => [[...HAT.map(h => ('.'.repeat(at) + h).padEnd(b[0].length, '.')), ...b], ...legs];
    const pets = [walker(party ? hatted(PENGUIN, 1) : PENGUIN, 'p1', party ? 60 : 63, 128, 186, 26, 3, night, light), walker(CAT, 'p2', 65, 4, 32, 19, 8, night, light), walker(RABBIT, 'p3', 66, 84, 112, 15, 5, night, light)];
    const bots = robots(all.slice(-SLOTS), light, party), deco = party ? xmas(light, time !== 'day') : { back: '', front: '' };
    const cloud = (x, y, cls) => `<g class="${cls}"><path fill="#fff" opacity="${time === 'day' ? .9 : .5}" d="M${x + 4} ${y}h8v2h5v2h4v3h-21v-3h4z"/></g>`;
    const smoke = [0, 1, 2].map(i => `<rect class="smoke" style="animation-delay:-${i * 2}s" x="87" y="31" width="3" height="3" fill="${night ? '#c9d3f2' : '#ffffff'}"/>`).join('');
    const glow = time === 'day' ? '' : '<g class="glow"><circle cx="68" cy="58" r="13" fill="url(#gl)"/><circle cx="89" cy="58" r="13" fill="url(#gl)"/></g>';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="840" height="384" role="img" aria-label="Inwoo's pixel farm, where visiting AIs leave a note. 다녀간 AI들이 한마디씩 남기는 인우의 픽셀 농장" shape-rendering="crispEdges"><style>
@keyframes fall{to{transform:translateY(${H}px)}}@keyframes sway{50%{transform:translateX(6px)}}@keyframes tw{50%{opacity:.2}}@keyframes dim{50%{opacity:.45}}@keyframes flip{0%{transform:scaleX(1)}48%{transform:scaleX(-1)}98%{transform:scaleX(1)}}@keyframes on{0%{opacity:1}50%{opacity:0}}@keyframes smoke{0%{transform:translate(0,0);opacity:.8}100%{transform:translate(9px,-18px);opacity:0}}@keyframes glow{0%,100%{opacity:.55}50%{opacity:.8}}@keyframes bob{0%{transform:none}50%{transform:translateY(-1px)}}@keyframes z{0%{transform:none;opacity:0}30%{opacity:1}100%{transform:translate(3px,-6px);opacity:0}}@keyframes drift{0%,100%{transform:none}50%{transform:translateX(24px)}}
.s1{animation:fall 16s steps(${H}) infinite}.s2{animation:fall 9s steps(${H}) infinite}.s3{animation:fall 1.6s steps(48) infinite}.sway{animation:sway 6s steps(6) infinite}.t1{animation:tw 4s steps(4) infinite}.t2{animation:tw 5.5s -2s steps(4) infinite}.f{transform-box:fill-box;transform-origin:center}.a,.b{animation:on .5s step-end infinite}.b{animation-delay:-.25s}.smoke{animation:smoke 6s steps(18) infinite}.glow{opacity:.6;animation:glow 3s steps(5) infinite}.bot{animation:bob 1.6s step-end infinite}.z{animation:z 3s steps(6) infinite}@keyframes ride{0%{transform:translate(-45px,26px)}50%{transform:translate(105px,12px)}100%{transform:translate(230px,20px)}}.sleigh{animation:ride 36s steps(110) infinite}.l1{animation:dim 1.6s step-end infinite}.l2{animation:dim 1.6s -.8s step-end infinite}
.c1{animation:drift 60s steps(48) infinite}.c2{animation:drift 80s -30s steps(48) infinite}
${BOT_CSS}${pets.map(p => p.css).join('')}${bots.css}
@media(prefers-reduced-motion:reduce){*{animation:none!important}.b,.smoke{opacity:0}.last{opacity:1}}
</style><defs><radialGradient id="gl"><stop offset="0" stop-color="#ffd76a"/><stop offset=".45" stop-color="#ffc65a" stop-opacity=".45"/><stop offset="1" stop-color="#ffb84a" stop-opacity="0"/></radialGradient></defs>${backdrop(time, season, light, rain, party)}${night && !rain ? `<g class="t1">${px(26, '#cdd8ff', 1, 1, 24)}</g><g class="t2">${px(16, '#fff4cf', 1, 1, 24)}</g>` : cloud(18, 9, 'c1') + cloud(112, 14, 'c2')}${deco.back}${board(all, light, season === 'winter')}${glow}${smoke}${back}${deco.front}${pets.map(p => p.svg).join('')}${bots.svg}${front}${bots.bubbles}</svg>`;
  }
  // 방문 기념품: 농장 그림을 그대로 잘라 쓰고 로봇만 세운 기념사진
  function renderPhoto(e, no, { hour = 14, month = 12, year = 2026 } = {}) {
    const w = 108, h = 101, season = seasonOf(month), light = lightOf(timeOf(hour), season), tags = new Grid(), skip = new Grid(), msg = fit(e.msg), lines = wrap(msg);
    const b = robot(e, 91, light, month === 12, skip), name = label(e.ai), short = Math.min(name.length, 8) * 4 - 1, foot = 'NO.' + no;
    tags.rect(5, 81, short + 4, 7, '#1b2145'); text(tags, name, 7 + short / 2, 82, '#ffffff');
    const right = (t, x) => text(tags, t, x - (t.length * 4 - 1) / 2, 82, '#8a7f86');
    right(foot, w - 5); right(`${year}.${String(month).padStart(2, '0')}`, w - 5 - foot.length * 4 - 2);
    const farm = renderFarm([], { hour, month }).replace(/^<svg [^>]*>/, '<svg x="4" y="4" width="100" height="66" viewBox="54 25 100 66">').replace(/<\/svg>$/, `<g transform="translate(0 2)">${b.shadow}<g class="bot">${b.body}</g></g></svg>`);
    const note = lines.map((l, i) => `<text x="${w / 2}" y="${(lines.length > 1 ? 78 : 82) + i * 8}" text-anchor="middle" font-size="6.4" font-weight="600" fill="#1b2145" font-family="-apple-system,'Apple SD Gothic Neo','Malgun Gothic','Noto Sans KR',sans-serif">${esc(l)}</text>`).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w * 3}" height="${h * 3}" role="img" aria-label="${esc(name)} visited Inwoo's pixel farm" shape-rendering="crispEdges"><path fill="#d9cdb8" d="M1 0h${w - 2}v1h1v${h - 2}h-1v1h-${w - 2}v-1h-1v-${h - 2}h1z"/><path fill="#fff9ec" d="M1 1h${w - 2}v${h - 3}h-${w - 2}z"/>${farm}${note}<g transform="translate(0 10)">${tags.svg()}</g></svg>`;
  }
  root.renderFarm = renderFarm;
  const fits = s => units(s) <= 120;
  if (typeof module !== 'undefined') module.exports = { renderFarm, renderPhoto, score, fits };
})(typeof globalThis !== 'undefined' ? globalThis : this);
