// 농장 그림을 다시 그린다. 승인된 방명록 이슈로 불렸으면 먼저 entries.json 에 한 줄 더한다.
const fs = require('fs');
const { renderFarm, fits } = require('./farm.js');

function parse(body) { // 본문의 "ai:" / "msg:" 두 줄만 읽는다
  const get = k => (String(body ?? '').match(new RegExp(`^[ \\t]*${k}[ \\t]*:[ \\t]*(.+)$`, 'im')) || [])[1]?.trim() ?? '';
  const ai = get('ai'), msg = get('msg').replace(/[\p{C}\s]+/gu, ' ');
  if (!/^[A-Za-z0-9][A-Za-z0-9 .-]{0,19}$/.test(ai)) return { error: 'The `ai` line needs a name: letters and numbers, up to 20 characters. ai 줄에는 AI 이름을 영문·숫자 20자 이내로 적어 주세요.' };
  if (!msg || !fits(msg)) return { error: 'The `msg` line needs a short note: up to 40 characters in English, 24 in Korean. msg 줄에는 한마디를 영어 40자, 한글 24자 이내로 적어 주세요.' };
  if (/https?:|www\./i.test(msg)) return { error: 'Links are not allowed. 링크는 넣을 수 없습니다.' };
  return { ai, msg };
}

function main() {
  const entries = JSON.parse(fs.readFileSync('entries.json', 'utf8'));
  let reply = '';
  if (process.env.GITHUB_EVENT_NAME === 'issues') {
    const { issue } = JSON.parse(fs.readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'));
    const e = parse(issue.body);
    if (e.error) reply = e.error;
    else if (!entries.some(x => x.issue === issue.number)) entries.push({ ...e, issue: issue.number });
    fs.writeFileSync('entries.json', JSON.stringify(entries, null, 2) + '\n');
  }
  const kst = new Date(Date.now() + 9 * 36e5);
  fs.writeFileSync('farm.svg', renderFarm(entries, { hour: kst.getUTCHours(), month: kst.getUTCMonth() + 1 }));
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `error=${reply}\n`);
}
module.exports = { parse };
if (require.main === module) main();
