/* The Peter Question (/tools/peter-question/). Words live in questions-data.js.
   Views run on the address hash: #start #walk #choose #name #mine #twelve #leaders, or one question (#mercy).
   Answers stay in this browser tab (sessionStorage). Only if he ticks "Remember this on my device" are the date and
   the question he named kept (localStorage). Nothing is sent anywhere. Analytics: start, finish and share only. */
(function () {
'use strict';
const { T, Q, S, REL } = window.TWS_PETER;
const BL={correction:'What God said back',surrender:'What to set beside it',expectations:'How Peter answered it himself'};
const DN=['Attention','Scripture','Prayer','Surrender','Brotherhood'],SK='tws.peter.walk',LK='tws.peter.history';
const app=document.getElementById('pqApp'),URL_='https://thewrkshop.com/tools/peter-question/';
const track=(n,p)=>{try{if(window.gtag)window.gtag('event',n,p||{})}catch(x){}}; // start, finish and share only, never answers
const $=s=>app.querySelector(s),by=id=>Q.find(q=>q.id===id);
const e=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';'),qq=s=>'“'+s+'”',v=s=>qq((/^[a-z]/.test(s)?'…':'')+s+(/[.?!]$/.test(s)?'':'…'));
const fresh=()=>({i:0,a:{},t:{},pick:null,own:'',days:{},all:false});
let st=fresh(),view='start',L={q:'comparison',m:60,ice:true},hist=[];
try{const s=JSON.parse(sessionStorage.getItem(SK));if(s&&s.a&&s.t)st={...fresh(),...s}}catch(x){}
try{const h=JSON.parse(localStorage.getItem(LK));if(Array.isArray(h))hist=h.filter(x=>x&&by(x.pick))}catch(x){}
const save=()=>{try{sessionStorage.setItem(SK,JSON.stringify(st))}catch(x){}};
const B=(l,act,c='',d='')=>`<button type="button" class="b ${c}" data-act="${act}" data-d="${d}">${l}</button>`;
const done=()=>Q.every(q=>st.a[q.id]!=null),started=()=>Object.keys(st.a).length>0;
const day=s=>new Date(s+'T12:00').toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'});
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};

const RD={trust:'John 6:60–69',speech:'Matthew 17:24–27',mercy:'Matthew 18:21–35',hearing:'Luke 12:35–48',reward:'Matthew 19:27 through 20:16',timing:'Mark 13:1–5 and 13:32–37',receiving:'John 13:1–17',readiness:'John 13:36–38 and 18:15–27',comparison:'John 21:15–23',correction:'Acts 10:9–35',surrender:'Acts 11:1–18',expectations:'Acts 15:5–11'};
const start=()=>{const x=by('receiving'),l=hist[hist.length-1];return `
<section class="pq-hero"><div class="w"><h1 tabindex="-1">What question is governing your walk with God?</h1>
<p>Peter asked Jesus more out loud than most of us would dare to. Walk through twelve things he said, find the one that sounds like you, and see how it was answered.</p>
<div class="row">${started()&&!done()?B('Pick up where you left off','resume')+B('Start over','begin','g'):done()&&st.pick?B('Back to my question','mine')+B('Walk it again','begin','g'):B('Start the walk','begin')}<span class="sm mut">About 8 minutes. No score. Your answers stay in this browser.</span></div>
${l?`<p class="note" style="color:inherit;max-width:none">On ${day(l.date)} you named ${e(by(l.pick).n.toLowerCase())}: ${v(by(l.pick).line)} Is it still the loudest?</p>`:''}</div>${document.getElementById('pqScene').innerHTML}</section>
<section class="band"><div class="w"><h2>He asked it first. Years later, he wrote the answer.</h2><p class="mut" style="max-width:42rem;margin-top:12px">Put Peter’s questions next to Peter’s letters and you can watch a man being formed. The same voice that argued, counted and compared ends up teaching the church what he was taught.</p>
<div class="three"><div><b>Peter asks</b><p class="say">${v(x.line)}</p><span class="sm mut">${x.ref}</span></div><div><b>Jesus asks him back</b><p class="say">${v(x.back)}</p><span class="sm mut">${x.bref}</span></div><div><b>Peter writes, years later</b><p class="say">${v(x.pen)}</p><span class="sm mut">${x.pref}</span></div></div></div></section>
<section class="band wash"><div class="w"><h2>How the walk works</h2><div class="five"><div><h3>Stand in the scene</h3><p>Twelve moments, in roughly the order they happened. One at a time.</p></div><div><h3>Answer for this month</h3><p>A normal month. Not your best week, and not your worst day.</p></div><div><h3>You name it</h3><p>We’ll show you which ones are loudest. You decide which one is governing.</p></div><div><h3>Carry a better question</h3><p>Leave with five days of practice and something to hand to a brother.</p></div></div><div class="row" style="margin-top:28px">${B('Start the walk','begin')}</div></div></section>`};

