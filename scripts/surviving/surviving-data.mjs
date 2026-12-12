// Surviving, Not Living: all content in one place.
// Used by scripts/surviving/build-surviving.mjs (static pages + /surviving/surviving-data.js for the browser)
// and by netlify/shared/surviving-plan.js (the optional Seven Mornings email path).
// Edit here, then run: node scripts/surviving/build-surviving.mjs
// Scripture is NIV.

export const PAGES = {
  hub: '/surviving/',
  send: '/surviving/send/',
  brother: '/surviving/when-a-brother-says/',
  mornings: '/surviving/seven-mornings/',
  question: '/questions/why-do-i-feel-distant-from-god/'
};

// Scripture used in the encounter (NIV).
export const V = {
  enough: ['1 Kings 19:4', '“I have had enough, LORD,” he said.'],
  ran: ['1 Kings 19:3', 'Elijah was afraid and ran for his life.'],
  eat1: ['1 Kings 19:5', 'Then he lay down under the bush and fell asleep. All at once an angel touched him and said, “Get up and eat.”'],
  eat2: ['1 Kings 19:7', 'The angel of the LORD came back a second time and touched him and said, “Get up and eat, for the journey is too much for you.”'],
  here: ['1 Kings 19:9', 'There he went into a cave and spent the night. And the word of the LORD came to him: “What are you doing here, Elijah?”'],
  only: ['1 Kings 19:10', '“I am the only one left, and now they are trying to kill me too.”'],
  whisper: ['1 Kings 19:11–12', 'Then a great and powerful wind tore the mountains apart and shattered the rocks before the LORD, but the LORD was not in the wind. After the wind there was an earthquake, but the LORD was not in the earthquake. After the earthquake came a fire, but the LORD was not in the fire. And after the fire came a gentle whisper.'],
  seven: ['1 Kings 19:18', 'Yet I reserve seven thousand in Israel—all whose knees have not bowed down to Baal.'],
  goBack: ['1 Kings 19:15', 'The LORD said to him, “Go back the way you came.”'],
  still: ['Psalm 46:10', 'Be still, and know that I am God.'],
  never: ['Hebrews 13:5', 'Never will I leave you; never will I forsake you.'],
  life: ['John 10:10', 'The thief comes only to steal and kill and destroy; I have come that they may have life, and have it to the full.'],
  mercies: ['Lamentations 3:22–23', 'Because of the LORD’s great love we are not consumed, for his compassions never fail. They are new every morning; great is your faithfulness.'],
  downcast: ['Psalm 42:11', 'Why, my soul, are you downcast? Why so disturbed within me? Put your hope in God, for I will yet praise him, my Savior and my God.'],
  flee: ['Psalm 139:7', 'Where can I go from your Spirit? Where can I flee from your presence?'],
  bless: ['Numbers 6:24–26', 'The LORD bless you and keep you; the LORD make his face shine on you and be gracious to you; the LORD turn his face toward you and give you peace.']
};

// Stage 1: where are you? (a gauge, night to dawn)
export const GAUGE = [
  { key: 'living', label: 'Living', line: 'Mostly alive. But something brought you here.', reply: 'Then this is a good day to check the roots, while things are steady. Walk through it anyway. You may be walking it for someone else.' },
  { key: 'getting-by', label: 'Getting by', line: 'Functioning. Nothing’s wrong. Nothing’s right either.', reply: 'Getting by is how surviving starts. It’s worth paying attention now.' },
  { key: 'surviving', label: 'Surviving', line: 'Making it through each day. Not really living.', reply: 'You’re not the first man to say that. You’re in good company. Keep going.' },
  { key: 'empty', label: 'Running on empty', line: 'Running on fumes. Something has to give.', reply: 'Elijah got there too. The man who had just called fire down from heaven.' },
  { key: 'numb', label: 'Numb', line: 'I don’t feel much of anything anymore.', reply: 'Numb is often what a heart does when it has carried too much for too long. You don’t have to feel anything to keep going here.', care: true }
];

// Stage 2: what has your body been running on?
export const BODY = ['Not enough sleep', 'Skipping meals or eating junk', 'Caffeine to get going', 'Screens until late', 'No real day off in weeks', 'A drink to wind down', 'Haven’t moved my body in a while', 'Carrying everyone else’s problems', 'Constant noise, never quiet'];

