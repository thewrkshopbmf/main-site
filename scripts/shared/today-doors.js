// scripts/shared/today-doors.js
// The picture "doors" on /today/ (the page the morning text links to).
// One big door matched to the day's topic, then the same three doors every day.
// Men won't go looking for help, so each door says what he might be thinking, not a tool's name.
// Pictures: assets/today/<image>.jpg. To steer one day by hand, use "next_steps" in the Daily's JSON
// (see next-steps.js); the first key with a door below wins.
import { pickNextSteps } from './next-steps.js';

export const BIG_DOORS = {
  prayer: { href: '/prayer/', image: 'prayer', say: '“I don’t know how to pray about this.”',
    text: 'Short, honest help for going deeper than the request.', button: 'Help me pray', alt: 'A man kneeling on a hill at sunrise' },
  afterAmen: { href: '/after-the-amen/', image: 'after-the-amen', say: '“I prayed. Now what?”',
    text: 'What to do after you give it to God: a private reflection on trusting Him with it.', button: 'Show me', alt: 'A man walking a path from a small chapel toward the sunrise' },
  belief: { href: '/belief/', image: 'belief', say: '“I believe. But I’m struggling.”',
    text: 'See where your trust holds and where it gives way under pressure. Private.', button: 'Start here', alt: 'A man crossing a rope bridge toward the light' },
  kingdom: { href: '/tools/kingdom-first/', image: 'kingdom', say: '“What’s really first in my life?”',
    text: 'A private Matthew 6:33 look at what’s actually on the throne.', button: 'Find out', alt: 'An empty throne in a beam of light, a man standing to the side' },
  heart: { href: '/tools/unexamined-heart/', image: 'heart', say: '“What am I not seeing in myself?”',
    text: 'A private, honest look at pride, expectations and what you may be defending.', button: 'Take a look', alt: 'A man looking out over still water at sunrise' },
  moments: { href: '/one-verse-man/diagnostic/', image: 'moments', say: '“Am I missing the moments that matter?”',
    text: 'A private look at your pace, your attention and who’s getting what’s left of you.', button: 'Check my pace', alt: 'A father and child fishing off a dock at sunset' },
  gifts: { href: '/assessment.html', image: 'gifts', say: '“What did God build me to do?”',
    text: 'Find how He wired you to serve, and where you might fit.', button: 'Find my gifts', alt: 'Hand tools hanging above a workbench' },
  surviving: { href: '/surviving/', image: 'surviving', say: '“I’m surviving, not living.”',
    text: 'Ten private minutes with Elijah, for when God feels far.', button: 'That’s me', alt: 'A man resting under a tree in the desert as the sun comes up' },
  everyRoom: { href: '/tools/every-room/', image: 'every-room', say: '“Am I the same man in every room?”',
    text: 'Three minutes, nine rooms, completely private.', button: 'Check my rooms', alt: 'A house cut open to show the same man in each room' }
};

export const THREE_DOORS = [
  { key: 'patterns', href: '/tools/pattern-finder/', image: 'patterns', say: '“Why do I keep reacting this way?”', button: 'Find my pattern', alt: '' },
  { key: 'prayerWall', href: '/prayer/wall/', image: 'prayer-wall', say: '“I’m carrying something heavy.”', button: 'Ask for prayer', alt: '' },
  { key: 'groups', href: '/get-known.html', image: 'groups', say: '“I’m doing this alone.”', button: 'Meet the men', alt: '' }
];

// When nothing in the Daily points to a tool, rotate so the same man sees something new each day.
const ROTATION = ['everyRoom', 'moments', 'heart', 'belief', 'afterAmen', 'gifts', 'kingdom', 'prayer'];

// entries: released Dailies, oldest first. Returns the door for the newest one. Walks the last few
// weeks in order so the same door never comes up twice within three days.
export function bigDoorFor(entries) {
  const used = [];
  for (const e of entries.slice(-21)) {
    const day = Math.floor(new Date(e.date + 'T12:00:00Z').getTime() / 864e5);
    const turn = ROTATION.map((_, i) => ROTATION[(day + i) % ROTATION.length]);
    const choices = [...pickNextSteps(e, 'daily').filter((k) => BIG_DOORS[k]), ...turn];
    used.push(choices.find((k) => !used.slice(-2).includes(k)));
  }
  const key = used[used.length - 1];
  return { key, ...BIG_DOORS[key] };
}