const walk=()=>{const q=Q[st.i],ans=st.a[q.id];return `<div class="n band" style="padding-top:26px"><p class="sm mut" style="margin-bottom:8px">${st.i+1} of 12 · ${e(q.place)}</p><div class="path" aria-hidden="true">${Q.map((x,i)=>`<i class="${i===st.i?'now':st.a[x.id]!=null?'on':''}"></i>`).join('')}</div>
<p>${q.scene}</p><div class="said"><h2 class="say" tabindex="-1">${v(q.line)}</h2><p class="sm mut">Peter, ${q.ref} (NIV)${/not|fast/.test(q.kind)?' · '+q.kind:''}</p></div>
<fieldset><legend>${q.ask}</legend>${S.map((s,i)=>`<label class="o"><input type="radio" name="a" id="a${i}" value="${i}" ${ans===i?'checked':''}><span>${s[0]}<small>${s[1]}</small></span></label>`).join('')}</fieldset>
<div id="inner">${inner(q)}</div>${q.care?`<p class="note">${q.care}</p>`:''}
<div class="row foot">${B('Back','back','g')}${B(st.i<11?'Next':'See what’s loudest','next')}<span class="sm" role="status" id="msg"></span></div></div>`};
const inner=q=>st.a[q.id]>=2?`<fieldset class="more"><legend>Does it ever sound like this in your head?</legend>${q.inner.map((s,i)=>`<label class="o"><input type="checkbox" name="t" id="t${i}" value="${i}" ${(st.t[q.id]||[]).includes(i)?'checked':''}><span>${s}</span></label>`).join('')}</fieldset>`:'';

const loud=()=>{const m=Math.max(...Q.map(q=>st.a[q.id]||0));return m===0?[]:Q.filter(q=>(st.a[q.id]||0)>=Math.min(m,2)).sort((a,b)=>st.a[b.id]-st.a[a.id]||(st.t[b.id]||[]).length-(st.t[a.id]||[]).length)};
const choose=()=>{const l=loud(),quiet=!l.length,show=st.all||quiet?Q:l;return `<div class="n band"><h2 tabindex="-1">${quiet?'Twelve quiet answers.':l.length===1?'One stood out. Is it the one?':'Which one is governing?'}</h2>
<p style="margin-top:14px">${quiet?'That may be a true picture of this month. Hold it loosely. Peter said “Surely not, Lord!” after Pentecost, with years of walking with Jesus behind him. Which one would the person who knows you best have marked differently?':'These are the ones you marked loudest. The others may grow out of one of them. Take a moment, then choose the one you’d least like to talk about. That’s often the one.'}</p>
<div style="margin-top:22px">${show.map(q=>`<button type="button" class="pick" data-act="pick" data-d="${q.id}"><span class="say">${v(q.line)}</span><span>${q.n} · ${q.ask}</span></button>`).join('')}</div>
<div class="row">${B('Back','backwalk','g')}${quiet||l.length===12?'':`<button type="button" class="link" data-act="all">${st.all?'Show only the loudest':'None of these. Show me all twelve.'}</button>`}</div></div>`};
const name=()=>{const q=by(st.pick);return `<div class="n band"><h2 tabindex="-1">Now say it your way.</h2><div class="said"><p class="say" style="margin:0">${v(q.line)}</p><p class="sm mut">${q.ref}</p></div><label class="t" for="own">If you asked God your version of this, out loud, what would you say?</label><textarea id="own" placeholder="Lord, …">${e(st.own)}</textarea><p class="sm mut" style="margin-top:8px">Optional. Only you see it, and it isn’t saved when you close this tab.</p><div class="row foot">${B('Back','tochoose','g')}${B('See where it leads','mine')}</div></div>`};

