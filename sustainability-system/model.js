export function normalize(value, weak, target) {
  if (![value, weak, target].every(Number.isFinite) || weak === target) return null;
  return Math.max(0, Math.min(100, 100 * (value - weak) / (target - weak)));
}

function summarize(items, periodIndex) {
  const valid = items.map(item => ({
    score: normalize(item.values?.[periodIndex] ?? null, item.weak, item.target),
    critical: Number.isFinite(item.criticalBelow)
  }));
  const present = valid.filter(item => item.score !== null);
  const enough = items.length > 0 && present.length * 5 >= items.length * 4 &&
    valid.every(item => !item.critical || item.score !== null);
  return {
    score: enough ? present.reduce((sum, item) => sum + item.score, 0) / present.length : null,
    present: present.length,
    count: items.length
  };
}

export function calculateIndex(indicators, periodIndex) {
  const internal = summarize(indicators.filter(item => item.dimension === 'internal'), periodIndex);
  const outcomes = summarize(indicators.filter(item => item.dimension === 'outcomes'), periodIndex);
  return {
    internal, outcomes,
    score: internal.score !== null && outcomes.score !== null ? (internal.score + outcomes.score) / 2 : null,
    present: internal.present + outcomes.present,
    count: internal.count + outcomes.count
  };
}
