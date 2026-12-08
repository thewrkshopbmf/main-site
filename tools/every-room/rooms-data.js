/* The Every Room Check: the rooms and their statements, shared by the check (room.js), the invite page (ask.js)
   and his results page (results.js). Room ids must match netlify/shared/every-room.js. */
window.TWS_ROOMS = [
  {
    id: 'home', name: 'At home', place: 'At home, with the people closest to you', seen: 'At home',
    items: [
      { id: 'home.d1', side: 'drift', t: "Short-tempered or harsh with family" },
      { id: 'home.b1', side: 'best', t: "Apologizes first when wrong" },
      { id: 'home.b2', side: 'best', t: "Prays with or for the family" },
      { id: 'home.d2', side: 'drift', t: "On the phone during family time" },
      { id: 'home.d3', side: 'drift', t: "Home gets {his} leftover energy" },
      { id: 'home.b3', side: 'best', t: "Keeps {his} promises at home" }
    ],
    look: 'The people who know you best often get what’s left. Patience runs out at the front door, and the man everyone else gets never quite makes it home.',
    verse: '“But as for me and my household, we will serve the LORD.”', ref: 'Joshua 24:15 (NIV)',
    step: 'Tonight, ask one person at home: “What’s it like to be on the other side of me?” Then just listen. Don’t explain.',
    res: { href: '/tools/pattern-finder/', label: 'The Pattern Finder', why: 'find the reaction that keeps showing up at home' }
  },
  {
    id: 'work', name: 'At work', place: 'At work, around the people you lead or answer to', seen: 'At work',
    items: [
      { id: 'work.d1', side: 'drift', t: "Impatient or harsh with people" },
      { id: 'work.b1', side: 'best', t: "Patient with difficult people" },
      { id: 'work.b2', side: 'best', t: "Owns mistakes openly" },
      { id: 'work.d2', side: 'drift', t: "Takes credit or protects {his} image" },
      { id: 'work.d3', side: 'drift', t: "Cuts corners when no one checks" },
      { id: 'work.b3', side: 'best', t: "Helps others succeed" }
    ],
    look: 'You’re known for getting it done. But there may be a version of you built for the meeting: the shortcut, the short fuse, the image you protect.',
    verse: '“Whatever you do, work at it with all your heart, as working for the Lord, not for human masters.”', ref: 'Colossians 3:23 (NIV)',
    step: 'Before your next meeting, take a moment and ask: “Who am I trying to impress in there?”',
    res: { href: '/leadership/', label: 'Leadership & Culture', why: 'lead from who you are, not who you perform' }
  },
  {
    id: 'church', name: 'At church', place: 'At church, among other believers', seen: 'At church',
    items: [
      { id: 'church.d1', side: 'drift', t: "Puts on a Sunday face" },
      { id: 'church.b1', side: 'best', t: "Honest with at least one man about {his} struggles" },
      { id: 'church.b2', side: 'best', t: "Serves without needing credit" },
      { id: 'church.d2', side: 'drift', t: "Attends, but no one really knows {him}" },
      { id: 'church.d3', side: 'drift', t: "Judges other people’s struggles" },
      { id: 'church.b3', side: 'best', t: "Engaged, not just present" }
    ],
    look: 'You know the words. You know when to nod. Sunday you can be the easiest version of yourself to keep up, and the hardest to see past.',
    verse: '“These people honor me with their lips, but their hearts are far from me.”', ref: 'Matthew 15:8 (NIV)',
    step: 'This Sunday, tell one man one true thing about your week. Not the polished version.',
    res: { href: '/tools/unexamined-heart/', label: 'The Unexamined Heart', why: 'a 2 Kings 5 reflection on what pride keeps covered' }
  },
  {
    id: 'friends', name: 'With the guys', place: 'With your friends and the guys you trust most', seen: 'With his friends',
    items: [
      { id: 'friends.d1', side: 'drift', t: "Laughs along at jokes {he}’d never tell elsewhere" },
      { id: 'friends.b1', side: 'best', t: "Shares real struggles with at least one friend" },
      { id: 'friends.b2', side: 'best', t: "Calls out what’s wrong, kindly" },
      { id: 'friends.d2', side: 'drift', t: "Keeps it surface-level" },
      { id: 'friends.d3', side: 'drift', t: "Goes along to fit in" },
      { id: 'friends.b3', side: 'best', t: "Asks “How are you really?” and means it" }
    ],
    look: 'The guys get the jokes and the highlight reel. Nobody gets the weight. Being liked can quietly replace being known.',
    verse: '“As iron sharpens iron, so one person sharpens another.”', ref: 'Proverbs 27:17 (NIV)',
    step: 'Text one friend this week: “How are you really doing?” And when he asks back, answer honestly.',
    res: { href: '/tools/sharpened/', label: 'Sharpened, Not Sheltered', why: 'what comes out of you when iron hits iron' }
  },
  {
    id: 'online', name: 'Online', place: 'On your phone and online', seen: 'On his phone and online',
    items: [
      { id: 'online.d1', side: 'drift', t: "Looks at things {he}’d hide, including sexual content" },
      { id: 'online.b1', side: 'best', t: "Would be fine if anyone saw {his} history" },
      { id: 'online.b2', side: 'best', t: "Puts the phone down for people" },
      { id: 'online.d2', side: 'drift', t: "Scrolls to escape or numb out" },
      { id: 'online.d3', side: 'drift', t: "Says things online {he}’d never say in person" },
      { id: 'online.b3', side: 'best', t: "Posts and comments {he}’d say face to face" }
    ],
    look: 'The phone is a room too. What you scroll, say and save tells the truth about what’s feeding you, and it’s the room with the fewest witnesses.',
    verse: '“I will not look with approval on anything that is vile.”', ref: 'Psalm 101:3 (NIV)',
    step: 'Tonight, put your phone in another room an hour before bed. Notice what you reach for instead.',
    res: { href: '/tools/what-feeds-it/', label: 'What’s Feeding It?', why: 'a private self-check on what you let in' }
  },
  {
    id: 'talk', name: 'In private conversations', place: 'In private conversations: phone calls, texts and messages', seen: 'On the phone, in texts and messages',
    items: [
      { id: 'talk.d1', side: 'drift', t: "Gossips or tears people down" },
      { id: 'talk.b1', side: 'best', t: "Talks about people as if they were listening" },
      { id: 'talk.b2', side: 'best', t: "Encourages more than vents" },
      { id: 'talk.d2', side: 'drift', t: "Complains about {his} wife or family to others" },
      { id: 'talk.d3', side: 'drift', t: "Sends messages {he}’d delete before anyone saw them" },
      { id: 'talk.b3', side: 'best', t: "Tells the truth when a lie would be easier" }
    ],
    look: 'Private conversations are where the real opinions come out. How you talk about people when they aren’t there says a lot about the man who shows up when they are.',
    verse: '“Do not let any unwholesome talk come out of your mouths, but only what is helpful for building others up according to their needs, that it may benefit those who listen.”', ref: 'Ephesians 4:29 (NIV)',
    step: 'Before you send your next text or end your next call about someone, take a moment and ask: “Would I say this if they were listening?”',
    res: { href: '/tools/filter-lens/', label: 'The Filter Lens', why: 'notice what’s shaping the way you see and talk about people' }
  },
  {
    id: 'alone', name: 'Alone', place: 'Alone, when no one is watching', seen: 'When he thinks no one is watching',
    items: [
      { id: 'alone.d1', side: 'drift', t: "Secret habits no one knows about" },
      { id: 'alone.b1', side: 'best', t: "Same habits whether anyone knows or not" },
      { id: 'alone.b2', side: 'best', t: "Regular, honest time with God" },
      { id: 'alone.d2', side: 'drift', t: "Numbs out with drinking, screens or food" },
      { id: 'alone.d3', side: 'drift', t: "Goes days without time with God" },
      { id: 'alone.b3', side: 'best', t: "Rests without needing to escape" }
    ],
    look: 'When no one is watching, the real man shows up. This is where drift starts, long before anyone else can see it.',
    verse: '“Search me, God, and know my heart; test me and know my anxious thoughts.”', ref: 'Psalm 139:23 (NIV)',
    step: 'Before bed tonight, take a moment and pray Psalm 139:23 out loud. Ask God to show you one thing, and write it down.',
    res: { href: '/tools/invisible-life/', label: 'The Invisible Life', why: 'the life everyone sees is built by the life no one sees' }
  },
  {
    id: 'mind', name: 'In your thoughts', place: 'In your thoughts: what you dwell on when your mind wanders', seen: null, selfOnly: true,
    items: [
      { id: 'mind.d1', side: 'drift', t: "Entertains lustful thoughts" },
      { id: 'mind.b1', side: 'best', t: "Takes thoughts captive quickly" },
      { id: 'mind.b2', side: 'best', t: "More grateful than anxious" },
      { id: 'mind.d2', side: 'drift', t: "Replays resentment and old arguments" },
      { id: 'mind.d3', side: 'drift', t: "Constant worry, comparison or harsh self-talk" },
      { id: 'mind.b3', side: 'best', t: "Brings worry to God instead of replaying it" }
    ],
    look: 'Every room starts here. What a man dwells on in private eventually walks into every other room. No one else can see this one, which is exactly why it matters.',
    verse: '“Above all else, guard your heart, for everything you do flows from it.”', ref: 'Proverbs 4:23 (NIV)',
    step: 'Today, when a thought shows up that you wouldn’t want read out loud, take a moment and name it. Then do what 2 Corinthians 10:5 says: take it captive and hand it to Christ.',
    res: { href: '/tools/growth-journal/', label: 'The Growth Journal', why: 'notice the moment and change the response' }
  },
  {
    id: 'pressure', name: 'Under pressure', place: 'Under pressure, when things go wrong', seen: 'Under pressure, when things go wrong',
    items: [
      { id: 'pressure.d1', side: 'drift', t: "Snaps, yells or blames" },
      { id: 'pressure.b1', side: 'best', t: "Pauses and prays before reacting" },
      { id: 'pressure.b2', side: 'best', t: "Owns {his} part" },
      { id: 'pressure.d2', side: 'drift', t: "Shuts down or goes silent" },
      { id: 'pressure.d3', side: 'drift', t: "Takes control of everything" },
      { id: 'pressure.b3', side: 'best', t: "Asks for help instead of carrying it alone" }
    ],
    look: 'Pressure doesn’t create who you are. It reveals it. The reaction shows up before the man you want to be has a chance to.',
    verse: '“Everyone should be quick to listen, slow to speak and slow to become angry.”', ref: 'James 1:19 (NIV)',
    step: 'The next time pressure hits, take a moment before you answer. Name what you feel before you act on it.',
    res: { href: '/tools/interruption-lab/', label: 'The Pattern Interruption Lab', why: 'practice the pause before you need it' }
  }
];
// Each room's score (1-5) comes from what was tapped: 3 + (best - drift) x 2/3, rounded.
// "None of these fit" scores 3. Statements use {he}/{his}/{him}: "you/your/you" for him, "he/his/him" for others.
window.TWS_ROOM_SCALE = ['Mostly drifting', 'Drifting more than not', 'About half and half', 'At its best more than not', 'Mostly at its best'];
window.TWS_ROOM_NONE = 'none';
window.TWS_roomScore = function (taps, room) {
  if (!taps || !taps.length) return null;
  if (taps.indexOf('none') !== -1) return 3;
  var b = 0, d = 0;
  room.items.forEach(function (it) { if (taps.indexOf(it.id) !== -1) { if (it.side === 'best') b++; else d++; } });
  return Math.max(1, Math.min(5, Math.round(3 + (b - d) * 2 / 3)));
};
window.TWS_roomText = function (t, who) {
  var you = who !== 'him';
  return t.replace(/\{he\}/g, you ? 'you' : 'he').replace(/\{his\}/g, you ? 'your' : 'his').replace(/\{him\}/g, you ? 'you' : 'him');
};
window.TWS_ROOM_RELATIONSHIPS = [
  ['wife', 'His wife'], ['son', 'His son'], ['daughter', 'His daughter'], ['family', 'Other family'],
  ['friend', 'A friend'], ['coworker', 'A coworker'], ['other', 'Someone else']
];