const thread=()=>{const l=Q.filter(q=>st.a[q.id]>=2),c={};l.forEach(q=>c[q.th]=(c[q.th]||0)+1);const m=Math.max(0,...Object.values(c)),k=Object.keys(c).filter(x=>c[x]===m);
 return m<2?'':k.length===1?`${m===3?'All three':'Two'} of the questions under ${T[k[0]].n.toLowerCase()} are loud this month. They may ${m===3?'all':'both'} be asking one thing: <b>${T[k[0]].q}</b>`:`Your louder questions gather in ${k.map(x=>T[x].n.toLowerCase()).join(' and ')}. Sit with both: ${k.map(x=>'<b>'+T[x].q+'</b>').join(' ')}`};
const bro=q=>`I walked through twelve things Peter said, and one of them landed on me: ${v(q.line)} (${q.ref.replace('from ','')})\n\n${st.own.trim()?'My version: '+qq(st.own.trim())+'\n\n':''}Would you ask me this at the end of the week: “How did it go with ${qn[q.id]}?” You don’t need to fix it. I just need somebody to ask.\n\nIf you want to walk it too: ${URL_}`;
const qn={trust:'trusting God without the explanation',speech:'slowing down before I speak for God',mercy:'putting down the count',hearing:'letting it be for me first',reward:'the record I keep of what God owes me',timing:'being faithful without a date',receiving:'letting someone help me',readiness:'where I sound stronger than I am',comparison:'keeping my eyes on my own road',correction:'letting someone correct me',surrender:'the thing I’m gripping',expectations:'taking weight off the people I love'};
const page=(q,mine)=>{const th=mine&&done()?thread():'',saved=hist.some(h=>h.date===today()&&h.pick===q.id);return `
<section class="wash band big"><div class="n"><h2 class="lab">${mine?'The question you named':e(q.place)}</h2><p class="say" ${mine?'':'tabindex="-1"'}>${v(q.line)}</p><p class="mut">Peter, ${q.ref} · ${q.kind}</p>${mine&&st.own.trim()?`<div class="own"><b>Your version</b><p style="margin:6px 0 0;font-size:1.15rem">${qq(e(st.own.trim()))}</p></div>`:mine?'':`<p style="margin-top:18px">${q.scene}</p><p><b>${q.ask}</b></p>`}</div></section>
<section class="band"><div class="w pair"><div><h3>What may be underneath</h3><p style="margin-top:12px">${q.under}</p>${mine&&(st.t[q.id]||[]).length?`<p class="mut">You said it sounds like: ${st.t[q.id].map(i=>qq(q.inner[i])).join(' ')}</p>`:''}${q.care?`<p class="note">${q.care}</p>`:''}</div><div><h3>${BL[q.id]||(q.id==='timing'?'What Jesus told them':'What Jesus asked him back')}</h3><p class="say">${v(q.back)}</p><p class="sm mut">${q.bref}</p><p>${q.bnote}</p></div></div></section>
<section class="pen band"><div class="n"><h2>Years later, Peter wrote</h2><p class="say">${v(q.pen)}</p><p class="sm mut">${q.pref}</p><p style="margin:16px 0 0">${q.pnote}</p></div></section>
<section class="carry band"><div class="n"><h3 class="lab">Carry this question instead</h3><p class="say">${q.next}</p></div></section>
<section class="band"><div class="n"><h2>Five days with it</h2><p class="mut" style="margin-top:8px">One a day, Monday to Friday. If you miss a day, pick up where you are.</p><div class="days">${q.d.map((d,i)=>`<label class="o"><input type="checkbox" name="day" id="d${i}" value="${q.id}.${i}" ${st.days[q.id+'.'+i]?'checked':''}><span><b>Day ${i+1}: ${DN[i]}</b>${d}</span></label>`).join('')}</div></div></section>
${mine&&done()?`<section class="band wash"><div class="n"><h2>All twelve, this month</h2><p class="mut" style="margin-top:8px">Not a score. A picture of where the noise is. Tap any one to open it.</p><div class="map">${Object.keys(T).map(k=>`<div><div><b>${T[k].n}</b><br><span class="sm mut">${T[k].q}</span></div><div class="cells">${Q.filter(x=>x.th===k).map(x=>`<button type="button" class="v${st.a[x.id]} ${x.id===q.id?'me':''}" data-act="open" data-d="${x.id}">${x.n}<small>${['Quiet','Now and then','Often','Running me'][st.a[x.id]]}</small></button>`).join('')}</div></div>`).join('')}</div>${th?`<p class="note">${th}</p>`:''}</div></section>`:''}
<section class="band noprint"><div class="n"><h2>Hand it to a brother</h2><p class="mut" style="margin:8px 0 16px">Formation happens with other men in it. Change the words until they’re yours, then send it to one man.</p><label class="t" for="bro">Your message</label><textarea id="bro" style="min-height:230px">${e(bro(q))}</textarea><div class="row" style="margin-top:12px">${navigator.share?B('Send it','sharebro')+B('Copy it','copybro','g'):B('Copy the message','copybro')}<span role="status" id="msg" class="sm"></span></div><div class="row noprint" style="margin-top:12px">${B('Copy my five days','copydays','g',q.id)}${B('Print this page','print','g')}</div>
${mine?`<label class="o" style="margin-top:30px"><input type="checkbox" id="keep" data-d="${q.id}" ${saved?'checked':''}><span>Remember this on my device<small>Off unless you choose it. Saves only the date and the question you named, so you can come back in 30 days and see if it has changed.</small></span></label>`:''}
<p class="next" style="margin-top:30px">Go deeper: <a href="${REL[q.id].href}">${REL[q.id].label}</a>, ${REL[q.id].why}. Or walk Peter’s whole story in <a href="/studies/simon-peter-shepherd/">Simon → Peter → Shepherd</a>.</p>
<div class="row" style="margin-top:22px">${mine?B('Choose a different one','tochoose','g')+B('Walk it again','begin','g'):B(done()&&st.pick?'Back to my question':'Start the walk',done()&&st.pick?'mine':'begin')+`<a class="link" href="#twelve">See all twelve</a>`}</div></div></section>`};

