import { readFileSync, statSync } from 'node:fs';

const root = new URL('./', import.meta.url);
const days = JSON.parse(readFileSync(new URL('days.json', root), 'utf8'));
const grades = new Set([3, 8, 15]);
const inputDate = process.argv[2];

function check(condition, message) {
  if (!condition) throw new Error(message);
}

function requiredText(object, field, context) {
  check(typeof object[field] === 'string' && object[field].trim(), `${context}: missing ${field}`);
}


function validateGame(day, name) {
  const { game } = day;
  check(game, `${name}: missing interactive game`);
  for (const field of ['opening','question','allocationTitle','allocationIntro','unit']) requiredText(game, field, name);
  for (const [field, length] of [['brief', 3], ['rounds', 3], ['times', 3]]) {
    check(Array.isArray(game[field]) && game[field].length === length &&
      game[field].every(text => typeof text === 'string' && text.trim()), `${name}: expected ${length} ${field} entries`);
  }
  check(Array.isArray(game.moves) && game.moves.length === day.options.length, `${name}: every decision needs one move`);
  check(Array.isArray(game.levers) && game.levers.length >= 3 && game.levers.length <= 4, `${name}: expected 3–4 allocation targets`);
  const leverIds = new Set(game.levers.map(lever => lever.id));
  check(leverIds.size === game.levers.length, `${name}: duplicate allocation target`);
  for (const lever of game.levers) {
    for (const field of ['id','title','action','ready','gap']) requiredText(lever, field, name);
    check([1, 2, 3].includes(lever.target) && [1, 2, 3].includes(lever.weight), `${name}: invalid target or weight`);
  }
  for (const move of game.moves) {
    for (const field of ['title','effect']) requiredText(move, field, name);
    check(move.boost === null || leverIds.has(move.boost), `${name}: unknown bonus target`);
  }
  const totalNeed = game.levers.reduce((total, lever) => total + lever.target, 0);
  check(Number.isInteger(game.budget) && game.budget >= 3 && game.budget <= 7 && game.budget < totalNeed,
    `${name}: game must have a feasible, scarce allocation budget`);
  check(game.budget === totalNeed - 1 && day.options.some((option, i) => option.grade === 15 && game.moves[i].boost !== null),
    `${name}: best first move plus optimal allocation must be able to earn 100`);
  check(game.update && leverIds.has(game.update.watchLever), `${name}: missing update or signal target`);
  for (const field of ['title','story','question']) requiredText(game.update, field, name);
  check(Array.isArray(game.update.choices) && game.update.choices.length === 3, `${name}: expected three update decisions`);
  check(game.update.choices.filter(choice => choice.score === 30).length === 1, `${name}: expected one preferred update decision`);
  for (const choice of game.update.choices) {
    for (const field of ['title','detail','effect']) requiredText(choice, field, name);
    check(Number.isInteger(choice.score) && choice.score >= 0 && choice.score <= 30, `${name}: invalid update score`);
    if (choice.needs) {
      check(leverIds.has(choice.needs.lever), `${name}: unknown response dependency`);
      check(Number.isInteger(choice.needs.penalty) && choice.needs.penalty > 0 && choice.needs.penalty <= choice.score,
        `${name}: invalid readiness penalty`);
      requiredText(choice.needs, 'effect', name);
    }
  }
  check(game.badge && Number.isInteger(game.badge.threshold) && game.badge.threshold >= 80 &&
    game.badge.threshold <= 100, `${name}: invalid case badge`);
  requiredText(game.badge, 'title', name);
  check(game.aftershock, `${name}: missing mission for the rest of the day`);
  requiredText(game.aftershock, 'question', name);
  check(Array.isArray(game.aftershock.actions) && game.aftershock.actions.length === 3 &&
    new Set(game.aftershock.actions).size === 3 && game.aftershock.actions.every(action =>
      typeof action === 'string' && action.trim() && action.trim().split(/\s+/).length <= 12
    ), `${name}: expected three distinct, brief follow-through actions`);

}

