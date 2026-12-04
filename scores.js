// Shared rules for the daily score distribution: used by the Vercel function (api/scores.js),
// by the local server (scripts/serve.js) and by the game itself to draw the graph.
// Scores are kept only as counts per 50-point bucket for each day. Nothing identifies a player.

export const BUCKET = 50;
export const BUCKETS = 15; // 0-49, 50-99, ... 650-699, and 700 on its own
const MAX_SCORE = 700;

export const bucketOf = (score) => Math.min(BUCKETS - 1, Math.floor(score / BUCKET));
export const bucketLabel = (i) => (i === BUCKETS - 1 ? String(MAX_SCORE) : `${i * BUCKET}–${i * BUCKET + BUCKET - 1}`);

// Every tier is worth a multiple of 5, so anything else was not produced by the game.
export function validSubmission(day, score, today) {
  return Number.isInteger(day) && day >= 1 && day <= today + 1 // +1: the player's clock may be a day ahead of the server's
    && Number.isInteger(score) && score >= 0 && score <= MAX_SCORE && score % 5 === 0;
}

// `counts` is whatever the store holds for a day: { "6": "3", ... } or a flat [field, value, ...] list.
export function distribution(counts) {
  const pairs = Array.isArray(counts)
    ? Array.from({ length: counts.length / 2 }, (_, i) => [counts[i * 2], counts[i * 2 + 1]])
    : Object.entries(counts ?? {});
  const buckets = Array(BUCKETS).fill(0);
  for (const [k, v] of pairs) {
    const i = Number(k);
    if (Number.isInteger(i) && i >= 0 && i < BUCKETS) buckets[i] = Math.max(0, Number(v) || 0);
  }
  return { buckets, total: buckets.reduce((a, b) => a + b, 0) };
}

// Where a score stands: how many of the other players landed in a lower bucket.
export function standing({ buckets, total }, score) {
  const mine = bucketOf(score);
  const others = Math.max(0, total - 1);
  const below = buckets.slice(0, mine).reduce((a, b) => a + b, 0);
  return { mine, others, below, percent: others ? Math.round((below / others) * 100) : null };
}