const twelve=()=>`<div class="w band"><h1 tabindex="-1">All twelve</h1><p class="mut" style="max-width:42rem;margin-top:14px">In roughly the order Peter said them. Ten are questions. One is a quick answer and one is a flat refusal, because those govern a man too. Three of them Peter asked well, and they show where the rest of us are headed.</p><div class="lib">${Q.map(q=>`<button type="button" class="pick" data-act="open" data-d="${q.id}"><span class="say">${v(q.line)}</span><span>${q.n} · ${q.ref.replace('from ','')}</span><span>${q.ask}</span></button>`).join('')}</div></div>`;

const plan=()=>{const q=by(L.q),p=[...(L.ice?[[8,'Loosen the room','Go around once, quick answers: “What’s a question you drove your parents crazy with as a kid?”']]:[]),
[5,'Set the room','Say it plainly: nobody has to share his answers. We don’t fix each other. What’s said here stays here, unless someone is in danger.'],
[12,'Walk it in silence','Each man walks the twelve on his own phone and names his one. No talking. You go through it too.'],
[8,'Read it out loud',`Read ${RD[q.id]} aloud. Then have another man read ${q.pref.replace('from ','')}. Ask: “What happened to this man between those two?”`],
[10,'Two by two','Pairs. Each man gets half the time. One talks, the other only listens, then says back what he heard.'],
[14,'Open the room',null],[5,'Carry it out',`Say the better question together: “${q.next}” Each man tells his partner which day of the five he’ll find hardest, then pray for each other by name.`]];
const tot=p.reduce((a,x)=>a+x[0],0);let mins=p.map(x=>Math.max(2,Math.round(x[0]*L.m/tot)));mins[p.length-2]+=L.m-mins.reduce((a,b)=>a+b,0);
const qs=[q.talk,`Jesus met Peter right there. What do you notice about how he was answered? (${q.bref.replace(/from |Peter’s own words, /g,'')})`,'Where does this question show up at home before it ever shows up at church?'];return{q,p,mins,qs}};
const leaders=()=>{const{q,p,mins,qs}=plan();return `<div class="n band"><h1 tabindex="-1">Lead a group through one question</h1><p class="mut" style="margin-top:14px">Pick a question, set your time, and the session fits itself to it.</p>
<div class="ctl"><div><label class="t" for="lq">The question</label><select id="lq">${Q.map(x=>`<option value="${x.id}" ${x.id===L.q?'selected':''}>${x.n}: ${x.ref.replace('from ','')}</option>`).join('')}</select></div><div><label class="t" for="lm">Total time</label><select id="lm">${[30,45,60,75,90].map(m=>`<option ${m===L.m?'selected':''} value="${m}">${m} minutes</option>`).join('')}</select></div></div>
<label class="o"><input type="checkbox" id="li" ${L.ice?'checked':''}><span>Include an icebreaker</span></label>
<div class="said"><p class="say" style="margin:0">${v(q.line)}</p><p class="sm mut">${q.ref}</p></div>
<div class="run">${p.map((x,i)=>`<div><span class="m">${mins[i]} min</span><div><h3>${x[1]}</h3>${x[2]?`<p>${x[2]}</p>`:`<ul>${qs.map(s=>`<li>${s}</li>`).join('')}</ul>`}</div></div>`).join('')}</div><div class="row" style="margin-top:14px">${B('Copy this session','copyplan')}${B('Print it','print','g')}<span role="status" id="msg" class="sm"></span></div></div>
<section class="band sand"><div class="n"><h2>Before you lead it</h2><ul class="plain" style="margin-top:16px"><li><b>Go first.</b> The room will only go as deep as you do. Name your own question before you ask for theirs.</li><li><b>Don’t diagnose.</b> “What may be underneath” is a place to look, not a verdict. Let a man tell you what’s there.</li><li><b>Never rank.</b> Nobody is further along because his answers were quiet. Peter’s refusal came after Pentecost.</li><li><b>Let silence work.</b> When a question lands, wait. Don’t rescue the room.</li><li><b>Know your limit.</b> If a man talks about hurting himself or someone else, or about abuse, stop the exercise and stay with him. Get your pastor or a professional involved that day. In the U.S., call or text 988, or 911 in an emergency.</li></ul>
<h3 style="margin-top:28px">If someone asks</h3><ul class="plain"><li>The link between each question and each letter is our observation. Peter never says, “I wrote this because of that night.”</li><li>Some scholars question whether Peter wrote 2 Peter himself. This study follows the church’s traditional view. Only the Timing question uses it.</li><li>Matthew 20:15 belongs to the landowner in Jesus’ parable, and Matthew 18:33 to the king. Jesus is telling both stories in answer to Peter.</li></ul></div></section>`};

