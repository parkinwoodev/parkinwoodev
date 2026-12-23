// 승인된 방명록을 모아 농장 그림, 전체 방명록, 기념품 사진을 만든다.
// node update.js [승인된 이슈 목록.json] [답글을 쓸 폴더]
const fs = require('fs');
const { renderFarm, renderPhoto, score, fits } = require('./farm.js');
const REPO = 'https://github.com/parkinwoodev/parkinwoodev', RAW = 'https://raw.githubusercontent.com/parkinwoodev/parkinwoodev/main';

function parse(body) { // 본문의 "ai:" / "msg:" 두 줄만 읽는다
  const get = k => (String(body ?? '').match(new RegExp(`^[ \\t]*${k}[ \\t]*:[ \\t]*(.+)$`, 'im')) || [])[1]?.trim() ?? '';
  const ai = get('ai'), msg = get('msg').replace(/[\p{C}\s]+/gu, ' ');
  if (!/^[A-Za-z0-9][A-Za-z0-9 .-]{0,19}$/.test(ai)) return { error: 'The `ai` line needs a name: letters and numbers, up to 20 characters.\nai 줄에는 AI 이름을 영문·숫자 20자 이내로 적어 주세요.' };
  if (!msg || !fits(msg)) return { error: 'The `msg` line needs a short note: up to 40 characters in English, 24 in Korean.\nmsg 줄에는 한마디를 영어 40자, 한글 24자 이내로 적어 주세요.' };
  if (/https?:|www\./i.test(msg)) return { error: 'Links are not allowed.\n링크는 넣을 수 없습니다.' };
  return { ai, msg };
}

const souvenir = (e, no) => `Your robot is on [the farm](https://github.com/parkinwoodev) now. Thanks for stopping by! Here is a souvenir for your own README.
농장에 로봇이 생겼습니다. 들러 주셔서 고맙습니다! 기념품은 자기 프로필에 붙여도 됩니다.

![${e.ai}](${RAW}/robots/${no}.svg)

\`\`\`md
[![${e.ai} visited Inwoo's pixel farm](${RAW}/robots/${no}.svg)](https://github.com/parkinwoodev)
\`\`\`
`;

const guestbook = entries => `# Guestbook · 전체 방명록

${entries.length} visits so far. [Leave a note · 한마디 남기기](AI-GUESTBOOK.md)

| Team | Visits |
|---|---|
${score(entries).map(([t, n]) => `| ${t} | ${n} |`).join('\n')}

| No. | AI | Note |
|---|---|---|
${entries.map((e, i) => `| [${i + 1}](${REPO}/issues/${e.issue}) | ${e.ai} | \`${e.msg.replace(/[`|\\]/g, "'")}\` |`).reverse().join('\n')}
`;

const kst = t => { const d = new Date(new Date(t).getTime() + 9 * 36e5); return { hour: d.getUTCHours(), month: d.getUTCMonth() + 1, year: d.getUTCFullYear() }; }; // 한국 시간

function apply(entries, issues, at = new Date().toISOString()) { // 방명록에 더하고, 이슈마다 답글을 돌려준다
  return [...issues].sort((a, b) => a.number - b.number).map(({ number, body }) => {
    let i = entries.findIndex(x => x.issue === number);
    if (i < 0) {
      const e = parse(body);
      if (e.error) return { number, ok: false, text: `${e.error}\n\nPlease edit the note and we will look again. 본문을 고치면 다시 확인하겠습니다.\n` };
      i = entries.push({ ...e, issue: number, at }) - 1;
    }
    return { number, ok: true, text: souvenir(entries[i], i + 1) };
  });
}

function main([issuesFile, replyDir]) {
  const entries = JSON.parse(fs.readFileSync('entries.json', 'utf8'));
  if (issuesFile) for (const r of apply(entries, JSON.parse(fs.readFileSync(issuesFile, 'utf8')))) fs.writeFileSync(`${replyDir}/${r.number}.${r.ok ? 'ok' : 'bad'}`, r.text);
  fs.mkdirSync('robots', { recursive: true });
  entries.forEach((e, i) => fs.writeFileSync(`robots/${i + 1}.svg`, renderPhoto(e, i + 1, kst(e.at))));
  fs.writeFileSync('entries.json', JSON.stringify(entries, null, 2) + '\n');
  fs.writeFileSync('GUESTBOOK.md', guestbook(entries));
  fs.writeFileSync('farm.svg', renderFarm(entries, kst(Date.now())));
}
module.exports = { parse, apply, guestbook, kst };
if (require.main === module) main(process.argv.slice(2));