// Stage 3: "What are you doing here?" The kinds of distance a man can name.
export const DISTANCES = {
  worn: {
    label: 'I’m worn out.', name: 'Worn out',
    word: 'You may not be far from God. You may just be empty. Elijah’s first problem wasn’t theology. It was exhaustion, and God treated it that way: sleep, food, then a conversation.',
    verse: ['Matthew 11:28', 'Come to me, all you who are weary and burdened, and I will give you rest.'],
    step: 'Protect one night of real sleep this week, and take one block of time where nothing is expected of you.',
    link: ['/tools/steward-or-owner/', 'Steward or Owner? For men carrying more than they should']
  },
  drift: {
    label: 'I drifted. No big decision, just slowly.', name: 'Drifted',
    word: 'Nobody wakes up and decides to walk away from God. You just stop rowing, and the current does the rest. The way back usually isn’t a big decision either. It’s small, and it’s daily.',
    verse: ['Hebrews 2:1', 'We must pay the most careful attention, therefore, to what we have heard, so that we do not drift away.'],
    step: 'Give God the first five minutes of each morning this week, before you pick up your phone.',
    link: ['/daily.html', 'The Daily: one Scripture, one question, one step each weekday']
  },
  disappointed: {
    label: 'God didn’t come through the way I needed.', name: 'Disappointed with God',
    word: 'Some distance starts with an unanswered prayer. You didn’t leave God. You just stopped expecting much from Him. David didn’t hide that. He said it to God’s face, and God put that prayer in the Bible.',
    verse: ['Psalm 13:1', 'How long, LORD? Will you forget me forever? How long will you hide your face from me?'],
    step: 'Write God an honest prayer about exactly what disappointed you. Lament is still talking to Him.',
    link: ['/after-the-amen/', 'After the Amen: trusting God after you pray']
  },
  hiding: {
    label: 'There’s something I’m hiding.', name: 'Hiding',
    word: 'Shame doesn’t make you run from God. It makes you hide, and hiding feels like distance. After the first sin, God’s first question wasn’t “What did you do?” It was “Where are you?” He came looking.',
    verse: ['Genesis 3:9', 'But the LORD God called to the man, “Where are you?”'],
    step: 'Bring it into the light: tell God specifically, then tell one trusted brother.',
    link: ['/questions/conviction-vs-condemnation/', 'Conviction or condemnation? How to tell the difference']
  },
  alone: {
    label: 'I’m carrying it alone.', name: 'Carrying it alone',
    word: 'Elijah was sure he was the only one left. He wasn’t. Isolation always lies about the numbers. A man alone is easy to convince he’s finished.',
    verse: ['Ecclesiastes 4:10', 'If either of them falls down, one can help the other up. But pity anyone who falls and has no one to help them up.'],
    step: 'Tell one man the truth this week. Not the polished version.',
    link: ['/tools/who-gets-access/', 'Who Gets Access to Your Weight?']
  },
  busy: {
    label: 'I’m busy for God but far from Him.', name: 'Busy for God, far from God',
    word: 'You can serve, lead and show up for everyone and still be running on fumes inside. Martha was working for Jesus. Mary was sitting with Him. Jesus said only one thing was needed.',
    verse: ['Luke 10:41–42', '“Martha, Martha,” the Lord answered, “you are worried and upset about many things, but few things are needed—or indeed only one. Mary has chosen what is better, and it will not be taken away from her.”'],
    step: 'Do nothing for God for one hour this week. Just be with Him.',
    link: ['/studies/doing-vs-dwelling/', 'The Doing vs. the Dwelling: a John 15 study']
  },
  hurt: {
    label: 'There’s a hurt underneath I haven’t dealt with.', name: 'A hurt underneath',
    word: 'Sometimes what feels like distance from God is pain you haven’t faced: a loss, a betrayal, a wound you learned to work around. What shows on top is rarely the whole story. That’s the wound beneath the wound.',
    verse: ['Psalm 34:18', 'The LORD is close to the brokenhearted and saves those who are crushed in spirit.'],
    step: 'Name the hurt in one sentence and bring it to God. If it’s heavy, talk with a counselor too. That’s wisdom, not weakness.',
    link: ['/tools/unexamined-heart/', 'The Unexamined Heart'],
    care: true
  },
  unknown: {
    label: 'Honestly, I don’t know.', name: 'Not sure why',
    word: 'You don’t have to diagnose yourself before you come back. God isn’t asking you to explain it. He’s asking you to come.',
    verse: ['Isaiah 42:3', 'A bruised reed he will not break, and a smoldering wick he will not snuff out.'],
    step: 'Pray one honest sentence each day this week: “God, I don’t know what’s wrong. Meet me here.”',
    link: ['/daily/John-15-5_the-vine-never-rejects-the-branch_2026-08-05.html', 'Do you have to fix yourself before coming back to God?']
  }
};
export const DISTANCE_IDS = Object.keys(DISTANCES);

