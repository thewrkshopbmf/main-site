// Sends today's Daily at 6:35 am Central (just after the 6:30 am Substack post, so the email can carry its cover image), then re-checks each hour until noon
// so anyone missed (or a Daily released later in the morning) still gets it.
import { sendTodaysDaily } from '../shared/daily-list.js';

export default async () => {
  try {
    const result = await sendTodaysDaily({ reason: 'hourly-sweep' });
    console.log(JSON.stringify(result));
  } catch (err) {
    console.error('Daily email sweep failed:', err);
  }
  return new Response('ok');
};

// :35 past each hour, 10:35–18:35 UTC. That's 5:35 am–1:35 pm in summer (CDT) and
// 4:35 am–12:35 pm in winter (CST); the sender itself skips anything before 6:30 or after noon,
// so the first send is 6:35 am Central all year.
export const config = { schedule: '35 10-18 * * *' };
