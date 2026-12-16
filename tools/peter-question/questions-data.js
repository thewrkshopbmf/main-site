/* The Peter Question: all the words. One entry per question, in roughly the order Peter said them.
   line/ref = what Peter said. ask = the question for the man. inner = what it can sound like in his head.
   under = what may be underneath. back/bref = how he was answered. pen/pref = what Peter wrote later.
   next = the better question. d = five days (attention, Scripture, prayer, surrender, brotherhood).
   talk = the group question. th = thread (T below). Scripture is NIV. Loaded before peter.js. */
window.TWS_PETER = (function () {
const T ={
 control:{n:'Control',q:'Who is in charge here?'},
 worth:{n:'Worth',q:'Do I measure up?'},
 grace:{n:'Grace',q:'Is grace really enough?'},
 listen:{n:'Listening',q:'Am I actually hearing Him?'}
};
const Q =[
{id:'trust',n:'Trust',th:'control',place:'Capernaum',kind:'A question Peter asked well',
 line:'Lord, to whom shall we go?',ref:'John 6:68',
 scene:'Jesus has just said something so hard that many of His followers walk away. He turns to the Twelve. Peter doesn’t claim to understand it. He just knows there’s nowhere better to go.',
 ask:'Do I struggle to trust God when I cannot understand what He is doing?',
 inner:['I’ll trust You once You explain this.','I still show up, but I’ve stopped expecting much.','I’m quietly looking at other places to put my weight.'],
 under:'Peter had no explanation and stayed anyway. Ours often gets stuck one step earlier: we treat understanding as the price of trust. Underneath may be an old lesson that when nobody explains, somebody is about to leave.',
 back:'You do not want to leave too, do you?',bref:'John 6:67',bnote:'Jesus asked first. He didn’t soften the teaching or chase the crowd. He left the door open and let Peter find out what he really believed.',
 pen:'Though you have not seen him, you love him; and even though you do not see him now, you believe in him',pref:'1 Peter 1:8',pnote:'The man who stayed without an explanation later wrote to people who had to do the same.',
 next:'Lord, what have You already shown me that I can stand on today?',
 d:['Notice each time you say “I just don’t understand why.” Don’t fix it. Write down what you were looking at when you said it.','Read John 6:60–69 slowly. Mark who leaves, who stays, and what Peter says he knows.','“Lord, I don’t understand this. I’m not leaving. Show me the next step and I’ll take it without the map.”','Name the one explanation you’ve been waiting on. Say out loud that you’ll obey today without it.','Ask a brother: “Where do you see me waiting for an answer before I’ll obey?”'],
 talk:'When has God asked you to stay before He explained? What did staying cost you?',care:'Grief and honest doubt are not failures of faith. If this question comes out of a loss, go gently.'},
{id:'speech',n:'Speech',th:'listen',place:'Capernaum',kind:'An answer he gave too fast',
 line:'Yes, he does.',ref:'Matthew 17:25',
 scene:'Tax collectors ask Peter whether his teacher pays the temple tax. Peter answers for Jesus on the spot. When he walks into the house, Jesus speaks first, and what He says shows Peter had not thought it through.',
 ask:'Do I speak on God’s behalf before adequately examining what He has said?',
 inner:['I give the answer first and look for the verse later.','I say “God told me” when I mean “I want this.”','I’d rather sound sure than say I don’t know.'],
 under:'A quick answer keeps you from looking unprepared. Underneath may be a man who learned that not knowing was dangerous, so he never lets anyone see him not know.',
 back:'What do you think, Simon?',bref:'Matthew 17:25',bnote:'Jesus doesn’t embarrass him in front of the collectors. He asks him to think, privately, and then He provides the coin.',
 pen:'If anyone speaks, they should do so as one who speaks the very words of God.',pref:'1 Peter 4:11',pnote:'The man who answered for Jesus without asking Him later told the church to weigh every word spoken in His name.',
 next:'Lord, what have You actually said about this?',
 d:['Count how many times today you answer a question before the other person has finished asking it.','Read Matthew 17:24–27. Ask what Peter could have said at the door instead.','“Lord, forgive me for putting my words in Your mouth. Teach me to ask You before I answer for You.”','Once today, when someone wants your answer, say “I don’t know. Let me look at that and come back to you.” Then do it.','Ask a brother: “Have I ever told you something was from God that sounded more like me?”'],
 talk:'Where do you feel the most pressure to have an answer? What would happen if you didn’t?'},
{id:'mercy',n:'Mercy',th:'grace',place:'Capernaum',kind:'A question',
 line:'Lord, how many times shall I forgive my brother or sister who sins against me? Up to seven times?',ref:'Matthew 18:21',
 scene:'Peter brings Jesus a number, and seven is generous. He is asking where the line is, so he’ll know when he’s allowed to stop.',
 ask:'Do I focus more on the limits of forgiveness than on the mercy I have received?',
 inner:['I forgave him, but I kept the receipt.','I’ve done more than most men would.','I can list what they did faster than what I’ve been forgiven.'],
 under:'Counting feels like protection. Underneath may be a hurt nobody ever owned up to, and a fear that if you stop counting, it will be as if it never mattered.',
 back:'Shouldn’t you have had mercy on your fellow servant just as I had on you?',bref:'Matthew 18:33',bnote:'Jesus answers the number with a story. The man in it isn’t short on math. He’s short on memory. He forgot what he’d been forgiven.',
 pen:'Above all, love each other deeply, because love covers over a multitude of sins.',pref:'1 Peter 4:8',pnote:'He came with the number seven. He ended up writing “a multitude.”',
 next:'Lord, what have You forgiven me?',
 d:['Catch yourself replaying it. Each time the old scene starts, notice what sets it off.','Read Matthew 18:21–35. Put your name on the first servant before you put anyone’s name on the second.','“Father, I’ve been counting. Remind me what You canceled for me. I hand You this debt, and I’ll hand it to You again tomorrow.”','Write down what they owe you. Write across it, “I’m not the collector.” Keep it or tear it up.','Tell a brother the name. Ask him to check next week whether you’ve started counting again.'],
 talk:'What’s the difference between forgiving a man and pretending it didn’t happen?',care:'Forgiving someone is not the same as trusting them again, and it never means staying where you or your family are being harmed.'},
{id:'hearing',n:'Hearing',th:'listen',place:'On the road, teaching the crowds',kind:'A question',added:1,
 line:'Lord, are you telling this parable to us, or to everyone?',ref:'Luke 12:41',
 scene:'Jesus tells a story about servants who stay ready for their master. Peter wants to know who it’s aimed at.',
 ask:'When I hear truth, do I think first about who else needs to hear it?',
 inner:['I’m forwarding the sermon before it has touched me.','My wife should have heard that one.','I take better notes for my group than for my own life.'],
 under:'It’s easier to pass truth along than to be opened up by it. Underneath may be a man who is safest when he’s the one helping, because nobody examines the helper.',
 back:'Who then is the faithful and wise manager?',bref:'from Luke 12:42',bnote:'Jesus never says “you” or “them.” He describes a faithful man and leaves Peter to decide whether he is one.',
 pen:'For it is time for judgment to begin with God’s household; and if it begins with us',pref:'from 1 Peter 4:17',pnote:'“Is this for us or for everyone?” Years later he answered it himself: it begins with us.',
 next:'Lord, what are You saying to me?',
 d:['In the next sermon, podcast or Daily, notice the first name that comes to mind. Was it yours?','Read Luke 12:35–48. Underline only what’s for you.','“Lord, before I teach it, let it teach me. Before I send it, let it stop me.”','Don’t forward anything spiritual today. Do one thing it says instead.','Ask a brother: “What do I talk about well that you don’t see me living?”'],
 talk:'What’s the last thing God said that was plainly for you and not for someone else?'},
{id:'reward',n:'Reward',th:'worth',place:'On the way to Jerusalem',kind:'A question',
 line:'We have left everything to follow you! What then will there be for us?',ref:'Matthew 19:27',
 scene:'A rich man has just walked away sad. Peter sees the contrast and does the accounting: we did what he wouldn’t. So what do we get?',
 ask:'Do I sometimes expect God to reward me according to what I have sacrificed?',
 inner:['After all I’ve given up, this is what I get?','I did it right, and the other guy got blessed.','I keep a quiet record of what I’ve done for God.'],
 under:'Peter’s sacrifice was real, and Jesus does promise him a reward. The trouble is the invoice. Underneath may be a man who has only ever been valued for what he produced.',
 back:'Or are you envious because I am generous?',bref:'Matthew 20:15',bnote:'Jesus honors what Peter left. Then He tells about workers who were all paid the same, and lets the landowner ask the question.',
 pen:'an inheritance that can never perish, spoil or fade',pref:'from 1 Peter 1:4',pnote:'He asked what he would get. He later described it as an inheritance. You earn wages. You’re given an inheritance.',
 next:'Lord, if You gave me nothing else, would You be enough?',
 d:['Listen for the words “after all I’ve done.” Notice who you’re saying them to.','Read Matthew 19:27 through 20:16 in one sitting. Find yourself in the line of workers.','“Father, I’ve been sending You invoices. Thank You that You never paid me what I had coming.”','Do one good thing today that no one will ever find out about. Don’t tell God you did it.','Tell a brother what you think God owes you. Say it plainly. Let him hear it.'],
 talk:'What did you expect following God would get you by now?'},
{id:'timing',n:'Timing',th:'control',place:'Mount of Olives',kind:'A question he asked with James, John and Andrew',added:1,
 line:'Tell us, when will these things happen?',ref:'Mark 13:4',
 scene:'Jesus says the temple will come down. Four of them pull Him aside and ask for the date and the sign.',
 ask:'Do I need to know when before I will be faithful now?',
 inner:['Just tell me how much longer.','I’ll get serious when this season is over.','I keep checking for signs instead of doing today.'],
 under:'A date would let us brace, plan or coast. Underneath may be a man who was blindsided once and promised himself it would never happen again.',
 back:'You do not know when that time will come.',bref:'Mark 13:33',bnote:'He doesn’t give them the date. He gives them a way to live without one: be on guard, be alert, keep watch.',
 pen:'The Lord is not slow in keeping his promise, as some understand slowness.',pref:'2 Peter 3:9',pnote:'The man who wanted the schedule ended up explaining God’s patience to people who thought He was late.',
 next:'Lord, what does faithful look like today?',
 d:['Notice what you’ve put off until “things settle down.” Write the list.','Read Mark 13:32–37. Count how many times Jesus says to watch.','“Lord, You have the calendar. Give me today, and help me be found doing what You gave me to do.”','Take one thing off the “when this is over” list and do it today.','Ask a brother: “What am I waiting on that I could be walking in?”'],
 talk:'What have you been putting off until God tells you how this ends?'},
{id:'receiving',n:'Receiving',th:'grace',place:'The upper room',kind:'A question',
 line:'Lord, are you going to wash my feet?',ref:'John 13:6',
 scene:'Jesus is on the floor with a towel. Peter first refuses to be washed. Then he asks for a full bath. Both times he’s telling Jesus how it should be done.',
 ask:'Do I struggle to receive from God without trying to determine His method?',
 inner:['I’m fine. Help somebody who needs it.','I want God’s help, just not that way and not from that person.','I’d rather serve for a week than be served for an hour.'],
 under:'Refusing help can look like humility. Underneath may be a man who decided long ago that needing something gives people power over him.',
 back:'Do you understand what I have done for you?',bref:'John 13:12',bnote:'Jesus keeps the towel. He tells Peter that without this washing he has no part with Him. Being served comes before serving.',
 pen:'All of you, clothe yourselves with humility toward one another',pref:'from 1 Peter 5:5',pnote:'He once watched Jesus tie on a towel and tried to stop Him. Later he told the whole church to get dressed the same way.',
 next:'Lord, what am I not letting You do for me?',
 d:['Count how many times you say “I’m good” today when you aren’t.','Read John 13:1–17. Stay in the chair. Don’t jump ahead to washing other people’s feet.','“Jesus, I keep pulling my feet back. Wash what I’ve been hiding. Do it Your way.”','Let one person help you today. Say “thank you.” Don’t explain, and don’t pay it back.','Tell a brother one thing you need. Not a prayer request for someone else. Yours.'],
 talk:'Which is harder for you, serving or being served? Who taught you that?'},
{id:'readiness',n:'Readiness',th:'worth',place:'The upper room',kind:'A question',
 line:'Lord, why can’t I follow you now? I will lay down my life for you.',ref:'John 13:37',
 scene:'Jesus says Peter can’t follow Him yet. Peter hears it as an insult to his commitment. He means every word. By morning he will have said “I don’t know him.”',
 ask:'Do I assume that my intentions establish my spiritual readiness?',
 inner:['I’d never do what that guy did.','I meant it, so it should count.','I’m ready. I don’t know why God won’t open the door.'],
 under:'Peter wasn’t lying. He was sincere about a strength he didn’t have. Underneath may be a man who would rather promise big than admit he’s afraid.',
 back:'Will you really lay down your life for me?',bref:'John 13:38',bnote:'Jesus already knows the answer. He tells him about the failure before it happens, and He also tells him he will follow later.',
 pen:'who through faith are shielded by God’s power',pref:'from 1 Peter 1:5',pnote:'He started with “I will lay down my life.” He finished with “shielded by God’s power.” The strength moved.',
 next:'Lord, where do I need Your strength instead of my promise?',
 d:['Notice every “I would never” and “I always.” Those are the places you’ve stopped watching.','Read John 13:36–38, then John 18:15–27. Read them as one story.','“Lord, I mean it, and I can’t do it. Hold me up where I’m sure I won’t fall.”','Take back one big promise and replace it with one small thing you’ll do today.','Ask a brother: “Where do I sound stronger than I am?”'],
 talk:'Tell us about a time you meant it completely and still didn’t do it.'},
{id:'comparison',n:'Comparison',th:'worth',place:'The shore of Galilee',kind:'A question',
 line:'Lord, what about him?',ref:'John 21:21',
 scene:'Breakfast is over. Jesus has restored Peter and told him what following will cost. Peter turns around, sees John, and asks about John.',
 ask:'Does another person’s assignment affect how I feel about my own?',
 inner:['Why did he get that, and not me?','I was fine with my life until I saw his.','I feel better when he struggles a little.'],
 under:'Peter had just been handed his calling and was already looking over his shoulder. Underneath may be a man who was measured against someone his whole life and is still checking the score.',
 back:'what is that to you? You must follow me.',bref:'from John 21:22',bnote:'It’s firm, and it’s a kindness. Jesus takes John’s life off Peter’s desk. There is only one road He asks Peter to walk.',
 pen:'Each of you should use whatever gift you have received to serve others',pref:'from 1 Peter 4:10',pnote:'“What about him?” became “each of you.” He stopped looking sideways and started handing out work.',
 next:'Lord, what have You given me to do?',
 d:['Notice whose life you check on. The name that keeps coming up is the one to pray about.','Read John 21:15–23. Look at what Peter had just been given when he turned around.','“Lord, I’ve been watching his road. Turn my head. What’s mine?”','Pray for that man to do well. Then do one thing that’s plainly yours to do.','Tell a brother who you compare yourself to. Say the name.'],
 talk:'Whose life do you measure yours against? What do you think he has that you don’t?'},
{id:'correction',n:'Correction',th:'listen',place:'Joppa, on a rooftop',kind:'A refusal, not a question',
 line:'Surely not, Lord!',ref:'Acts 10:14',
 scene:'Peter has preached at Pentecost. He has seen the sick healed. God shows him something new, and he says no, with his own good record as the reason. It takes three times.',
 ask:'Do I sometimes use my existing understanding to resist further correction?',
 inner:['I’ve studied this. I know what it says.','That’s not how I was raised.','I hear the correction and start building my case.'],
 under:'This is the question that finds mature men. Peter was resisting with things God really had taught him. Underneath may be a fear that if you were wrong about this, you might be wrong about more.',
 back:'Do not call anything impure that God has made clean.',bref:'Acts 10:15',bnote:'God doesn’t throw out what Peter knew. He takes him further. And there are already men at the gate who need Peter to have heard it.',
 pen:'Once you were not a people, but now you are the people of God',pref:'from 1 Peter 2:10',pnote:'He said “surely not” to eating with outsiders. Later he wrote to scattered believers and called them the people of God.',
 next:'Lord, what am I wrong about?',
 d:['Notice the moment your body braces when someone corrects you. That’s the rooftop.','Read Acts 10:9–35. Look for how long it takes Peter to say “I now realize.”','“Lord, I said no and called it conviction. Show me again. I’m listening.”','Go back to one person who corrected you. Say, “Tell me that again. I wasn’t listening.”','Ask a brother: “What have you stopped telling me because I argue?”'],
 talk:'What’s something you were sure of ten years ago that God has since changed?',care:'New is not automatically from God. Peter’s vision was confirmed by the Spirit, by events and by other believers. Test it with Scripture and with brothers.'},
{id:'surrender',n:'Surrender',th:'control',place:'Jerusalem',kind:'A question Peter asked well',
 line:'who was I to think that I could stand in God’s way?',ref:'from Acts 11:17',
 scene:'Believers in Jerusalem are upset that Peter ate with Gentiles. He walks them through what God did, then asks this. It’s the rooftop man, changed.',
 ask:'Do I struggle to relinquish control when God’s purposes conflict with my preferences?',
 inner:['I’ll surrender it as long as it goes my way.','I pray “Your will be done” and keep working my plan.','If I let go of this, it will fall apart.'],
 under:'Here Peter is asking the question all of us are headed toward. Ours may still be “How do I keep hold of this?” Underneath may be a man who had to hold everything together too young.',
 back:'Surely not, Lord!',bref:'Peter’s own words, Acts 10:14',bnote:'No one corrects him this time. Set his two sentences side by side. Between “Surely not” and “Who was I?” is what surrender looks like in one man.',
 pen:'Humble yourselves, therefore, under God’s mighty hand, that he may lift you up in due time.',pref:'1 Peter 5:6',pnote:'He learned he couldn’t stand in God’s way. Then he told others the better place to stand: under His hand.',
 next:'Lord, where am I standing in Your way?',
 d:['Notice where you’re gripping: the thing you check, steer or redo after someone else has done it.','Read Acts 11:1–18. Look at how Peter tells it. He makes himself small in the story.','“Father, this was never mine. I’m stepping out of the way. Do what You want with it.”','Hand one decision to someone else today, and don’t correct how they do it.','Ask a brother: “What am I holding so tight that nobody can help me with it?”'],
 talk:'What do you believe would happen if you let go of it?'},
{id:'expectations',n:'Expectations',th:'grace',place:'The Jerusalem council',kind:'A question Peter asked others',
 line:'why do you try to test God by putting on the necks of Gentiles a yoke that neither we nor our ancestors have been able to bear?',ref:'from Acts 15:10',
 scene:'Some insist that new believers must keep the whole law of Moses. Peter stands up. He knows what that weight feels like, and he won’t watch it go on someone else.',
 ask:'Do I place expectations on other people that God has not placed upon them?',
 inner:['If he were serious, he’d do it like I do.','My kids know exactly where they fall short with me.','I hold people to standards I don’t keep.'],
 under:'We usually hand out the yoke that was put on us. Underneath may be a man who never once heard that he had done enough.',
 back:'We believe it is through the grace of our Lord Jesus that we are saved, just as they are.',bref:'Acts 15:11',bnote:'Peter answers his own question. Not “they can be saved like us.” We are saved like them.',
 pen:'not lording it over those entrusted to you, but being examples to the flock.',pref:'1 Peter 5:3',pnote:'He told leaders how to lead without a yoke: go first, and let them see it.',
 next:'Lord, what am I requiring that You aren’t?',
 d:['Listen for “should” in how you talk about your wife, your kids, your men.','Read Acts 15:5–11. Then ask who in your life is carrying something you put on them.','“Father, I’ve been handing out weight You never gave me to hand out. Teach me to lift.”','Take one expectation off one person. Tell them out loud that you’re taking it off.','Ask someone at home: “What do I expect from you that wears you out?” Just listen.'],
 talk:'What weight was put on you growing up? Who are you handing it to?'}
];
const S =[['Not lately','It’s been quiet this month'],['Now and then','It shows up in certain moments'],['Often','I’d recognize it most weeks'],['It’s been running me','It’s behind how I act, pray or lead']];

const REL = {
 "trust": {
  "href": "/belief/",
  "label": "I Believe. Help My Unbelief.",
  "why": "a private reflection on trusting God under pressure"
 },
 "speech": {
  "href": "/studies/reflex-vs-response/",
  "label": "The Reflex vs. the Response",
  "why": "a Luke 6:45 study on what comes out first under pressure"
 },
 "mercy": {
  "href": "/tools/other-cheek/",
  "label": "The Other Cheek",
  "why": "what Jesus meant, including forgiveness vs. trust"
 },
 "hearing": {
  "href": "/one-verse-man/",
  "label": "The One Verse Man",
  "why": "responding to what God put in front of you"
 },
 "reward": {
  "href": "/tools/kingdom-first/",
  "label": "What’s Really First?",
  "why": "a Matthew 6:33 reflection on what governs your desires"
 },
 "timing": {
  "href": "/prayer/when-waiting-begins-to-define-you/",
  "label": "When Waiting Begins to Define You",
  "why": "for the man who is still waiting"
 },
 "receiving": {
  "href": "/tools/who-gets-access/",
  "label": "Who Gets Access to Your Weight?",
  "why": "for men who carry it alone"
 },
 "readiness": {
  "href": "/tools/every-room/",
  "label": "The Every Room Check",
  "why": "are you the same man in every room?"
 },
 "comparison": {
  "href": "/tools/whats-in-your-hand/",
  "label": "What’s in Your Hand?",
  "why": "see what God has already put in yours"
 },
 "correction": {
  "href": "/tools/unexamined-heart/",
  "label": "The Unexamined Heart",
  "why": "a 2 Kings 5 journey through expectations and correction"
 },
 "surrender": {
  "href": "/tools/steward-or-owner/",
  "label": "Steward or Owner?",
  "why": "for men carrying more than they were meant to"
 },
 "expectations": {
  "href": "/tools/filter-lens/",
  "label": "The Filter Lens",
  "why": "notice what has been shaping the way you see"
 }
};
return { T, Q, S, REL };
})();