function render(focus){app.innerHTML=view==='start'?start():view==='walk'?walk():view==='choose'?choose():view==='name'?name():view==='mine'?page(by(st.pick),1):view==='twelve'?twelve():view==='leaders'?leaders():page(by(view),0);app.className='pq'+(view==='mine'||by(view)?' pg':'');
 const top=view==='twelve'||by(view)?'#twelve':view==='leaders'?'#leaders':'#start';document.querySelectorAll('#pqTabs a').forEach(a=>a.getAttribute('href')===top?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 if(focus){(view==='start'?window.scrollTo({top:0,behavior:'instant'}):document.getElementById('pqTabs').scrollIntoView({behavior:'instant'}));app.querySelector('[tabindex="-1"]')?.focus({preventScroll:true})}}
const go=v=>{view=v;save();const h='#'+v;if(location.hash!==h)location.hash=h;else render(1)};
function route(f){const h=location.hash.slice(1)||'start';view=['start','twelve','leaders','walk'].includes(h)||by(h)?h:h==='choose'&&done()?h:(h==='name'||h==='mine')&&done()&&by(st.pick)?h:'start';render(f)}
async function copy(t,ok){const m=$('#msg');try{await navigator.clipboard.writeText(t);m.textContent=ok}catch(x){const a=document.createElement('textarea');a.value=t;a.style.position='fixed';document.body.append(a);a.select();let k=0;try{k=document.execCommand('copy')}catch(y){}a.remove();m.textContent=k?ok:'Copy is blocked here. Press and hold the text to copy it.'}}
app.addEventListener('click',ev=>{const b=ev.target.closest('[data-act]');if(!b)return;const d=b.dataset.d;({
 begin(){track('peter_question_start');st=fresh();go('walk')},resume(){st.i=Math.max(0,Q.findIndex(q=>st.a[q.id]==null));go('walk')},
 back(){if(st.i){st.i--;save();render(1)}else go('start')},backwalk(){st.i=11;go('walk')},
 next(){if(st.a[Q[st.i].id]==null){$('#msg').textContent='Choose the one that’s closest.';return}if(st.i<11){st.i++;save();render(1)}else if(done()){track('peter_question_finish');go('choose')}else{st.i=Q.findIndex(q=>st.a[q.id]==null);save();render(1)}},
 all(){st.all=!st.all;render(1)},pick(){if(st.pick!==d)st.own='';st.pick=d;go('name')},tochoose(){go('choose')},mine(){go('mine')},open(){d===st.pick&&view==='mine'?scrollTo({top:0,behavior:'instant'}):go(d)},
 print(){window.print()},
 sharebro(){navigator.share({title:'The Peter Question',text:$('#bro').value}).then(()=>track('share',{method:'native',content_type:'peter_question'})).catch(()=>{})},
 copybro(){copy($('#bro').value,'Copied. Now send it to one man.')},
 copydays(){const q=by(d);copy(`${v(q.line)} (${q.ref.replace('from ','')})\n\nCarry this instead: ${q.next}\n\n${q.d.map((x,i)=>`Day ${i+1}, ${DN[i]}: ${x}`).join('\n\n')}\n\nThe Peter Question: ${URL_}`,'Copied your five days.')},
 copyplan(){const{q,p,mins,qs}=plan();copy(`The Peter Question: ${q.n} (${L.m} minutes)\n${v(q.line)} ${q.ref}\n\n${p.map((x,i)=>`${mins[i]} min: ${x[1]}\n${x[2]||qs.map(s=>'- '+s).join('\n')}`).join('\n\n')}\n\n${URL_}`,'Copied the session.')}
})[b.dataset.act]?.()});
app.addEventListener('change',ev=>{const t=ev.target,q=Q[st.i];
 if(t.name==='a'){st.a[q.id]=+t.value;if(+t.value<2)delete st.t[q.id];$('#inner').innerHTML=inner(q);$('#msg').textContent=''}
 else if(t.name==='t')st.t[q.id]=[...app.querySelectorAll('[name=t]:checked')].map(x=>+x.value);
 else if(t.name==='day')st.days[t.value]=t.checked;
 else if(t.id==='keep'){hist=hist.filter(h=>h.date!==today());if(t.checked)hist.push({date:today(),pick:t.dataset.d});try{hist.length?localStorage.setItem(LK,JSON.stringify(hist)):localStorage.removeItem(LK)}catch(x){t.checked=false}}
 else if(['lq','lm','li'].includes(t.id)){t.id==='lq'?L.q=t.value:t.id==='lm'?L.m=+t.value:L.ice=t.checked;render();$('#'+t.id).focus({preventScroll:true})}
 save()});
app.addEventListener('input',ev=>{if(ev.target.id==='own'){st.own=ev.target.value;save()}});
addEventListener('hashchange',()=>route(1));
route();
})();
