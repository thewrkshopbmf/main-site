// ONE-TIME: sends the Dec 11 Weekend 4-3-2-1 on Sunday, Dec 13, 2026 at 2:05 pm Central.
// See netlify/shared/weekend-catchup.js. Runs only on the live site (scheduled functions run
// only on the published production deploy) and only on that date. Delete after the send.
import { runCatchup, SEND_DATE } from '../shared/weekend-catchup.js';
import { centralNow } from '../shared/daily-list.js';

export default async () => {
  const { date } = centralNow();
  if (date !== SEND_DATE) return new Response(`Not ${SEND_DATE} in Chicago (${date}); nothing to do.`);
  try {
    return Response.json(await runCatchup());
  } catch (err) {
    console.error('Weekend catch-up failed:', err);
    return new Response('failed', { status: 500 });
  }
};

// 20:05 UTC on Dec 13 = 2:05 pm Central (CST).
export const config = { schedule: '5 20 13 12 *' };
