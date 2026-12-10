// Once a day: remind people who signed up but never clicked their confirmation link.
// At most two reminders per sign-up, then nothing. Rules in netlify/shared/confirm-reminders.js.
import { sendConfirmReminders } from '../shared/confirm-reminders.js';

export default async () => {
  try {
    const result = await sendConfirmReminders();
    console.log(JSON.stringify({ sent: result.sent, failed: result.failed, due: result.due.length }));
  } catch (err) {
    console.error('Confirm reminders failed:', err);
  }
  return new Response('ok');
};

// 16:05 UTC: 10:05 am Central in winter, 11:05 am in summer.
export const config = { schedule: '5 16 * * *' };