check(Array.isArray(days) && days.length > 0, 'Expected a non-empty array of days');
let previousDate = '';
for (const [index, day] of days.entries()) {
  const name = `Day ${index + 1}`;
  check(day.id === index + 1, `${name}: expected consecutive ID`);
  check(typeof day.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(day.date), `${name}: invalid date format`);
  const date = new Date(day.date + 'T12:00:00Z');
  check(Number.isFinite(+date) && date.toISOString().slice(0, 10) === day.date, `${name}: invalid calendar date`);
  check(day.date > previousDate, `${name}: dates must be unique and ascending`);
  previousDate = day.date;

  for (const field of ['title','topic','minutes','hook','story','question','insight','trap','takeaway','reflection','teaser','image','imageAlt']) {
    requiredText(day, field, name);
  }
  check(day.hook.trim().split(/\s+/).length <= 35, `${name}: hook exceeds 35 words`);
  check(day.story.trim().split(/\s+/).length <= 140, `${name}: story exceeds 140 words`);
  // The editorial opening and the compact hero hook are separate. Existing
  // editions retain the exact approved opening in narrative.
  if ('narrative' in day) {
    requiredText(day,'narrative',name);
    check(day.narrative.trim().split(/\s+/).length <= 100, name + ': narrative exceeds 100 words');
    requiredText(day,'conclusion',name);
    requiredText(day,'objective',name);
    check(day.objective.trim().split(/\s+/).length<=18,name+': learning objective exceeds 18 words');
    check(day.source && typeof day.source === 'object', name + ': missing learning source');
    for (const field of ['title','publisher','url','note']) requiredText(day.source,field,name+' source');
    check(/^https:\/\//.test(day.source.url),name+': source must use HTTPS');
    if('secondary' in day.source){
      check(Array.isArray(day.source.secondary)&&day.source.secondary.length>=1&&day.source.secondary.length<=3,name+': invalid supplementary sources');
      const urls=new Set([day.source.url]);
      for(const src of day.source.secondary){for(const field of ['title','publisher','url','note'])requiredText(src,field,name+' supplementary source');check(/^https:\/\//.test(src.url)&&!urls.has(src.url),name+': invalid or duplicate supplementary source');urls.add(src.url);}
    }
  }

  check(/^images\/day-\d+\.webp$/.test(day.image), `${name}: use a local WebP image`);
  check(day.image === `images/day-${String(day.id).padStart(3, '0')}.webp`, `${name}: image filename must match its ID`);
  const image = new URL(day.image, root);
  const bytes = statSync(image).size;
  check(bytes > 12 && bytes <= 250_000, `${name}: expected an image under 250 KB`);
  const header = readFileSync(image).subarray(0, 12);
  check(header.toString('ascii', 0, 4) === 'RIFF' && header.toString('ascii', 8, 12) === 'WEBP', `${name}: invalid WebP`);

  check(Array.isArray(day.metrics) && day.metrics.length >= 2 && day.metrics.length <= 5, `${name}: expected 2–5 metrics`);
  for (const metric of day.metrics) {
    for (const field of ['label','value']) requiredText(metric, field, name);
    if ('bar' in metric) check(Number.isFinite(metric.bar) && metric.bar >= 0 && metric.bar <= 100, `${name}: invalid percentage bar`);
  }
  check(Array.isArray(day.options) && day.options.length >= 3 && day.options.length <= 5, `${name}: expected 3–5 decisions`);
  check(new Set(day.options.map(option => option.label)).size === day.options.length, `${name}: duplicate decision`);
  check(day.options.filter(option => option.grade === 15).length === 1, `${name}: expected one preferred decision`);
  for (const option of day.options) {
    for (const field of ['label','why','next']) requiredText(option, field, name);
    check(grades.has(option.grade), `${name}: invalid decision score`);
  }
  check(Array.isArray(day.shift) && day.shift.length >= 2 && day.shift.length <= 3, `${name}: expected 2–3 changes of condition`);
  for (const scenario of day.shift) {
    for (const field of ['label','effect']) requiredText(scenario, field, name);
  }
  // Quick-only published cases use a deliberate empty game marker to enter
  // the quick renderer, not a fully specified allocation game. Explicit mode
  // prevents accidental acceptance of a broken full-game schema.
  if(day.experience==='quick'||day.experience==='handover'){
    check(day.quick && day.game && typeof day.game==='object' && !Array.isArray(day.game) && Object.keys(day.game).length===0,name+': invalid quick-only marker');
    check(day.experience==='handover'?day.id===2:day.id!==2,name+': mismatched handover variant');
  } else {
    check(!day.experience,name+': unknown experience variant');
    validateGame(day,name);
  }
  if (day.quick) {
    const quick = day.quick;
    for (const field of ['unit','time','question','prompt','metric','reserve']) requiredText(quick, field, name);
    check(Number.isFinite(quick.initial) && Number.isFinite(quick.target) && quick.initial > 0 && quick.target > 0 &&
      (quick.target <= quick.initial || (quick.evidence && Number.isFinite(quick.evidence.total) && quick.target <= quick.evidence.total)), name + ': invalid reference values');
    check(quick.choices.length === 3 && new Set(quick.choices.map(item => item.key)).size === 3, name + ': expected three unique decisions');
    for (const choice of quick.choices) {
      check(Number.isInteger(choice.key) && day.options[choice.key] && Number.isFinite(choice.balance), name + ': invalid decision');
      for (const field of ['label','title','detail','short']) requiredText(choice, field, name);
      check(choice.tasks.length === 2 && choice.tasks.every(([label, amount, title, detail]) =>
        label && Number.isFinite(amount) && title && detail), name + ': incomplete follow-up');
    }
    const textList=(list,count)=>Array.isArray(list)&&list.length===count&&list.every(t=>typeof t==='string'&&t.trim());
    const matrix=(list)=>Array.isArray(list)&&list.length===quick.choices.length&&list.every((row,i)=>textList(row,quick.choices[i].tasks.length));
    if(quick.evidence){
      const e=quick.evidence;
      check(Number.isInteger(e.total)&&e.total>0,name+': invalid evidence total');
      for(const field of ['subject','reason'])requiredText(e,field,name+' evidence');
      for(const field of ['opening','revised']){
        const rows=e[field];
        check(Array.isArray(rows)&&rows.length>0&&rows.every(r=>typeof r.label==='string'&&r.label.trim()&&Number.isInteger(r.count)&&r.count>=0&&['confirmed','pending','outside'].includes(r.tone)),name+': invalid evidence rows');
        check(rows.reduce((sum,r)=>sum+r.count,0)===e.total,name+': evidence rows must conserve total');
      }
      check(textList(e.firstLabels,quick.choices.length)&&matrix(e.outcomeLabels),name+': missing evidence decision/outcome labels');
    }
    if(quick.cashReview){
      const c=quick.cashReview;
      check(Number.isFinite(c.delta)&&c.delta>0,name+': invalid cash shock');
      for(const field of ['first','after'])requiredText(c,field,name+' cash review');
      check(textList(c.tradeoffs,quick.choices.length)&&matrix(c.outcomes)&&matrix(c.minutes),name+': incomplete cash review matrix');
    }
  }
}

if (inputDate) check(days.some(day => day.date === inputDate), `Missing challenge for ${inputDate}`);
console.log(`Validated ${days.length} CEO Daily Challenge edition(s).`);
