// Vercel function: the leaderboards (see leaderboard.js for the rules). Anyone can look; only accounts are on them.
//   GET /api/leaderboard?board=daily[&day=N]   -> a daily climb's board (today's by default; days that have started)
//   GET /api/leaderboard?board=unlimited       -> the all-time board of best unlimited runs
// Both answer { board, day?, players, rows: [{ rank, username, cmu, score, prompts?, me? }], me: row | null }:
// the top BOARD_SIZE players, and the signed-in player's own row (me) wherever they stand, or null when they're not on it.
// The sets are filled by api/account.js as signed-in players finish games.
import { dayNumber } from '../logic.js';
import { K } from '../accounts.js';
import { BOARD_SIZE, BOARDS, rankRows } from '../leaderboard.js';
import { publicDay } from '../schedule.js';
import { redis, storeReady } from './_lib.js';
import { currentUser } from './_auth.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store'); // the answer names the signed-in player
  if (req.method !== 'GET') { res.setHeader('Allow', 'GET'); return res.status(405).json({ error: 'method not allowed' }); }
  if (!storeReady()) return res.status(503).json({ error: 'Leaderboards aren’t available right now.' });
  const q = req.query ?? {};
  const board = BOARDS.includes(q.board) ? q.board : 'daily';
  const today = dayNumber(new Date());
  const day = q.day === undefined || q.day === '' ? today : Number(q.day);
  if (board === 'daily' && !publicDay(day, today)) return res.status(400).json({ error: 'bad day' });
  const key = board === 'daily' ? K.boardDay(day) : K.boardUnlimited;
  try {
    const me = await currentUser(req);
    const [flat, players, mine] = await redis([
      ['ZREVRANGE', key, 0, BOARD_SIZE - 1, 'WITHSCORES'],
      ['ZCARD', key],
      ['ZSCORE', key, me?.uid ?? '-'],
    ]);
    const ids = [];
    for (let i = 0; i < (flat?.length ?? 0); i += 2) ids.push(flat[i]);
    const myScore = me && mine !== null && mine !== undefined ? Number(mine) : null;
    const below = myScore !== null && !ids.includes(me.uid); // on the board, under the rows shown
    const details = await redis([
      ...ids.map((uid) => ['HMGET', K.user(uid), 'name', 'cmu']),
      ...(board === 'unlimited' ? ids.map((uid) => ['HGET', K.unlimited(uid), 'boardPrompts']) : []),
      ...(below ? [['ZCOUNT', key, `(${myScore}`, '+inf'], ['HGET', K.unlimited(me.uid), 'boardPrompts']] : []),
    ]);
    const info = {};
    ids.forEach((uid, i) => {
      const [name, cmu] = details[i] ?? [];
      info[uid] = { name, cmu: cmu === '1', prompts: board === 'unlimited' ? details[ids.length + i] : undefined };
    });
    const rows = rankRows(flat, info).map(({ id, ...row }) => (me && id === me.uid ? { ...row, me: true } : row));
    let mineRow = rows.find((r) => r.me) ?? null;
    if (below) {
      const [above, prompts] = details.slice(-2);
      mineRow = { rank: (Number(above) || 0) + 1, username: me.user.name, cmu: me.user.cmu === '1', score: myScore, me: true };
      if (board === 'unlimited' && prompts) mineRow.prompts = Number(prompts) || 0;
    }
    return res.status(200).json({ board, ...(board === 'daily' ? { day, today } : {}), players: Number(players) || 0, rows, me: mineRow });
  } catch {
    return res.status(502).json({ error: 'Leaderboards aren’t available right now.' });
  }
}
