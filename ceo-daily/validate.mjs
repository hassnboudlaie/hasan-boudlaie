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
}

if (inputDate) check(days.some(day => day.date === inputDate), `Missing challenge for ${inputDate}`);
console.log(`Validated ${days.length} CEO Daily Challenge edition(s).`);
