/* The Every Room Check: the rooms, shared by the check (room.js), the invite page (ask.js)
   and his results page (results.js). Room ids must match netlify/shared/every-room.js. */
window.TWS_ROOMS = [
  {
    id: 'home', name: 'At home', place: 'At home, with the people closest to you', seen: 'At home',
    best: ['Patient and present', 'Quick to apologize', 'Leads by serving'],
    drift: ['Short fuse at the front door', 'Checked out or on the phone', 'Home gets what’s left'],
    look: 'The people who know you best often get what’s left. Patience runs out at the front door, and the man everyone else gets never quite makes it home.',
    verse: '“But as for me and my household, we will serve the LORD.”', ref: 'Joshua 24:15 (NIV)',
    step: 'Tonight, ask one person at home: “What’s it like to be on the other side of me?” Then just listen. Don’t explain.',
    res: { href: '/tools/pattern-finder/', label: 'The Pattern Finder', why: 'find the reaction that keeps showing up at home' }
  },
  {
    id: 'work', name: 'At work', place: 'At work, around the people you lead or answer to', seen: 'At work',
    best: ['Patient with others', 'Collaborative and helpful', 'Honest even when it costs'],
    drift: ['No tolerance for people', 'Every man for himself', 'Toxic talk or cutting corners'],
    look: 'You’re known for getting it done. But there may be a version of you built for the meeting: the shortcut, the short fuse, the image you protect.',
    verse: '“Whatever you do, work at it with all your heart, as working for the Lord, not for human masters.”', ref: 'Colossians 3:23 (NIV)',
    step: 'Before your next meeting, take a moment and ask: “Who am I trying to impress in there?”',
    res: { href: '/leadership/', label: 'Leadership & Culture', why: 'lead from who you are, not who you perform' }
  },
  {
    id: 'church', name: 'At church', place: 'At church, among other believers', seen: 'At church',
    best: ['Honest about where you really are', 'Serves without needing to be seen', 'Worships, not performs'],
    drift: ['Says the right words', 'A Sunday face', 'Judges others while hiding his own stuff'],
    look: 'You know the words. You know when to nod. Sunday you can be the easiest version of yourself to keep up, and the hardest to see past.',
    verse: '“These people honor me with their lips, but their hearts are far from me.”', ref: 'Matthew 15:8 (NIV)',
    step: 'This Sunday, tell one man one true thing about your week. Not the polished version.',
    res: { href: '/tools/unexamined-heart/', label: 'The Unexamined Heart', why: 'a 2 Kings 5 reflection on what pride keeps covered' }
  },
  {
    id: 'friends', name: 'With the guys', place: 'With your friends and the guys you trust most', seen: 'With his friends',
    best: ['Honest about the weight he carries', 'Jokes that build up', 'Calls it out when it’s wrong'],
    drift: ['Jokes he wouldn’t tell outside the group', 'Not saying it, but laughing along and enabling it', 'All highlight reel, no weight'],
    look: 'The guys get the jokes and the highlight reel. Nobody gets the weight. Being liked can quietly replace being known.',
    verse: '“As iron sharpens iron, so one person sharpens another.”', ref: 'Proverbs 27:17 (NIV)',
    step: 'Text one friend this week: “How are you really doing?” And when he asks back, answer honestly.',
    res: { href: '/tools/sharpened/', label: 'Sharpened, Not Sheltered', why: 'what comes out of you when iron hits iron' }
  },
  {
    id: 'online', name: 'Online', place: 'On your phone and online', seen: 'On his phone and online',
    best: ['Okay with anyone seeing everything he looks at', 'What he posts matches who he is', 'Puts the phone down for people'],
    drift: ['A history he’d clear', 'Endless scrolling', 'Says things online he’d never say face to face'],
    look: 'The phone is a room too. What you scroll, say and save tells the truth about what’s feeding you, and it’s the room with the fewest witnesses.',
    verse: '“I will not look with approval on anything that is vile.”', ref: 'Psalm 101:3 (NIV)',
    step: 'Tonight, put your phone in another room an hour before bed. Notice what you reach for instead.',
    res: { href: '/tools/what-feeds-it/', label: 'What’s Feeding It?', why: 'a private self-check on what you let in' }
  },
  {
    id: 'talk', name: 'In private conversations', place: 'In private conversations: phone calls, texts and messages', seen: 'On the phone, in texts and messages',
    best: ['Talks about people as if they were listening', 'Texts that could be read out loud', 'Encourages more than he vents'],
    drift: ['Gossip or tearing people down', 'Messages he’d delete', 'A different man on the phone than in person'],
    look: 'Private conversations are where the real opinions come out. How you talk about people when they aren’t there says a lot about the man who shows up when they are.',
    verse: '“Do not let any unwholesome talk come out of your mouths, but only what is helpful for building others up according to their needs, that it may benefit those who listen.”', ref: 'Ephesians 4:29 (NIV)',
    step: 'Before you send your next text or end your next call about someone, take a moment and ask: “Would I say this if they were listening?”',
    res: { href: '/tools/filter-lens/', label: 'The Filter Lens', why: 'notice what’s shaping the way you see and talk about people' }
  },
  {
    id: 'alone', name: 'Alone', place: 'Alone, when no one is watching', seen: 'When he thinks no one is watching',
    best: ['Same habits whether anyone knows or not', 'Real time with God', 'Rest, not escape'],
    drift: ['Things he’d never want found', 'Thoughts he entertains', 'Numbing out'],
    look: 'When no one is watching, the real man shows up. This is where drift starts, long before anyone else can see it.',
    verse: '“Search me, God, and know my heart; test me and know my anxious thoughts.”', ref: 'Psalm 139:23 (NIV)',
    step: 'Before bed tonight, take a moment and pray Psalm 139:23 out loud. Ask God to show you one thing, and write it down.',
    res: { href: '/tools/invisible-life/', label: 'The Invisible Life', why: 'the life everyone sees is built by the life no one sees' }
  },
  {
    id: 'mind', name: 'In your thoughts', place: 'In your thoughts: what you dwell on when your mind wanders', seen: null, selfOnly: true,
    best: ['Takes thoughts captive quickly', 'Dwells on what is true and good', 'Brings worry to God instead of replaying it'],
    drift: ['Replays resentment and old arguments', 'Fantasies he’d never say out loud', 'Worry, comparison or self-talk he’d never say to a friend'],
    look: 'Every room starts here. What a man dwells on in private eventually walks into every other room. No one else can see this one, which is exactly why it matters.',
    verse: '“Above all else, guard your heart, for everything you do flows from it.”', ref: 'Proverbs 4:23 (NIV)',
    step: 'Today, when a thought shows up that you wouldn’t want read out loud, take a moment and name it. Then do what 2 Corinthians 10:5 says: take it captive and hand it to Christ.',
    res: { href: '/tools/growth-journal/', label: 'The Growth Journal', why: 'notice the moment and change the response' }
  },
  {
    id: 'pressure', name: 'Under pressure', place: 'Under pressure, when things go wrong', seen: 'Under pressure, when things go wrong',
    best: ['Slow to speak', 'Owns his part', 'Steady when others aren’t'],
    drift: ['Snaps or blames', 'Shuts down', 'Takes control of everything'],
    look: 'Pressure doesn’t create who you are. It reveals it. The reaction shows up before the man you want to be has a chance to.',
    verse: '“Everyone should be quick to listen, slow to speak and slow to become angry.”', ref: 'James 1:19 (NIV)',
    step: 'The next time pressure hits, take a moment before you answer. Name what you feel before you act on it.',
    res: { href: '/tools/interruption-lab/', label: 'The Pattern Interruption Lab', why: 'practice the pause before you need it' }
  }
];
// 1 = the drift side, 5 = the best side (the two example lists on each room).
window.TWS_ROOM_SCALE = ['Mostly drifting', 'Drifting more than not', 'About half and half', 'At its best more than not', 'Mostly at its best'];
window.TWS_ROOM_RELATIONSHIPS = [
  ['wife', 'His wife'], ['son', 'His son'], ['daughter', 'His daughter'], ['family', 'Other family'],
  ['friend', 'A friend'], ['coworker', 'A coworker'], ['other', 'Someone else']
];