// Stage 4: the guided stillness. Each line shows for a few seconds.
export const STILLNESS = [
  'Put the phone down on your lap for a moment. Or keep reading slowly.',
  'Breathe in. Breathe out. Slower than you have all day.',
  '“Be still, and know that I am God.”',
  'Not the wind. Not the earthquake. Not the fire.',
  'A gentle whisper.',
  '“Never will I leave you; never will I forsake you.”',
  'You haven’t gone anywhere He can’t reach.',
  'Stay here as long as you want.'
];

// Stage 6: steps everyone can take, alongside the step for each distance he named.
export const COMMON_STEPS = [
  { key: 'mornings', text: 'Start Seven Mornings Out of the Cave: one short email a day for a week.', link: [PAGES.mornings, 'Seven Mornings'] },
  { key: 'group', text: 'Find a few men to walk with.', link: ['/get-known.html', 'Get known'] },
  { key: 'talk', text: 'Talk with someone at TheWrkShop. No pressure, no agenda.', link: ['/get-known.html', 'Start a conversation'] }
];

// Seven Mornings Out of the Cave (1 Kings 19). Same content on /surviving/seven-mornings/ and in the emails.
export const DAYS = [
  { name: 'Admit where you are', read: '1 Kings 19:1–4',
    reflect: 'Elijah went from the biggest victory of his life to “I have had enough” in a day. What took you from strong to empty?',
    practice: 'Tell God plainly, in one sentence, where you are. Don’t dress it up.' },
  { name: 'Rest is not quitting', read: '1 Kings 19:5–8',
    reflect: 'God’s first answer was sleep and food, not a lecture. Twice. What has your body been asking for?',
    practice: 'Go to bed earlier tonight and eat a real meal today. Let that be an act of trust.' },
  { name: 'What are you doing here?', read: '1 Kings 19:9–10',
    reflect: 'God asks questions to invite you in, not because He needs the information. How would you answer Him honestly?',
    practice: 'Write it down: “Lord, I’m here because…” Finish the sentence.' },
  { name: 'The gentle whisper', read: '1 Kings 19:11–13',
    reflect: 'God wasn’t in the wind, the earthquake or the fire. You may be waiting for something loud. He might be speaking quietly.',
    practice: 'Ten minutes of quiet with no phone. Read Psalm 46 slowly. Then just listen.' },
  { name: 'You’re not the only one', read: '1 Kings 19:14–18',
    reflect: 'Elijah said, “I am the only one left.” God said seven thousand. Where has isolation been lying to you about the numbers?',
    practice: 'Text one man today: “Honest answer: I’ve been surviving, not living. Can we talk this week?”' },
  { name: 'He isn’t done with you', read: '1 Kings 19:15–21',
    reflect: 'God didn’t retire Elijah. He gave him his next assignment and a companion for the road.',
    practice: 'Name one small thing God has put in front of you this week, and do it.' },
  { name: 'Life to the full', read: 'John 10:10; Psalm 23:1–3',
    reflect: 'Surviving is getting through the day. Living is walking through it with Him. Jesus came for the second one.',
    practice: 'Choose one rhythm to keep going: ten minutes in the Word each morning, The Daily, or a weekly call with a brother.' }
];

// Signs it is more than a dry season (used on the encounter care card and the brother guide).
export const CARE_SIGNS = [
  'Feeling hopeless most days, or like nothing will ever change',
  'Losing interest in things he used to enjoy',
  'Sleep or appetite way off for weeks',
  'Drinking or using more to get through',
  'Talking about being a burden, or about not wanting to be here'
];
