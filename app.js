// Life Group Central: church life group hub. Firebase Auth + Firestore, hosted as a static site.
import { firebaseConfig } from './firebase-config.js';
import { SAMPLE } from './sample-data.js';

const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today=()=>ymd(new Date());
const pd=s=>{if(!s)return null;const p=String(s).split('-').map(Number);return p.length===3?new Date(p[0],p[1]-1,p[2]):null};
const fd=(s,o={month:'short',day:'numeric'})=>{const d=pd(s);return d?d.toLocaleDateString(undefined,o):''};
const uid=()=>Math.random().toString(36).slice(2,9)+Date.now().toString(36).slice(-5);
const ini=n=>String(n||'?').split(/\s+/).map(w=>w[0]).slice(0,2).join('').toUpperCase();

const ROLES=['Leader/Overseer','Mentor','Disciple','Visitor'];
const SERVES=['—','Host','Worship','Prayer lead','Outreach','Care','Kids','Hospitality'];
const AROLES=['Mentor','Disciple','Visitor'];
const STAGES=['Connect','Foundations','Baptized','Serving','Leading'];
const STAGE_INFO={Connect:'New to the group, building friendships',Foundations:'Learning the basics of following Jesus',Baptized:'Has made a public step of faith',Serving:'Using their gifts on a team',Leading:'Discipling others, ready to multiply'};
const VST=['First visit','Contacted','Returned','Joined'];
const S={
 members:{one:'member',f:[['name','Full name','text',1],['role','Role in group','sel',ROLES],['serves','Serves as','sel',SERVES],['mentor','Mentor','mem'],['status','Status','sel',['Active','New','Inactive']],['stage','Discipleship stage','sel',STAGES],['phone','Phone','tel'],['email','Email','email'],['birthday','Birthday','date'],['joined','Joined group','date'],['notes','Notes','area']]},
 tasks:{one:'task',f:[['title','Task','text',1],['owner','Assigned to','mem'],['due','Due','date'],['cat','Category','sel',['Ministry','Outreach','Hospitality','Care','Admin']],['done','Done','chk'],['notes','Notes','area']]},
 weekly:{one:'meeting',f:[['date','Meeting date','date',1],['lesson','Lesson or passage','text'],['verse','Memory verse for this week','text'],['verseText','Memory verse text','area'],['host','Host','mem'],['lead','Discussion lead','mem'],['worship','Worship','mem'],['prayer','Prayer time','mem'],['snacks','Snacks','mem'],['kids','Kids corner','mem'],['guests','Guests and visitors attending','number'],['notes','Notes','area']]},
 growth:{one:'journal entry',f:[['member','Member','mem',1],['date','Date','date'],['kind','Type','sel',['Check-in','Goal','Milestone']],['text','Entry','area',1]]},
 library:{one:'study',f:[['title','Title','text',1],['author','Author or source','text'],['type','Type','sel',['Book of the Bible','Book study','Video series','Topical']],['sessions','Sessions','number'],['status','Status','sel',['Current','Planned','Completed']],['notes','Notes','area']]},
 prayers:{one:'prayer request',f:[['request','Request','area',1],['who','Praying for','text'],['by','Shared by','mem'],['privacy','Who can see it','sel',['Whole group','Leaders and mentors only']],['date','Date','date'],['status','Status','sel',['Praying','Answered']],['answer','How God answered','area']]},
 visitors:{one:'visitor',f:[['name','Name','text',1],['phone','Phone','tel'],['email','Email','email'],['first','First visit','date'],['invited','Invited by','mem'],['follow','Follow-up by','mem'],['followDate','Follow up by (date)','date'],['stage','Stage','sel',VST],['next','Next step','text'],['notes','Notes','area']]},
 groups:{one:'group',f:[['name','Group name','text',1],['day','Meeting day','sel',['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']],['time','Time','text'],['place','Where you meet','text']]}
};
const VOD=[
['Psalm 119:105','Thy word is a lamp unto my feet, and a light unto my path.'],
['Proverbs 3:5-6','Trust in the LORD with all thine heart; and lean not unto thine own understanding. In all thy ways acknowledge him, and he shall direct thy paths.'],
['Isaiah 40:31','But they that wait upon the LORD shall renew their strength; they shall mount up with wings as eagles; they shall run, and not be weary; and they shall walk, and not faint.'],
['John 3:16','For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life.'],
['Romans 8:28','And we know that all things work together for good to them that love God, to them who are the called according to his purpose.'],
['Philippians 4:6-7','Be careful for nothing; but in every thing by prayer and supplication with thanksgiving let your requests be made known unto God. And the peace of God, which passeth all understanding, shall keep your hearts and minds through Christ Jesus.'],
['Joshua 1:9','Be strong and of a good courage; be not afraid, neither be thou dismayed: for the LORD thy God is with thee whithersoever thou goest.'],
['Matthew 11:28','Come unto me, all ye that labour and are heavy laden, and I will give you rest.'],
['Psalm 46:10','Be still, and know that I am God.'],
['Galatians 5:22-23','But the fruit of the Spirit is love, joy, peace, longsuffering, gentleness, goodness, faith, meekness, temperance: against such there is no law.'],
['2 Corinthians 5:17','Therefore if any man be in Christ, he is a new creature: old things are passed away; behold, all things are become new.'],
['Matthew 28:19-20','Go ye therefore, and teach all nations, baptizing them in the name of the Father, and of the Son, and of the Holy Ghost: teaching them to observe all things whatsoever I have commanded you: and, lo, I am with you alway, even unto the end of the world.'],
['Psalm 23:1','The LORD is my shepherd; I shall not want.'],
['Lamentations 3:22-23','It is of the LORD\'s mercies that we are not consumed, because his compassions fail not. They are new every morning: great is thy faithfulness.'],
['Micah 6:8','He hath shewed thee, O man, what is good; and what doth the LORD require of thee, but to do justly, and to love mercy, and to walk humbly with thy God?'],
['John 15:5','I am the vine, ye are the branches: He that abideth in me, and I in him, the same bringeth forth much fruit: for without me ye can do nothing.'],
['Romans 12:2','And be not conformed to this world: but be ye transformed by the renewing of your mind, that ye may prove what is that good, and acceptable, and perfect, will of God.'],
['Ephesians 2:8-9','For by grace are ye saved through faith; and that not of yourselves: it is the gift of God: Not of works, lest any man should boast.'],
['James 1:5','If any of you lack wisdom, let him ask of God, that giveth to all men liberally, and upbraideth not; and it shall be given him.'],
['1 John 1:9','If we confess our sins, he is faithful and just to forgive us our sins, and to cleanse us from all unrighteousness.'],
['Colossians 3:23','And whatsoever ye do, do it heartily, as to the Lord, and not unto men.'],
['Psalm 34:8','O taste and see that the LORD is good: blessed is the man that trusteth in him.'],
['Isaiah 41:10','Fear thou not; for I am with thee: be not dismayed; for I am thy God: I will strengthen thee; yea, I will help thee; yea, I will uphold thee with the right hand of my righteousness.'],
['Matthew 6:33','But seek ye first the kingdom of God, and his righteousness; and all these things shall be added unto you.'],
['2 Timothy 3:16-17','All scripture is given by inspiration of God, and is profitable for doctrine, for reproof, for correction, for instruction in righteousness: That the man of God may be perfect, throughly furnished unto all good works.'],
['John 13:34-35','A new commandment I give unto you, That ye love one another; as I have loved you, that ye also love one another. By this shall all men know that ye are my disciples, if ye have love one to another.'],
['Acts 2:42','And they continued stedfastly in the apostles\' doctrine and fellowship, and in breaking of bread, and in prayers.'],
['Galatians 6:2','Bear ye one another\'s burdens, and so fulfil the law of Christ.'],
['1 Thessalonians 5:16-18','Rejoice evermore. Pray without ceasing. In every thing give thanks: for this is the will of God in Christ Jesus concerning you.'],
['Psalm 139:14','I will praise thee; for I am fearfully and wonderfully made: marvellous are thy works; and that my soul knoweth right well.'],
['Hebrews 10:24-25','And let us consider one another to provoke unto love and to good works: Not forsaking the assembling of ourselves together, as the manner of some is; but exhorting one another.']];
const doy=d=>Math.floor((d-new Date(d.getFullYear(),0,0))/864e5);
const vodFor=d=>VOD[doy(d)%VOD.length];

const VIEWS=[['home','Home'],['reminders','Reminders'],['members','Members'],['tasks','Tasks'],['weekly','Weekly plan'],['attendance','Attendance'],['growth','Discipleship'],['scripture','Scripture'],['library','Study library'],['prayer','Prayer log'],['visitors','Visitors']];
const DATA=['members','contacts','tasks','weekly','growth','library','prayers','visitors','dismissed'];
const CONTACT=['phone','email','birthday','notes'];
const OTHER=['groups','roles','invites','admins','linvites'];
const PATH={linvites:'leadershipInvites'};
const raw={},st={};for(const k of [...DATA,...OTHER]){raw[k]=[];st[k]=[]}
let mode='loading',view='home',cur=null,fb=null;
let me={id:null,name:'',email:'',lead:false,as:null};
let myRoles={};
let lsCur=null;try{lsCur=localStorage.getItem('lgc-group')}catch(e){}
const isLead=()=>me.lead&&!me.as;
function roleIn(gid){if(me.as)return me.as;if(me.lead)return 'leadership';return myRoles[gid]?.role||null}
const myRole=()=>cur?roleIn(cur):null;
const full=()=>['leadership','overseer','mentor'].includes(myRole());
const manager=()=>['leadership','overseer'].includes(myRole());
const RLABEL={leadership:'Church leadership',overseer:'Leader/Overseer',mentor:'Mentor',disciple:'Disciple',visitor:'Visitor'};
const RORD=['overseer','mentor','disciple','visitor'];
function myMember(){const r=myRole();if(me.as&&(r==='disciple'||r==='visitor'))return st.members.find(m=>m.role===(r==='disciple'?'Disciple':'Visitor'))?.id||'';return myRoles[cur]?.memberId||''}
const myGroups=()=>{const gs=[...raw.groups].sort((a,b)=>String(a.name).localeCompare(String(b.name)));if(me.lead)return gs;return gs.filter(g=>myRoles[g.id])};
const LIMITED={disciple:['home','weekly','scripture','library','prayer','mygrowth'],visitor:['home','weekly','scripture','prayer']};
const allowed=()=>{const r=myRole();return LIMITED[r]||[...VIEWS.map(v=>v[0]),...(manager()?['people']:[])]};
const canEditRec=(col,r)=>full()||((col==='prayers'||col==='growth')&&r.byUser&&r.byUser===me.id);
const canAdd=col=>full()||col==='prayers'||(col==='growth'&&myRole()==='disciple'&&!!myMember());
const addBtn=(col,label)=>canAdd(col)?`<button class="btn p" data-add="${col}">${label}</button>`:'';
const seeP=p=>full()||p.privacy!=='Leaders and mentors only'||p.byUser===me.id;
function mergeC(){const c=new Map(st.contacts.map(x=>[x.id,x]));st.members=st.members.map(m=>{const x=c.get(m.id);if(!x)return m;const o={...m};for(const k of CONTACT)o[k]=x[k]??'';return o})}
function pick(gid){for(const k of DATA)st[k]=raw[k].filter(x=>x.gid===gid);mergeC()}
function derive(){const mg=myGroups();if(!mg.some(g=>g.id===cur))cur=(mg.find(g=>g.id===lsCur)||mg[0])?.id||null;pick(cur);for(const k of OTHER)st[k]=raw[k]}
function setGroup(id){cur=id;lsCur=id;try{localStorage.setItem('lgc-group',id)}catch(e){}ui.att='';ui.verse='';ui.gm='';derive()}
function withGroup(gid,fn){const c=cur;cur=gid;pick(gid);try{return fn()}finally{cur=c;pick(c)}}
const ui={q:'',role:'',taskF:'open',prayF:'Praying',gm:'',pm:'read',verse:'',att:'',win:14,kind:'',auth:'in',aerr:''};

const toast=(m,ms=2600)=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),ms)};
const mem=id=>st.members.find(m=>m.id===id);
const mn=id=>mem(id)?.name||'';
const byName=()=>[...st.members].sort((a,b)=>String(a.name).localeCompare(String(b.name)));
const group=()=>raw.groups.find(g=>g.id===cur)||{};

/* ---------- saving ---------- */
const strip=r=>{const o={};for(const [k,v] of Object.entries(r))if(k!=='id'&&v!==undefined)o[k]=v;return o};
const errMsg=e=>e?.code==='permission-denied'?"You don't have permission to change that.":e?.code==='unavailable'?"You're offline. It will save when you reconnect.":'Not saved: '+(e?.message||'something went wrong');
function upsert(col,r){const a=raw[col];const i=a.findIndex(x=>x.id===r.id&&x.gid===r.gid);if(i<0)a.push(r);else a[i]=r}
function dref(col,gid,id){const F=fb.fs;return gid?F.doc(fb.db,'groups',gid,PATH[col]||col,id):F.doc(fb.db,PATH[col]||col,id)}
async function save(col,rec){
 const r={...rec};if(!r.id)r.id=uid();r.updated=Date.now();if(col!=='groups'&&!r.gid)r.gid=cur;
 if(mode!=='live'){upsert(col,r);derive();render();return r}
 try{
  if(col==='groups')await fb.fs.setDoc(dref('groups',null,r.id),strip(r));
  else if(col==='members'){const pub={...r},con={gid:r.gid,updated:r.updated};for(const k of CONTACT){if(k in pub){con[k]=pub[k];delete pub[k]}}
   const b=fb.fs.writeBatch(fb.db);b.set(dref('members',r.gid,r.id),strip(pub));if(CONTACT.some(k=>k in con))b.set(dref('contacts',r.gid,r.id),con);await b.commit()}
  else await fb.fs.setDoc(dref(col,r.gid,r.id),strip(r));
 }catch(e){toast(errMsg(e),5000)}
 return r;
}
async function del(col,id){
 const r=st[col].find(x=>x.id===id)||raw[col].find(x=>x.id===id),gid=col==='groups'?null:(r?.gid||cur);
 if(mode!=='live'){raw[col]=raw[col].filter(x=>!(x.id===id&&x.gid===(gid||undefined)));derive();render();return}
 try{const b=fb.fs.writeBatch(fb.db);b.delete(dref(col,gid,id));if(col==='members')b.delete(dref('contacts',gid,id));await b.commit()}catch(e){toast(errMsg(e),5000)}
}
async function put(col,gid,id,data){
 const r={...data,id};if(gid)r.gid=gid;
 if(mode!=='live'){upsert(col,r);derive();render();return true}
 try{await fb.fs.setDoc(dref(col,gid,id),strip(r));return true}catch(e){toast(errMsg(e),5000);return false}
}
async function remove(col,gid,id){
 if(mode!=='live'){raw[col]=raw[col].filter(x=>!(x.id===id&&(x.gid||null)===(gid||null)));derive();render();return true}
 try{await fb.fs.deleteDoc(dref(col,gid,id));return true}catch(e){toast(errMsg(e),5000);return false}
}

/* ---------- views ---------- */
const nextMeeting=()=>[...st.weekly].filter(w=>w.date>=today()).sort((a,b)=>a.date<b.date?-1:1)[0];
const vWeeks=()=>st.weekly.filter(w=>w.verse).sort((a,b)=>String(b.date).localeCompare(String(a.date)));
const curVerse=()=>{const vs=vWeeks();return [...vs].reverse().find(w=>w.date>=today())||vs[0]};
const activeN=()=>st.members.filter(m=>m.status!=='Inactive').length;
const vWhen=w=>w.date>=today()?'for the meeting on '+fd(w.date,{weekday:'long',month:'short',day:'numeric'}):'from '+fd(w.date,{month:'short',day:'numeric'});
function setVerse(){const nm=nextMeeting();if(nm)openForm('weekly',nm);else openForm('weekly');setTimeout(()=>$('#f_verse')?.focus(),60)}
const dutyRows=w=>[['Host','host'],['Discussion lead','lead'],['Worship','worship'],['Prayer time','prayer'],['Snacks','snacks'],['Kids corner','kids']].map(([l,k])=>`<div><span>${l}</span>${esc(mn(w[k])||'Open')}</div>`).join('');
const dueTxt=t=>{if(!t.due)return'';const late=!t.done&&t.due<today();return `<span class="nw ${late?'late':'sub'}">${late?'Overdue · ':'Due '}${esc(fd(t.due))}</span>`};
const editBtn=(col,r,label)=>canEditRec(col,r)?`<button class="lnk" data-edit="${col}:${esc(r.id)}">${esc(label)}</button>`:`<span class="ro">${esc(label)}</span>`;

function home(){
 if(!full())return homeLite();
 const nm=nextMeeting(),open=st.tasks.filter(t=>!t.done).sort((a,b)=>String(a.due||'9').localeCompare(String(b.due||'9')));
 const pray=st.prayers.filter(p=>p.status!=='Answered').sort((a,b)=>String(b.date).localeCompare(String(a.date)));
 const vis=st.visitors.filter(v=>v.stage!=='Joined');
 const v=curVerse(),ans=st.prayers.filter(p=>p.status==='Answered').length;
 return `<div class="stats">
  <div><b>${st.members.filter(m=>m.status!=='Inactive').length}</b>active members</div>
  <div><b>${open.length}</b>open tasks</div>
  <div><b>${pray.length}</b>praying for</div>
  <div><b>${avgAtt()}</b>average attendance</div>
  <div><b>${ans}</b>answered prayers</div>
  <div><b>${vis.length}</b>visitors to follow up</div></div>
 <div class="grid3">
  <section class="panel"><div class="hd"><h3>Next gathering</h3><a href="#weekly">Plan</a></div>
   ${nm?`<div class="verse" style="font-size:26px;color:var(--acc)">${esc(fd(nm.date,{weekday:'long',month:'long',day:'numeric'}))}</div><p style="margin:0 0 6px;font-weight:600">${esc(nm.lesson||'Lesson to be chosen')}</p><div class="duty">${dutyRows(nm)}</div>${nm.notes?`<p class="sub">${esc(nm.notes)}</p>`:''}`:`<p class="empty">No upcoming meeting planned.</p><button class="btn" data-add="weekly">Plan a meeting</button>`}
  </section>
  <section class="panel"><div class="hd"><h3>Tasks due</h3><a href="#tasks">All tasks</a></div>
   <ul class="l">${open.slice(0,5).map(t=>`<li><button class="chk" data-tog="${esc(t.id)}" aria-pressed="false" aria-label="Mark done"></button><div class="grow">${editBtn('tasks',t,t.title)}<div class="sub">${esc(mn(t.owner)||'Unassigned')} ${dueTxt(t)}</div></div></li>`).join('')||'<li class="empty">Nothing open. Well done.</li>'}</ul>
  </section>
  <section class="panel"><div class="hd"><h3>This week's memory verse</h3><a href="#scripture">Practise</a></div>
   ${nm&&!nm.verse?`<p class="sub" style="margin-top:0"><span class="late">Not chosen yet</span> for ${esc(fd(nm.date,{weekday:'long',month:'short',day:'numeric'}))}.</p><button class="btn" data-setverse>Choose the verse</button>`:''}
   ${v&&(!nm||nm.verse)?`<p class="verse" style="font-size:21px">${esc(v.verseText)}</p><p class="sub"><b>${esc(v.verse)}</b> · ${esc(vWhen(v))} · ${(v.memorized||[]).length} of ${activeN()} recited</p>`:''}${!v&&!nm?'<p class="empty">Plan a meeting and choose its memory verse.</p>':''}
  </section>
  <section class="panel"><div class="hd"><h3>Praying for</h3><a href="#prayer">Prayer log</a></div>
   <ul class="l">${pray.slice(0,4).map(p=>`<li><div class="grow">${editBtn('prayers',p,p.request)}<div class="sub">${esc(p.who)} · ${esc(fd(p.date))}</div></div></li>`).join('')||'<li class="empty">No open requests.</li>'}</ul>
  </section>
  <section class="panel"><div class="hd"><h3>Visitor follow-up</h3><a href="#visitors">Pipeline</a></div>
   <ul class="l">${vis.slice(0,4).map(x=>`<li><div class="av">${esc(ini(x.name))}</div><div class="grow">${editBtn('visitors',x,x.name)}<div class="sub">${esc(x.stage)}${x.next?' · '+esc(x.next):''}${x.follow?' · '+esc(mn(x.follow)):''}</div></div></li>`).join('')||'<li class="empty">Everyone is followed up.</li>'}</ul>
  </section>
  <section class="panel"><div class="hd"><h3>Reminders</h3><a href="#reminders">All reminders</a></div>
   <ul class="l">${remList(7).slice(0,5).map(r=>`<li><div class="av ${r.n<0?'od':''}">${esc(ini(r.who))}</div><div class="grow"><b style="font-weight:600">${esc(r.title)}</b><div class="sub"><span class="${r.n<0?'late':''}">${esc(when(r.n))}</span> · ${esc(KIND[r.kind])}</div></div></li>`).join('')||'<li class="empty">Nothing coming up this week.</li>'}</ul>
  </section>
 </div>`;
}

function homeLite(){
 const nm=nextMeeting(),v=curVerse(),pray=st.prayers.filter(p=>p.status!=='Answered'&&seeP(p)).sort((a,b)=>String(b.date).localeCompare(String(a.date)));
 const m=mem(myMember());
 return `<p class="sub" style="margin:0 0 16px">You're in ${esc(group().name||'this group')} as a <b>${esc(RLABEL[myRole()])}</b>${m?` (${esc(m.name)})`:''}.</p>
 <div class="grid3">
  <section class="panel"><div class="hd"><h3>Next gathering</h3><a href="#weekly">Schedule</a></div>
   ${nm?`<div class="verse" style="font-size:26px;color:var(--acc)">${esc(fd(nm.date,{weekday:'long',month:'long',day:'numeric'}))}</div><p style="margin:0 0 6px;font-weight:600">${esc(nm.lesson||'Lesson to be chosen')}</p><p class="sub" style="margin:0">${esc([group().time,group().place].filter(Boolean).join(' · '))}</p><div class="duty">${dutyRows(nm)}</div>`:'<p class="empty">No upcoming meeting planned yet.</p>'}
  </section>
  <section class="panel"><div class="hd"><h3>This week's memory verse</h3><a href="#scripture">Practise</a></div>
   ${v?`<p class="verse" style="font-size:21px">${esc(v.verseText)}</p><p class="sub"><b>${esc(v.verse)}</b> · ${esc(vWhen(v))}</p>${(v.memorized||[]).includes(myMember())?'<p class="okk" style="margin:0">You have it memorized</p>':''}`:'<p class="empty">Your leader hasn\'t chosen this week\'s verse yet.</p>'}
  </section>
  <section class="panel"><div class="hd"><h3>Praying for</h3><a href="#prayer">Prayer log</a></div>
   <ul class="l">${pray.slice(0,4).map(p=>`<li><div class="grow"><b style="font-weight:600">${esc(p.request)}</b><div class="sub">${esc(p.who)} · ${esc(fd(p.date))}</div></div></li>`).join('')||'<li class="empty">No open requests.</li>'}</ul>
   <button class="btn" data-add="prayers" style="margin-top:8px">Share a prayer request</button>
  </section>
 </div>`;
}
function mygrowth(){
 const m=mem(myMember());
 if(!m)return `<section class="panel"><h2>My growth</h2><p>Your leader hasn't linked you to your member profile yet. Ask them to connect you in Group access.</p></section>`;
 const i=Math.max(0,STAGES.indexOf(m.stage||'Connect')),es=st.growth.filter(e=>e.member===m.id).sort((a,b)=>String(b.date).localeCompare(String(a.date)));
 return `<div class="bar"><h2>My growth</h2>${addBtn('growth','Add a journal entry')}</div>
 <section class="panel"><h3>${esc(m.name)}</h3><p class="sub" style="margin:4px 0 0">${m.mentor&&mn(m.mentor)?'Your mentor: '+esc(mn(m.mentor)):'No mentor assigned yet'}</p>
 <ol class="track">${STAGES.map((s,j)=>`<li class="${j<i?'done':j===i?'now':''}"><b>${s}</b><span>${STAGE_INFO[s]}</span></li>`).join('')}</ol></section>
 <section class="panel" style="margin-top:20px"><h3>My journal</h3><ul class="l">${es.map(e=>`<li><div class="grow"><span class="tag ${e.kind==='Milestone'?'a':''}">${esc(e.kind)}</span> <span class="sub nw">${esc(fd(e.date,{month:'short',day:'numeric',year:'numeric'}))}</span><div>${editBtn('growth',e,e.text)}</div></div></li>`).join('')||'<li class="empty">No entries yet. Write down a goal or something God is teaching you.</li>'}</ul></section>`;
}
const appLink=()=>location.origin+location.pathname;
const who=r=>r.name||r.email||'Someone';
const roleOpts=()=>[...(isLead()?['overseer']:[]),'mentor','disciple','visitor'];
const canChange=r=>isLead()||(manager()&&r.role!=='overseer'&&r.id!==me.id);
function people(){
 const g=group(),rs=raw.roles.filter(r=>r.gid===cur).sort((a,b)=>RORD.indexOf(a.role)-RORD.indexOf(b.role)||who(a).localeCompare(who(b)));
 const inv=raw.invites.filter(x=>x.gid===cur);
 const asSeg=me.lead?`<h3 style="margin-top:18px">See the app as</h3><p class="sub" style="margin-top:0">Check what each role sees in this group.</p><div class="mems">${RORD.map(r=>`<button data-as="${r}" aria-pressed="${me.as===r}">${RLABEL[r]}</button>`).join('')}</div>`:'';
 return `<div class="bar"><h2>Group access</h2></div>
 <div class="grid2 wide"><div>
 <section class="panel"><h3>Invite someone to ${esc(g.name||'this group')}</h3>
  <p class="sub" style="margin-top:0">Enter the email they'll sign in with, choose their role, and link them to their member profile.</p>
  <form id="invf" class="inv"><label for="ie">Email<input id="ie" type="email" required autocomplete="off" placeholder="name@example.com"></label>
   <label for="ir">Role<select id="ir">${roleOpts().map(r=>`<option value="${r}" ${r==='disciple'?'selected':''}>${RLABEL[r]}</option>`).join('')}</select></label>
   <label for="im">Member profile<select id="im"><option value="">Not linked</option>${byName().map(m=>`<option value="${esc(m.id)}">${esc(m.name)}</option>`).join('')}</select></label>
   <button class="btn p">Invite</button></form>
  <p class="sub" style="margin-bottom:0">Then send them the link to the app: <button class="lnk" data-copy style="color:var(--gt)">${esc(appLink())}</button>. They create an account with that email and join this group as soon as they confirm it.</p>
 </section>
 <section class="panel" style="margin-top:20px"><h3>People with access</h3><ul class="l">
  ${rs.map(r=>`<li><div class="av">${esc(ini(who(r)))}</div><div class="grow"><b>${esc(who(r))}</b>${r.id===me.id?' <span class="sub">(you)</span>':''}<div class="sub"><span class="tag ${r.role==='overseer'?'a':''}">${esc(RLABEL[r.role]||r.role)}</span> ${esc(r.email||'')}${r.memberId&&mn(r.memberId)?' · Profile: '+esc(mn(r.memberId)):' · Not linked to a member profile'}</div></div>${canChange(r)?`<button class="btn s" data-role="${esc(r.id)}">Change</button>`:''}</li>`).join('')||'<li class="empty">No one has joined yet.</li>'}
 </ul>
 ${inv.length?`<h3 style="margin-top:18px">Invited, not joined yet</h3><ul class="l">${inv.map(x=>`<li><div class="av">${esc(ini(x.id))}</div><div class="grow"><b>${esc(x.id)}</b><div class="sub"><span class="tag">${esc(RLABEL[x.role]||x.role)}</span>${x.memberId&&mn(x.memberId)?' · Profile: '+esc(mn(x.memberId)):''}${x.date?' · invited '+esc(fd(x.date)):''}</div></div>${isLead()||x.role!=='overseer'?`<button class="btn s" data-uninv="${esc(x.id)}">Cancel</button>`:''}</li>`).join('')}</ul>`:''}
 </section></div>
 <aside class="panel"><h3>What each role can do</h3>
  <ul class="sub" style="padding-left:18px;margin:0;display:grid;gap:6px">
   <li><b>Leader/Overseer</b>: everything in this group, and choosing who has access. Church leadership assigns overseers.</li>
   <li><b>Mentor</b>: everything in this group: members, tasks, attendance, discipleship, prayer, visitors and reminders.</li>
   <li><b>Disciple</b>: home, weekly plan, scripture, study library, prayer requests shared with the group, and their own growth journal. Can add prayer requests and journal entries.</li>
   <li><b>Visitor</b>: home, weekly plan, scripture and prayer requests shared with the group. Can add prayer requests.</li></ul>
  <p class="sub">Phone numbers, emails, birthdays and notes are only visible to overseers, mentors and church leadership.</p>${asSeg}
 </aside></div>`;
}
function openRole(id){const r=raw.roles.find(x=>x.id===id&&x.gid===cur);if(!r)return;armed=false;
 editing={custom:async()=>{const role=$('#rr').value,memberId=$('#rm').value;if(await put('roles',cur,id,{...strip(r),role,memberId}))toast('Access saved')}};
 const opts=[...new Set([...roleOpts(),r.role])];
 $('#frm').innerHTML=`<h3>${esc(who(r))} in ${esc(group().name||'this group')}</h3>
 <label for="rr">Role<select id="rr">${opts.map(x=>`<option value="${x}" ${r.role===x?'selected':''}>${RLABEL[x]}</option>`).join('')}</select></label>
 <label for="rm">Their member profile<select id="rm"><option value="">Not linked</option>${byName().map(m=>`<option value="${esc(m.id)}" ${r.memberId===m.id?'selected':''}>${esc(m.name)}</option>`).join('')}</select></label>
 <p class="sub" style="margin:0">Linking lets disciples see their own growth journey and mark the weekly memory verse when they know it.</p>
 <div class="acts"><button type="button" class="btn del" id="rdel">Remove from group</button><button type="button" class="btn" id="fcancel">Cancel</button><button class="btn p">Save</button></div>`;
 $('#dlg').showModal();
 $('#rdel').addEventListener('click',async e=>{if(!armed){armed=true;e.target.textContent='Tap again to remove';return}$('#dlg').close();if(await remove('roles',cur,id))toast('Removed from the group')});
}
const okEmail=v=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
async function invite(gid,email,role,memberId){
 email=String(email||'').trim().toLowerCase();if(!okEmail(email)){toast('Enter a valid email address');return false}
 if(raw.roles.some(r=>r.gid===gid&&(r.email||'').toLowerCase()===email)){toast('That person is already in this group. Use Change to update their role.',4500);return false}
 const ok=await put('invites',gid,email,{role,memberId:memberId||'',email,by:me.name||'',date:today()});
 if(ok)toast(`Invited ${email}. Send them the link to the app.`,4500);return ok;
}
function accessSection(){
 const gs=myGroups(),ovs=raw.roles.filter(r=>r.role==='overseer'),oinv=raw.invites.filter(x=>x.role==='overseer');
 const gname=id=>raw.groups.find(g=>g.id===id)?.name||'a removed group';
 const admins=mode==='live'?raw.admins:[{id:me.id||'you',name:'You',email:'demo mode'}];
 return `<div class="grid2" style="margin-top:24px">
 <section class="panel"><h3>Group leaders and overseers</h3>
 <p class="sub" style="margin-top:0">Each group's leader/overseer runs only their own group and invites its mentors, disciples and visitors.</p>
 <form id="oinvf" class="inv"><label for="oe">Email<input id="oe" type="email" required autocomplete="off" placeholder="name@example.com"></label>
  <label for="og" style="grid-column:span 2">Group<select id="og">${gs.map(g=>`<option value="${esc(g.id)}">${esc(g.name)}</option>`).join('')}</select></label>
  <button class="btn p" ${gs.length?'':'disabled'}>Invite overseer</button></form>
 <ul class="l" style="margin-top:10px">${ovs.map(r=>`<li><div class="av">${esc(ini(who(r)))}</div><div class="grow"><b>${esc(who(r))}</b><div class="sub">Oversees ${esc(gname(r.gid))} · ${esc(r.email||'')}</div></div><button class="btn s" data-orole="${esc(r.gid)}~${esc(r.id)}">Change</button></li>`).join('')}
 ${oinv.map(x=>`<li><div class="av">${esc(ini(x.id))}</div><div class="grow"><b>${esc(x.id)}</b><div class="sub">Invited to oversee ${esc(gname(x.gid))}, not joined yet</div></div><button class="btn s" data-uninv="${esc(x.gid)}~${esc(x.id)}">Cancel</button></li>`).join('')}
 ${!ovs.length&&!oinv.length?'<li class="empty">No overseers yet.</li>':''}</ul></section>
 <section class="panel"><h3>Church leadership</h3>
 <p class="sub" style="margin-top:0">Leadership sees and manages every group, creates groups and assigns overseers.</p>
 <form id="linvf" class="inv"><label for="le">Email<input id="le" type="email" required autocomplete="off" placeholder="name@example.com"></label><button class="btn p" style="grid-column:3">Invite to leadership</button></form>
 <ul class="l" style="margin-top:10px">${admins.map(a=>`<li><div class="av">${esc(ini(who(a)))}</div><div class="grow"><b>${esc(who(a))}</b>${a.id===me.id?' <span class="sub">(you)</span>':''}<div class="sub">${esc(a.email||'')}</div></div>${a.id!==me.id&&mode==='live'?`<button class="btn s" data-unadmin="${esc(a.id)}">Remove</button>`:''}</li>`).join('')}
 ${raw.linvites.map(x=>`<li><div class="av">${esc(ini(x.id))}</div><div class="grow"><b>${esc(x.id)}</b><div class="sub">Invited, not joined yet</div></div><button class="btn s" data-unlinv="${esc(x.id)}">Cancel</button></li>`).join('')}</ul></section></div>`;
}
function noGroup(){
 if(isLead())return `<section class="panel"><h2>Create your first group</h2><p>Add a life group, then fill in its members, meetings and more. You can create as many groups as your church has.</p><div class="acts"><button class="btn p" data-newgroup>New group</button>${mode==='live'?'<button class="btn" data-loadsample>Add two sample groups to try it out</button>':''}</div></section>${accessSection()}`;
 return `<section class="panel"><h2>Welcome${me.name?', '+esc(me.name):''}</h2><p>You're signed in as <b>${esc(me.email)}</b>, but you haven't joined a group yet.</p><p>Ask your group leader or church leadership to invite this email address. Once they do, you'll join automatically.</p><button class="btn p" data-recheck>Check again</button></section>`;
}

function memberRows(){
 const q=ui.q.toLowerCase();
 const list=byName().filter(m=>(!ui.role||m.role===ui.role)&&(!q||[m.name,m.email,m.phone,m.role].join(' ').toLowerCase().includes(q)));
 return list.map(m=>`<tr><td data-l="Name">${editBtn('members',m,m.name)}</td><td data-l="Role"><span class="tag">${esc(m.role||'Disciple')}</span>${m.serves&&m.serves!=='—'?` <span class="sub nw">${esc(m.serves)}</span>`:''}</td><td data-l="Mentor">${esc(mn(m.mentor))}</td><td data-l="Status">${esc(m.status)}</td><td data-l="Stage">${esc(m.stage)}</td><td data-l="Phone" class="nw">${esc(m.phone)}</td><td data-l="Email">${esc(m.email)}</td></tr>`).join('')||'<tr><td colspan="7" class="empty">No members match.</td></tr>';
}
function members(){
 const counts=ROLES.map(r=>[r,st.members.filter(m=>(m.role||'Disciple')===r).length]).filter(x=>x[1]);
 return `<div class="bar"><h2>Members</h2>${addBtn('members','Add member')}</div>
 <div class="bar"><input id="q" type="search" placeholder="Search name, phone, email" value="${esc(ui.q)}" aria-label="Search members">
  <select id="rf" aria-label="Filter by role"><option value="">All roles</option>${ROLES.map(r=>`<option ${ui.role===r?'selected':''}>${r}</option>`).join('')}</select>
  <span class="sub">${counts.map(([r,n])=>`${esc(r)} ${n}`).join(' · ')}</span></div>
 <div class="scroll"><table class="stack"><thead><tr><th>Name</th><th>Role</th><th>Mentor</th><th>Status</th><th>Discipleship</th><th>Phone</th><th>Email</th></tr></thead><tbody id="mrows">${memberRows()}</tbody></table></div>`;
}

function tasks(){
 const list=st.tasks.filter(t=>ui.taskF==='all'||(ui.taskF==='open'?!t.done:t.done)).sort((a,b)=>(a.done-b.done)||String(a.due||'9').localeCompare(String(b.due||'9')));
 const seg=[['open','Open'],['done','Done'],['all','All']].map(([k,l])=>`<button data-tf="${k}" aria-pressed="${ui.taskF===k}">${l}</button>`).join('');
 const load=byName().map(m=>[m,st.tasks.filter(t=>!t.done&&t.owner===m.id).length]).filter(x=>x[1]);
 return `<div class="bar"><h2>Tasks</h2><div class="seg">${seg}</div>${addBtn('tasks','Add task')}</div>
 <div class="grid2 wide">
 <section class="panel"><ul class="l">${list.map(t=>`<li class="${t.done?'done':''}"><button class="chk" data-tog="${esc(t.id)}" aria-pressed="${!!t.done}" aria-label="${t.done?'Mark open':'Mark done'}">${t.done?'✓':''}</button><div class="grow">${editBtn('tasks',t,t.title)}<div class="sub">${esc(mn(t.owner)||'Unassigned')} · ${esc(t.cat||'')} ${dueTxt(t)}</div>${t.notes?`<div class="sub">${esc(t.notes)}</div>`:''}</div></li>`).join('')||'<li class="empty">No tasks here.</li>'}</ul></section>
 <section class="panel"><h3>Who's carrying what</h3><ul class="l">${load.map(([m,n])=>`<li><div class="av">${esc(ini(m.name))}</div><div class="grow">${esc(m.name)}<div class="sub">${esc(m.role)}</div></div><b>${n}</b></li>`).join('')||'<li class="empty">No open tasks assigned.</li>'}</ul></section></div>`;
}

function weekly(){
 const all=[...st.weekly].sort((a,b)=>String(a.date).localeCompare(String(b.date)));
 const up=all.filter(w=>w.date>=today()),past=all.filter(w=>w.date<today()).reverse();
 const row=(w,i)=>`<div class="meet ${i===0&&w.date>=today()?'next':''}"><div class="d">${esc(fd(w.date,{month:'short',day:'numeric'}))}<small>${esc(fd(w.date,{weekday:'long'}))}</small></div><div><h3>${editBtn('weekly',w,w.lesson||'Lesson to be chosen')}</h3>${w.verse?`<p style="margin:4px 0 0;font-size:15px"><span class="tag">Memory verse</span> <b>${esc(w.verse)}</b>${full()?` <span class="sub">· ${(w.memorized||[]).length} of ${activeN()} recited</span>`:''}</p>`:w.date>=today()&&full()?`<p style="margin:4px 0 0;font-size:15px"><span class="tag a">Memory verse</span> <button class="lnk" data-edit="weekly:${esc(w.id)}" style="color:var(--acc)">Choose this week's verse</button></p>`:''}<div class="duty">${dutyRows(w)}</div>${w.date<=today()&&full()?`<p style="margin:10px 0 0;font-size:15px"><a href="#attendance" data-goatt="${esc(w.id)}" style="color:var(--gt);font-weight:600">${Array.isArray(w.present)?`Attendance: ${w.present.length} members${+w.guests?' + '+(+w.guests)+' guest'+(+w.guests===1?'':'s'):''}`:'Take attendance'}</a></p>`:''}${w.notes?`<p class="sub" style="margin:8px 0 0">${esc(w.notes)}</p>`:''}</div></div>`;
 const g=group();
 return `<div class="bar"><h2>Weekly plan</h2><span class="sub">${esc([g.day&&g.day+'s',g.time,g.place].filter(Boolean).join(' · '))}</span>${addBtn('weekly','Plan a meeting')}</div>
 <section>${up.map(row).join('')||'<p class="empty">No upcoming meetings. Plan the next one to assign hosts, worship, snacks and more.</p>'}</section>
 ${past.length?`<details style="margin-top:20px"><summary class="btn" style="display:inline-flex;align-items:center">Past meetings (${past.length})</summary>${past.map(row).join('')}</details>`:''}`;
}

const taken=()=>st.weekly.filter(w=>Array.isArray(w.present)&&w.date<=today()).sort((a,b)=>String(a.date).localeCompare(String(b.date)));
const tot=w=>(w.present||[]).length+(+w.guests||0);
const avgAtt=()=>{const T=taken().slice(-4);return T.length?Math.round(T.reduce((s,w)=>s+tot(w),0)/T.length*10)/10:'–'};
function memberAtt(m){const T=taken().filter(w=>!m.joined||w.date>=m.joined);const n=T.filter(w=>w.present.includes(m.id)).length;let miss=0;for(let i=T.length-1;i>=0&&!T[i].present.includes(m.id);i--)miss++;return{n,of:T.length,miss}}
function attendance(){
 const all=[...st.weekly].sort((a,b)=>String(b.date).localeCompare(String(a.date)));
 const pick=st.weekly.find(w=>w.id===ui.att)||all.find(w=>w.date<=today())||all[all.length-1];
 const pres=pick?.present||[];
 const roster=byName().filter(m=>m.status!=='Inactive'||pres.includes(m.id));
 const T=taken(),last=T.slice(-10),max=Math.max(1,...last.map(tot));
 const act=byName().filter(m=>m.status!=='Inactive').map(m=>[m,memberAtt(m)]);
 const care=act.filter(([,a])=>a.miss>=2);
 const g=+pick?.guests||0;
 return `<div class="bar"><h2>Attendance</h2>${all.length?`<select id="am" aria-label="Choose meeting">${all.map(w=>`<option value="${esc(w.id)}" ${w.id===pick?.id?'selected':''}>${esc(fd(w.date,{month:'short',day:'numeric',year:'numeric'}))} · ${esc(w.lesson||'Meeting')}</option>`).join('')}</select>`:''}<button class="btn p" data-add="weekly">Add meeting</button></div>
 <div class="stats"><div><b>${avgAtt()}</b>average, last 4 meetings</div><div><b>${T.length?tot(T[T.length-1]):'–'}</b>at the last meeting</div><div><b>${last.reduce((s,w)=>s+(+w.guests||0),0)}</b>guests, last ${last.length} meetings</div><div><b>${care.length}</b>need a check-in</div></div>
 <div class="grid2 wide">
 <section class="panel">${pick?`<div class="hd"><h3>${esc(fd(pick.date,{weekday:'long',month:'long',day:'numeric'}))}</h3></div><p style="margin:0;font-weight:600">${esc(pick.lesson||'')}</p>
  <p class="sub" style="margin:4px 0 0">${Array.isArray(pick.present)?`${pres.length} of ${roster.length} members present${g?` · ${g} guest${g===1?'':'s'}`:''}`:'Attendance not taken yet. Tap each person who came.'}</p>
  <div class="mems">${roster.map(m=>`<button data-att="${esc(pick.id)}:${esc(m.id)}" aria-pressed="${pres.includes(m.id)}">${esc(m.name)}</button>`).join('')||'<span class="empty">Add members first.</span>'}</div>
  <div class="bar" style="margin:16px 0 0"><span style="font-weight:600">Guests and visitors</span><div class="seg"><button data-gst="${esc(pick.id)}:-1" aria-label="One fewer guest">−</button><button disabled aria-live="polite" style="min-width:3em">${g}</button><button data-gst="${esc(pick.id)}:1" aria-label="One more guest">+</button></div><button class="btn s" data-allp="${esc(pick.id)}">Everyone was here</button></div>${pick.verse?`<h3 style="margin-top:20px;font-size:19px">Recited ${esc(pick.verse)}</h3><p class="sub" style="margin:2px 0 0">Tap each person who recited this week's memory verse.</p><div class="mems">${roster.map(m=>`<button data-memo="${esc(pick.id)}:${esc(m.id)}" aria-pressed="${(pick.memorized||[]).includes(m.id)}">${esc(m.name)}</button>`).join('')}</div>`:''}`:'<p class="empty">Plan a meeting first, then take attendance here.</p>'}
 </section>
 <section class="panel"><h3>Needs a check-in</h3><p class="sub" style="margin-top:-4px">Members who missed the last two or more meetings.</p><ul class="l">${care.map(([m,a])=>`<li><div class="av">${esc(ini(m.name))}</div><div class="grow">${editBtn('members',m,m.name)}<div class="sub">Missed last ${a.miss} meetings${m.phone?' · '+esc(m.phone):''}</div></div><button class="btn s" data-care="${esc(m.id)}">Add task</button></li>`).join('')||'<li class="empty">Everyone has been around lately.</li>'}</ul></section></div>
 <div class="grid2" style="margin-top:20px">
 <section class="panel"><h3>Last ${last.length||''} meetings</h3><p class="sub" style="margin-top:-4px"><span style="color:var(--gt)">■</span> members <span style="color:var(--acc)">■</span> guests</p>
  <div class="rows">${last.map(w=>`<span class="sub nw">${esc(fd(w.date))}</span><div class="trk"><i style="width:${w.present.length/max*100}%"></i><i class="gu" style="width:${(+w.guests||0)/max*100}%"></i></div><b class="nw">${tot(w)}</b>`).join('')||'<span class="empty">No attendance taken yet.</span>'}</div></section>
 <section class="panel"><h3>By member</h3><div class="rows">${act.map(([m,a])=>`<span class="nw" style="font-size:15px">${esc(m.name)}</span><div class="trk"><i style="width:${a.of?a.n/a.of*100:0}%"></i></div><span class="sub nw">${a.of?`${a.n} of ${a.of}`:'–'}</span>`).join('')}</div></section></div>`;
}

const addDays=(s,n)=>{const d=pd(s);d.setDate(d.getDate()+n);return ymd(d)};
const dUntil=s=>Math.round((pd(s)-pd(today()))/864e5);
const when=n=>n<0?`${-n} day${n===-1?'':'s'} overdue`:n===0?'Today':n===1?'Tomorrow':`In ${n} days`;
const KIND={verse:'Memory verse',bday:'Birthday',visit:'Visitor follow-up',care:'Member check-in',pray:'Prayer follow-up',task:'Task'};
function nextBday(b){const p=String(b).split('-').map(Number);if(p.length<3||!p[1])return null;const t=pd(today());let n=new Date(t.getFullYear(),p[1]-1,p[2]);if(n<t)n=new Date(t.getFullYear()+1,p[1]-1,p[2]);return{date:ymd(n),age:p[0]>1900?n.getFullYear()-p[0]:null}}
const nb=s=>String(s||'').replace(/-/g,'\u2011');
const visDue=v=>v.followDate||addDays(v.first||today(),2);
function remList(win){
 const out=[],gone=new Set(st.dismissed.map(d=>d.id)),T=taken(),lastT=T.length?T[T.length-1].date:'';
 for(const m of st.members){if(m.status==='Inactive'||!m.birthday)continue;const b=nextBday(m.birthday);if(!b)continue;
  out.push({key:'bday-'+m.id+'-'+b.date,kind:'bday',date:b.date,who:m.name,id:m.id,title:`${m.name}'s birthday${b.age?` (turns ${b.age})`:''}`,sub:fd(b.date,{weekday:'long',month:'long',day:'numeric'})+(m.phone?' · '+nb(m.phone):'')})}
 for(const v of st.visitors){if(v.stage==='Joined')continue;const d=visDue(v);
  out.push({key:'visit-'+v.id+'-'+d,kind:'visit',date:d,who:v.name,id:v.id,title:`Follow up with ${v.name}`,sub:[v.stage,v.next,v.follow&&'by '+mn(v.follow),nb(v.phone)].filter(Boolean).join(' · ')})}
 for(const m of st.members){if(m.status==='Inactive')continue;const a=memberAtt(m);if(a.miss<2)continue;
  out.push({key:'care-'+m.id+'-'+lastT,kind:'care',date:today(),who:m.name,id:m.id,title:`Check in with ${m.name}`,sub:`Missed the last ${a.miss} meetings`+(m.phone?' · '+nb(m.phone):'')})}
 for(const p of st.prayers){if(p.status==='Answered'||!p.date)continue;const age=-dUntil(p.date);if(age<14)continue;const k=Math.floor(age/14),d=addDays(p.date,k*14);
  out.push({key:'pray-'+p.id+'-'+k,kind:'pray',date:d,who:p.who||mn(p.by),id:p.id,title:`Ask how this is going: ${p.request}`,sub:`For ${p.who||'—'} · praying ${age} days`})}
 for(const w of st.weekly){if(w.verse||w.date<today())continue;
  out.push({key:'verse-'+w.id,kind:'verse',date:addDays(w.date,-6)<today()?today():addDays(w.date,-6),who:'MV',id:w.id,title:`Choose the memory verse for ${fd(w.date,{weekday:'long',month:'short',day:'numeric'})}`,sub:w.lesson||'Weekly memory verse'})}
 for(const t of st.tasks){if(t.done||!t.due)continue;
  out.push({key:'task-'+t.id,kind:'task',date:t.due,who:mn(t.owner)||'?',id:t.id,title:t.title,sub:mn(t.owner)||'Unassigned'})}
 return out.map(r=>({...r,n:dUntil(r.date)})).filter(r=>!gone.has(r.key)&&r.n<=win&&(r.kind!=='task'||r.n<=2)).sort((a,b)=>a.n-b.n||a.title.localeCompare(b.title));
}
const icsTxt=s=>String(s||'').replace(/\\/g,'\\\\').replace(/;/g,'\;').replace(/,/g,'\\,').replace(/\r?\n/g,'\\n');
const fold=l=>{const out=[];while(l.length>73){out.push(l.slice(0,73));l=' '+l.slice(73)}out.push(l);return out.join('\r\n')};
function vevent(id,date,summary,desc,yearly){
 const stamp=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+/,'');
 return ['BEGIN:VEVENT','UID:'+id+'@lifegroupcentral','DTSTAMP:'+stamp,'DTSTART;VALUE=DATE:'+date.replace(/-/g,''),'DTEND;VALUE=DATE:'+addDays(date,1).replace(/-/g,''),
  'SUMMARY:'+icsTxt(summary),'DESCRIPTION:'+icsTxt(desc+'\nFrom Life Group Central.'),'TRANSP:TRANSPARENT',...(yearly?['RRULE:FREQ=YEARLY']:[]),
  'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+icsTxt(summary),'TRIGGER:-PT15H','END:VALARM','END:VEVENT'].map(fold).join('\r\n');
}
function icsFor(r){
 if(r.kind==='bday'){const m=mem(r.id),b=nextBday(m.birthday);return vevent('bday-'+m.id,b.date,m.name+"'s birthday",'Life group member birthday.',true)}
 return vevent(r.key,r.n<0?today():r.date,r.title,r.sub,false);
}
function download(name,events){
 const body=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Life Group Central//EN','CALSCALE:GREGORIAN','METHOD:PUBLISH',...events,'END:VCALENDAR'].join('\r\n')+'\r\n';
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([body],{type:'text/calendar;charset=utf-8'}));a.download=name;document.body.append(a);a.click();
 setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500);
}
const slug=s=>String(s||'reminder').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40)||'reminder';
function icsOne(key){const r=remList(400).find(x=>x.key===key);if(!r)return;download(slug(r.title)+'.ics',[icsFor(r)]);toast('Open the downloaded file to add it to your calendar',4000)}
function icsBdays(){const ms=st.members.filter(m=>m.status!=='Inactive'&&nextBday(m.birthday||''));if(!ms.length){toast('No birthdays saved yet');return}
 download(slug(group().name)+'-birthdays.ics',ms.map(m=>icsFor({kind:'bday',id:m.id})));toast(`${ms.length} birthday${ms.length===1?'':'s'} ready. Open the file to add them, repeating every year.`,5000)}
function icsAll(){const rs=remList(ui.win).filter(r=>r.kind!=='bday'&&(!ui.kind||r.kind===ui.kind));if(!rs.length){toast('No reminders in this window');return}
 download(slug(group().name)+'-reminders.ics',rs.map(icsFor));toast(`${rs.length} reminder${rs.length===1?'':'s'} ready. Open the file to add them.`,5000)}
const remBtns=r=>{const cal=`<button class="btn s" data-ics="${esc(r.key)}">Add to calendar</button>`;
 const b={bday:`<button class="btn s" data-dis="${esc(r.key)}">Sent wishes</button>`,
  visit:`<button class="btn s" data-fu="${esc(r.id)}">Followed up</button><button class="btn s" data-snz="${esc(r.id)}">Snooze 3 days</button>`,
  care:`<button class="btn s" data-dis="${esc(r.key)}">Checked in</button><button class="btn s" data-care="${esc(r.id)}">Make a task</button>`,
  pray:`<button class="btn s" data-dis="${esc(r.key)}">Asked</button><button class="btn s" data-ans="${esc(r.id)}">Answered</button>`,
  task:`<button class="btn s" data-tog="${esc(r.id)}">Done</button>`,verse:`<button class="btn s" data-edit="weekly:${esc(r.id)}">Choose verse</button>`}[r.kind];return b+cal};
function reminders(){
 const all=remList(ui.win),list=all.filter(r=>!ui.kind||r.kind===ui.kind);
 const grp=[['Overdue',r=>r.n<0],['Today',r=>r.n===0],['This week',r=>r.n>0&&r.n<=7],['Later',r=>r.n>7]];
 const seg=[7,14,30].map(n=>`<button data-win="${n}" aria-pressed="${ui.win===n}">${n} days</button>`).join('');
 const hasB=st.members.some(m=>m.birthday);
 return `<div class="bar"><h2>Reminders</h2><div class="seg">${seg}</div><select id="rk" aria-label="Kind of reminder"><option value="">Everything (${all.length})</option>${Object.entries(KIND).map(([k,l])=>`<option value="${k}" ${ui.kind===k?'selected':''}>${l} (${all.filter(r=>r.kind===k).length})</option>`).join('')}</select></div>
 <div class="grid2 wide"><section>${grp.map(([g,f])=>{const rs=list.filter(f);return rs.length?`<h3 style="margin:8px 0 4px;${g==='Overdue'?'color:var(--warn)':''}">${g}</h3><ul class="l rem">${rs.map(r=>`<li><div class="av k-${r.kind}">${esc(ini(r.who))}</div><div class="grow"><b style="font-weight:600">${esc(r.title)}</b><div class="sub"><span class="tag">${KIND[r.kind]}</span> <span class="${r.n<0?'late':''}">${esc(when(r.n))}</span> · ${esc(r.sub)}</div><div class="row">${remBtns(r)}</div></div></li>`).join('')}</ul>`:''}).join('')||'<p class="empty">Nothing coming up. Birthdays, visitor follow-ups, members who have missed meetings, prayer requests to check on and tasks due soon all show up here.</p>'}</section>
 <aside class="panel"><h3>Get reminders on your phone</h3>
  <p>Download a calendar file and open it to add reminders to Google Calendar, Apple Calendar or Outlook. Each one alerts you the evening before.</p>
  <div class="acts" style="margin-top:0">${hasB?`<button class="btn p" data-allb>Every birthday, yearly</button>`:''}<button class="btn" data-allr>All reminders, next ${ui.win} days</button></div>
  <h3 style="margin-top:18px">How reminders work</h3>
  <ul class="sub" style="padding-left:18px;margin:0">
   <li>Birthdays show up ${ui.win} days ahead.</li>
   <li>Visitors are due on their follow-up date, or two days after their first visit. "Followed up" sets the next one for a week later.</li>
   <li>Members who miss two meetings in a row get a check-in.</li>
   <li>Open prayer requests come back every two weeks so someone asks how it's going.</li>
   <li>Tasks appear two days before they're due.</li>
   <li>Each upcoming meeting without a memory verse reminds you to choose one, starting six days before.</li></ul>
 </aside></div>`;
}

const STC=['#cfe7de','#93cbb8','#4fa88f','#237d67','#0f4f43'];
function gStats(g){return withGroup(g.id,()=>{const act=st.members.filter(m=>m.status!=='Inactive'),T=taken(),last=T[T.length-1],L4=T.slice(-4);
 return{g,act:act.length,avg:avgAtt(),last,rate:L4.length&&act.length?Math.round(L4.reduce((s,w)=>s+w.present.length,0)/L4.length/act.length*100):null,
  pray:st.prayers.filter(p=>p.status!=='Answered').length,vis:st.visitors.filter(v=>v.stage!=='Joined').length,joined:st.visitors.filter(v=>v.stage==='Joined').length,
  open:st.tasks.filter(t=>!t.done).length,over:st.tasks.filter(t=>!t.done&&t.due&&t.due<today()).length,care:act.filter(m=>memberAtt(m).miss>=2).length,
  due:remList(0).length,nm:nextMeeting(),stages:STAGES.map(s=>act.filter(m=>(m.stage||'Connect')===s).length),
  leaders:act.filter(m=>m.role==='Leader/Overseer').map(m=>m.name),mix:ROLES.slice(1).map(r=>[r,act.filter(m=>m.role===r).length]).filter(x=>x[1])}})}
function gCard(x){const g=x.g,tot=x.stages.reduce((a,b)=>a+b,0)||1,fl=[];
 if(!x.last)fl.push('No attendance taken yet');else if(-dUntil(x.last.date)>14)fl.push('No attendance taken since '+fd(x.last.date));
 if(x.nm&&!x.nm.verse)fl.push('No memory verse chosen for the next meeting');
 if(x.over)fl.push(`${x.over} overdue task${x.over===1?'':'s'}`);
 if(x.care)fl.push(`${x.care} member${x.care===1?'':'s'} missing meetings`);
 if(x.due)fl.push(`${x.due} reminder${x.due===1?'':'s'} due`);
 return `<article class="panel"><div class="hd"><h3><button class="lnk" data-open="${esc(g.id)}" style="font:inherit">${esc(g.name||'Untitled group')}</button></h3><button class="btn s" data-open="${esc(g.id)}">Open</button></div>
 <p class="sub" style="margin:0">${esc([g.day&&g.day+'s',g.time,g.place].filter(Boolean).join(' · '))}${x.leaders.length?' · Led by '+esc(x.leaders.join(', ')):''}</p><p class="sub" style="margin:2px 0 0">${x.mix.map(([r,n])=>`${n} ${r.toLowerCase()}${n===1?'':'s'}`).join(' · ')}${(()=>{const o=raw.roles.filter(r=>r.gid===g.id&&r.role==='overseer').map(who);return o.length?' · Overseer: '+esc(o.join(', ')):' · No overseer has joined yet'})()}</p>
 <div class="kp"><div><b>${x.avg}</b>average attendance</div><div><b>${x.rate==null?'–':x.rate+'%'}</b>of members come</div><div><b>${x.act}</b>active members</div><div><b>${x.vis}</b>visitors in follow-up</div><div><b>${x.pray}</b>prayer requests</div><div><b>${x.open}</b>open tasks</div></div>
 <div class="stg" role="img" aria-label="Discipleship: ${STAGES.map((s,i)=>s+' '+x.stages[i]).join(', ')}">${x.stages.map((n,i)=>n?`<i style="width:${n/tot*100}%;background:${STC[i]}"></i>`:'').join('')}</div>
 <p class="lg">${STAGES.map((s,i)=>x.stages[i]?`<span style="--c:${STC[i]}">${s} ${x.stages[i]}</span>`:'').join('')}</p>
 ${fl.length?`<ul class="flags">${fl.map(f=>`<li>${esc(f)}</li>`).join('')}</ul>`:'<p class="okk">On track</p>'}
 <p class="sub" style="margin:10px 0 0">${x.nm?`Next: ${esc(fd(x.nm.date,{weekday:'short',month:'short',day:'numeric'}))} · ${esc(x.nm.lesson||'Lesson to be chosen')}${x.nm.verse?' · Memory verse '+esc(x.nm.verse):''}`:'No upcoming meeting planned'}</p></article>`}
function overview(){
 const gs=myGroups().map(gStats),sum=k=>gs.reduce((s,x)=>s+(+x[k]||0),0);
 const wk=Math.round(gs.reduce((s,x)=>s+(typeof x.avg==='number'?x.avg:0),0)),lead=gs.reduce((s,x)=>s+x.stages[4],0);
 return `<div class="bar"><h2>All groups</h2><button class="btn p" data-newgroup>New group</button></div>
 <div class="stats"><div><b>${gs.length}</b>groups</div><div><b>${sum('act')}</b>active members</div><div><b>${wk}</b>people in a group each week</div><div><b>${sum('vis')}</b>visitors in follow-up</div><div><b>${sum('pray')}</b>open prayer requests</div><div><b>${lead}</b>leading or ready to lead</div></div>
 <div class="ov">${gs.map(gCard).join('')||'<p class="empty">No groups yet. Create the first one.</p>'}</div>
 ${accessSection()}`;
}

function growth(){
 const act=byName().filter(m=>m.status!=='Inactive');
 const cols=STAGES.map((s,i)=>{const ms=act.filter(m=>(m.stage||'Connect')===s);return `<div class="col"><h3>${s}<span>${ms.length}</span></h3><p class="sub" style="margin:-6px 4px 10px">${STAGE_INFO[s]}</p>${ms.map(m=>`<div class="chip">${editBtn('members',m,m.name)}<div class="sub">${esc(m.role)}${m.mentor&&mn(m.mentor)?' · mentor '+esc(mn(m.mentor)):''}</div><div class="row">${i>0?`<button class="btn s" data-mv="members:${esc(m.id)}:-1" aria-label="Move back">‹ Back</button>`:''}${i<STAGES.length-1?`<button class="btn s" data-mv="members:${esc(m.id)}:1">Next step ›</button>`:''}</div></div>`).join('')}</div>`}).join('');
 const j=st.growth.filter(e=>!ui.gm||e.member===ui.gm).sort((a,b)=>String(b.date).localeCompare(String(a.date)));
 return `<div class="bar"><h2>Discipleship track</h2><span class="sub">Move each person forward as they grow.</span></div>
 <div class="board">${cols}</div>
 <div class="bar" style="margin-top:32px"><h2>Personal growth journal</h2><select id="gm" aria-label="Filter by member"><option value="">Everyone</option>${byName().map(m=>`<option value="${esc(m.id)}" ${ui.gm===m.id?'selected':''}>${esc(m.name)}</option>`).join('')}</select>${addBtn('growth','Add entry')}</div>
 <section class="panel"><ul class="l">${j.map(e=>`<li><div class="av">${esc(ini(mn(e.member)))}</div><div class="grow"><b>${esc(mn(e.member)||'Former member')}</b> <span class="tag ${e.kind==='Milestone'?'a':''}">${esc(e.kind)}</span> <span class="sub nw">${esc(fd(e.date,{month:'short',day:'numeric',year:'numeric'}))}</span><div>${editBtn('growth',e,e.text)}</div></div></li>`).join('')||'<li class="empty">No entries yet. Log check-ins, goals and milestones here.</li>'}</ul></section>`;
}

function practice(t){
 if(ui.pm==='read')return esc(t);
 return t.split(/(\s+)/).map(w=>{if(/^\s+$/.test(w)||!w)return w;
  if(ui.pm==='first'){const m=w.match(/^([^A-Za-z]*)([A-Za-z])(.*?)([^A-Za-z]*)$/);return m?esc(m[1]+m[2]+m[4]):esc(w)}
  return `<span class="w" role="button" tabindex="0">${esc(w)}</span>`}).join('');
}
function scripture(){
 const d=new Date(),plan=[...Array(7)].map((_,i)=>{const x=new Date(d);x.setDate(d.getDate()+i);return[x,vodFor(x)]});
 const vs=vWeeks(),nm=nextMeeting();
 const cur=vs.find(v=>v.id===ui.verse)||curVerse();
 const act=byName().filter(m=>m.status!=='Inactive');
 const seg=[['read','Read'],['first','First letters'],['hide','Hide words']].map(([k,l])=>`<button data-pm="${k}" aria-pressed="${ui.pm===k}">${l}</button>`).join('');
 return `<div class="bar"><h2>Scripture memorization</h2>${full()?`<button class="btn p" data-setverse>${nm&&nm.verse?'Change this week\'s verse':'Choose this week\'s verse'}</button>`:''}</div>
 <p class="sub" style="margin:-8px 0 18px">A new memory verse each week. Practise it during the week and recite it at the next meeting.</p>
 <div class="grid2 wide">
 <section class="panel">${cur?`<div class="bar" style="margin-bottom:6px"><h3 style="margin-right:auto">${editBtn('weekly',cur,cur.verse)}</h3><div class="seg">${seg}</div></div><p class="sub" style="margin:-4px 0 0">Memory verse ${esc(vWhen(cur))}</p>
  <p class="verse" id="pv">${practice(String(cur.verseText||''))}</p>${ui.pm==='hide'?'<p class="sub">Say each word, then tap it to check.</p>':''}
  ${full()?'':`<p class="sub" style="margin-top:14px">${(cur.memorized||[]).length} people in the group have this one memorized.</p>`}<p class="sub" style="margin-top:14px">${full()?'Who has it memorized? Tap a name to mark it.':'Got it memorized? Tap your name.'}</p><div class="mems">${act.filter(m=>full()||m.id===myMember()).map(m=>`<button data-memo="${esc(cur.id)}:${esc(m.id)}" aria-pressed="${(cur.memorized||[]).includes(m.id)}">${esc(m.name)}</button>`).join('')}</div>`:`<p class="empty">${full()?'Choose a memory verse for the next meeting so the group can learn it together this week.':'Your leader hasn\'t chosen a memory verse yet.'}</p>`}
 </section>
 <section class="panel"><h3>Week by week</h3><ul class="l">${vs.map(v=>`<li><div class="grow"><button class="lnk" data-pick="${esc(v.id)}">${esc(v.verse)}</button><div class="sub">${esc(fd(v.date,{month:'short',day:'numeric',year:'numeric'}))}${v.lesson?' · '+esc(v.lesson):''} · ${(v.memorized||[]).length} recited</div></div></li>`).join('')||'<li class="empty">None yet.</li>'}</ul></section></div>
 <div class="bar" style="margin-top:32px"><h2>Daily scripture</h2><span class="sub">King James Version, one verse a day</span></div>
 <section class="panel"><ul class="l">${plan.map(([x,v],i)=>`<li><div style="width:6.5em;flex:none"><b class="nw">${i?esc(x.toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'})):'Today'}</b></div><div class="grow"><b>${esc(v[0])}</b><div class="sub" style="font-size:15px">${esc(v[1])}</div></div></li>`).join('')}</ul></section>`;
}

function library(){
 const cols=['Current','Planned','Completed'];
 return `<div class="bar"><h2>Bible study library</h2>${addBtn('library','Add study')}</div>
 ${cols.map(c=>{const bs=st.library.filter(b=>(b.status||'Planned')===c);return `<h3 style="margin:18px 0 10px">${c} <span class="sub" style="font-family:Figtree">${bs.length}</span></h3><div class="books">${bs.map(b=>`<div class="book ${c}"><h3 style="font-size:20px">${editBtn('library',b,b.title)}</h3><div class="sub">${esc(b.author)}</div><p style="margin:8px 0 0"><span class="tag">${esc(b.type)}</span> ${b.sessions?`<span class="sub nw">${esc(b.sessions)} sessions</span>`:''}</p>${b.notes?`<p class="sub" style="margin:8px 0 0">${esc(b.notes)}</p>`:''}</div>`).join('')||'<p class="empty">None.</p>'}</div>`}).join('')}`;
}

function prayer(){
 const seg=[['Praying','Praying'],['Answered','Answered'],['all','All']].map(([k,l])=>`<button data-pf="${k}" aria-pressed="${ui.prayF===k}">${l}</button>`).join('');
 const list=st.prayers.filter(seeP).filter(p=>ui.prayF==='all'||(p.status||'Praying')===ui.prayF).sort((a,b)=>String(b.date).localeCompare(String(a.date)));
 const days=s=>{const d=pd(s);return d?Math.max(0,Math.round((pd(today())-d)/864e5)):0};
 return `<div class="bar"><h2>Prayer log</h2><div class="seg">${seg}</div>${addBtn('prayers','Add request')}</div>
 <section>${list.map(p=>`<div class="pr"><div><p style="font-size:18px">${editBtn('prayers',p,p.request)}</p><p class="sub">For ${esc(p.who||'—')}${p.by?' · shared by '+esc(mn(p.by)):''} · ${esc(fd(p.date))}${p.status!=='Answered'?` · praying ${days(p.date)} day${days(p.date)===1?'':'s'}`:''}</p></div>
  <div>${p.privacy==='Leaders and mentors only'?'<span class="tag">Leaders only</span> ':''}${p.status==='Answered'?'<span class="tag a">Answered</span>':canEditRec('prayers',p)?`<button class="btn s" data-ans="${esc(p.id)}">Mark answered</button>`:''}</div>${p.answer?`<div class="ans">${esc(p.answer)}</div>`:''}</div>`).join('')||'<p class="empty">No requests here.</p>'}</section>`;
}

function visitors(){
 const cols=VST.map((s,i)=>{const vs=st.visitors.filter(v=>(v.stage||'First visit')===s);return `<div class="col"><h3>${s}<span>${vs.length}</span></h3>${vs.map(v=>`<div class="chip">${editBtn('visitors',v,v.name)}<div class="sub">First visit ${esc(fd(v.first))}${v.invited?' · invited by '+esc(mn(v.invited)):''}</div>${v.follow?`<div class="sub">Follow-up: ${esc(mn(v.follow))}</div>`:''}${v.next?`<div style="font-size:15px;margin-top:4px">Next: ${esc(v.next)}</div>`:''}${v.phone?`<div class="sub nw">${esc(v.phone)}</div>`:''}
  <div class="row">${i>0?`<button class="btn s" data-mv="visitors:${esc(v.id)}:-1" aria-label="Move back">‹</button>`:''}${i<VST.length-1?`<button class="btn s" data-mv="visitors:${esc(v.id)}:1">${esc(VST[i+1])} ›</button>`:''}${s==='Joined'&&!v.memberId?`<button class="btn s" data-conv="${esc(v.id)}">Add to members</button>`:''}</div></div>`).join('')}</div>`}).join('');
 return `<div class="bar"><h2>Visitor connections</h2>${addBtn('visitors','Add visitor')}</div><div class="board">${cols}</div>`;
}

const R={overview,home,mygrowth,people,reminders,members,tasks,weekly,attendance,growth,scripture,library,prayer,visitors};
const book=`<svg viewBox="0 0 320 210" aria-hidden="true"><g stroke="#ffe2d9" stroke-width="2" stroke-linecap="round">${[...Array(9)].map((_,i)=>{const a=(-160+i*17.5)*Math.PI/180;return `<line class="ray" x1="${160+Math.cos(a)*52}" y1="${78+Math.sin(a)*52}" x2="${160+Math.cos(a)*78}" y2="${78+Math.sin(a)*78}" style="animation-delay:${i*.3}s" opacity=".6"/>`}).join('')}</g>
<ellipse cx="160" cy="196" rx="140" ry="9" fill="#06302a" opacity=".55"/>
<path d="M160 90C124 74 66 72 20 86V190C66 178 124 180 160 196Z" fill="#f7fbf9"/><path d="M160 90C196 74 254 72 300 86V190C254 178 196 180 160 196Z" fill="#dcefe8"/>
<path d="M160 90V196C150 190 140 186 128 184V100C140 94 150 92 160 90Z" fill="#c9ded6" opacity=".7"/>
<g stroke="#9cb9ae" stroke-width="3" stroke-linecap="round">${[0,1,2,3,4,5,6].map(i=>`<line x1="40" y1="${104+i*11}" x2="${i===6?100:140}" y2="${100+i*11}"/><line x1="180" y1="${100+i*11}" x2="${i===6?230:280}" y2="${104+i*11}"/>`).join('')}</g>
<path d="M156 194V206L162 200L168 206V194" fill="#e4573d"/><path d="M162 92C166 120 158 160 162 196" stroke="#e4573d" stroke-width="5" fill="none"/></svg>`;


const hero=()=>{const [ref,txt]=vodFor(new Date());return `<section class="hero"><div class="wrap" style="width:100%"><div class="lbl">Verse of the day · ${esc(new Date().toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'}))}</div><blockquote>${esc(txt)}</blockquote><cite>${esc(ref)} (KJV)</cite></div>${book}</section>`};
function authView(){
 const e=`<p class="err" id="aerr" role="alert">${esc(ui.aerr)}</p>`,u=fb?.auth?.currentUser;
 if(mode==='verify')return `<section class="panel auth"><h2>Confirm your email</h2><p>We sent a link to <b>${esc(u?.email||'')}</b>. Open it to confirm your address, then come back here.</p>${e}<div class="acts"><button class="btn p" data-verified>I've confirmed it</button><button class="btn" data-resend>Send the link again</button></div><p class="sub">Can't find it? Check your spam or promotions folder.</p></section>`;
 const google=`<div class="or">or</div><button class="btn" data-google style="width:100%">Continue with Google</button>`;
 if(ui.auth==='reset')return `<section class="panel auth"><h2>Reset your password</h2><p class="sub">We'll email you a link to choose a new password.</p><form id="authf" data-kind="reset"><label for="au_email">Email<input id="au_email" type="email" autocomplete="email" required></label>${e}<button class="btn p">Send reset link</button></form><div class="alt"><button data-au="in">Back to sign in</button></div></section>`;
 if(ui.auth==='up')return `<section class="panel auth"><h2>Create your account</h2><p class="sub">Use the email your group leader invited.</p><form id="authf" data-kind="up"><label for="au_name">Your name<input id="au_name" autocomplete="name" required></label><label for="au_email">Email<input id="au_email" type="email" autocomplete="email" required></label><label for="au_pw">Password<input id="au_pw" type="password" autocomplete="new-password" minlength="6" required></label>${e}<button class="btn p">Create account</button></form>${google}<div class="alt"><span class="sub">Already have an account?</span><button data-au="in">Sign in</button></div></section>`;
 return `<section class="panel auth"><h2>Sign in</h2><p class="sub">Your group's members, meetings, prayer and discipleship in one place.</p><form id="authf" data-kind="in"><label for="au_email">Email<input id="au_email" type="email" autocomplete="email" required></label><label for="au_pw">Password<input id="au_pw" type="password" autocomplete="current-password" required></label>${e}<button class="btn p">Sign in</button></form>${google}<div class="alt"><button data-au="up">Create an account</button><button data-au="reset">Forgot password?</button></div></section>`;
}
function render(){
 const ae=document.activeElement,aid=ae&&ae.id,sel=ae&&ae.selectionStart;
 if(mode==='auth'||mode==='verify'||mode==='loading'||mode==='error'){
  $('#gbox').innerHTML='';$('#nav').innerHTML='';$('#acct').innerHTML=mode==='verify'?'<button data-signout>Sign out</button>':'';
  $('#heroWrap').innerHTML=mode==='loading'?'':hero();
  $('#view').innerHTML=mode==='loading'?'<p class="sub">Opening Life Group Central…</p>':mode==='error'?`<section class="panel auth"><h2>Can't reach the app</h2><p>${esc(ui.aerr)}</p><button class="btn p" onclick="location.reload()">Try again</button></section>`:authView();
  if(aid){const el=document.getElementById(aid);if(el)el.focus()}
  return;
 }
 const g=group(),mg=myGroups(),ov=view==='overview';
 $('#gbox').innerHTML=(mg.length>1||(isLead()&&mg.length)?`<select id="gsel" aria-label="Choose group">${isLead()?`<option value="" ${ov?'selected':''}>All groups</option>`:''}${mg.map(x=>`<option value="${esc(x.id)}" ${x.id===cur&&!ov?'selected':''}>${esc(x.name)}</option>`).join('')}</select>`:mg.length?`<span class="gname">${esc(mg[0].name)}</span>`:'')
  +(cur&&!ov&&manager()?`<button class="grp" data-settings>${esc([g.day&&g.day+'s',g.time].filter(Boolean).join(' · ')||'Group settings')}</button>`:'');
 $('#acct').innerHTML=mode==='live'?`<span>${esc(me.name)}</span><button data-signout>Sign out</button>`:'';
 if(!ov&&cur&&!allowed().includes(view))view='home';
 const due=cur&&full()?remList(0).length:0,al=allowed();
 const V=[...(isLead()?[['overview','All groups']]:[]),...(cur?[...VIEWS.filter(v=>al.includes(v[0])),...(al.includes('mygrowth')?[['mygrowth','My growth']]:[]),...(al.includes('people')?[['people','Group access']]:[])]:[])];
 $('#nav').innerHTML=V.map(([k,l])=>`<a href="#${k}" ${view===k?'aria-current="page"':''}>${l}${k==='reminders'&&due?` <span class="cnt" aria-label="${due} due">${due}</span>`:''}</a>`).join('');
 $('#heroWrap').innerHTML=view==='home'&&cur?hero():'';
 let note='';
 if(me.as)note=`<div class="note"><span>You're seeing this group as a <b>${RLABEL[me.as]}</b> would.</span><button class="btn s" data-as="">Back to leadership view</button></div>`;
 else if(mode==='preview')note=`<div class="note"><span>Demo mode, shown as church leadership. Add your Firebase settings to <b>firebase-config.js</b> to save real data. Changes here are not kept.</span></div>`;
 else if(mode==='live'&&isLead()&&[...DATA,'groups'].some(k=>raw[k].some(r=>r.sample)))note=`<div class="note"><span>Sample groups are filled in so you can see how everything works. Clear them when you're ready to add your real groups.</span><button class="btn s" data-clear>Clear sample data</button></div>`;
 $('#view').innerHTML=note+(ov&&isLead()?overview():cur?R[view]():noGroup());
 if(aid){const el=document.getElementById(aid);if(el){el.focus();try{if(sel!=null)el.setSelectionRange(sel,sel)}catch(e){}}}
}

/* ---------- form ---------- */
let editing=null,armed=false;
function openForm(col,rec,preset){
 const sc=S[col],r=rec||{...preset};editing={col,rec};armed=false;
 if(!rec){for(const [k,,t,x] of sc.f){if(r[k]!=null)continue;const o=x;if(t==='date'&&['date','first','joined'].includes(k))r[k]=today();if(k==='followDate')r[k]=addDays(today(),2);if(t==='sel')r[k]=o[0]}if(col==='members'&&!r.role)r.role='Disciple';if(!full()&&(col==='prayers'||col==='growth')){const mm=myMember();if(col==='prayers'&&mm)r.by=mm;if(col==='growth')r.member=mm;}}
 const opt=(o,v)=>o.map(x=>`<option ${x===v?'selected':''}>${esc(x)}</option>`).join('');
 const field=([k,l,t,x])=>{const sel=t==='sel',req=sel?0:x,o=sel?x:null,v=r[k]??'',id='f_'+k;
  if(t==='chk')return `<label class="ck"><input type="checkbox" id="${id}" ${v?'checked':''}>${l}</label>`;
  if(t==='area')return `<label for="${id}">${l}<textarea id="${id}" ${req?'required':''}>${esc(v)}</textarea></label>`;
  if(t==='sel')return `<label for="${id}">${l}<select id="${id}">${opt(o,v)}</select></label>`;
  if(t==='mem')return `<label for="${id}">${l}<select id="${id}" ${req?'required':''}><option value="">—</option>${byName().map(m=>`<option value="${esc(m.id)}" ${m.id===v?'selected':''}>${esc(m.name)}</option>`).join('')}</select></label>`;
  return `<label for="${id}">${l}<input id="${id}" type="${t}" value="${esc(v)}" ${req?'required':''}></label>`};
 $('#frm').innerHTML=`<h3>${rec?'Edit':'New'} ${sc.one}</h3>${sc.f.map(field).join('')}<div class="acts">${rec&&col!=='groups'?'<button type="button" class="btn del" id="fdel">Delete</button>':''}<button type="button" class="btn" id="fcancel" style="${rec&&col!=='groups'?'':'margin-left:auto'}">Cancel</button><button class="btn p">Save</button></div>`;
 $('#dlg').showModal();
 setTimeout(()=>{const f=$('#frm input,#frm textarea,#frm select');f&&f.focus()},30);
}
$('#frm').addEventListener('submit',e=>{e.preventDefault();if(!editing)return;if(editing.custom){editing.custom();$('#dlg').close();return}
 const {col,rec}=editing,out={...(rec||{})};
 for(const [k,,t] of S[col].f){const el=document.getElementById('f_'+k);out[k]=t==='chk'?el.checked:t==='number'?(el.value===''?'':+el.value):el.value.trim()}
 if(col==='weekly'&&out.verse&&!out.memorized)out.memorized=[];
 if(!rec&&(col==='prayers'||col==='growth'))out.byUser=me.id;
 let newG=null;if(col==='groups'&&!rec){out.id=uid();newG=out.id}
 if(col==='prayers'&&out.answer&&out.status==='Praying'&&!rec?.answer)out.status='Answered';
 save(col,out);if(newG){setGroup(newG);location.hash='home';render()}$('#dlg').close();toast('Saved');});
$('#frm').addEventListener('click',e=>{
 if(e.target.id==='fcancel')$('#dlg').close();
 if(e.target.id==='fdel'){if(!armed){armed=true;e.target.textContent='Tap again to delete';return}const {col,rec}=editing;del(col,rec.id);$('#dlg').close();toast('Deleted')}});

/* ---------- events ---------- */
document.addEventListener('click',e=>{
 const ga=e.target.closest('[data-goatt]');if(ga){ui.att=ga.dataset.goatt}
 const b=e.target.closest('button,[role=button]');if(!b)return;const d=b.dataset;
 if(d.au){ui.auth=d.au;ui.aerr='';return render()}
 if('google' in d)return googleIn(b);
 if('verified' in d)return checkVerified(b);
 if('resend' in d)return resend(b);
 if('signout' in d)return fb&&fb.A.signOut(fb.auth);
 if(d.add)return openForm(d.add);
 if(d.edit){const [c,id]=d.edit.split(':');const r=st[c].find(x=>x.id===id);if(r)openForm(c,r);return}
 if('settings' in d)return openForm('groups',raw.groups.find(g=>g.id===cur)||null);
 if('newgroup' in d)return openForm('groups');
 if(d.open){setGroup(d.open);location.hash='home';render();return}
 if(d.role)return openRole(d.role);
 if(d.orole){const [g,id]=d.orole.split('~');setGroup(g);location.hash='people';setTimeout(()=>openRole(id),50);return}
 if(d.uninv){const [g,id]=d.uninv.includes('~')?d.uninv.split('~'):[cur,d.uninv];remove('invites',g,id).then(ok=>ok&&toast('Invite cancelled'));return}
 if(d.unlinv){remove('linvites',null,d.unlinv).then(ok=>ok&&toast('Invite cancelled'));return}
 if(d.unadmin){if(!b.dataset.armed){b.dataset.armed=1;b.textContent='Tap again to remove';return}remove('admins',null,d.unadmin).then(ok=>ok&&toast('Removed from church leadership'));return}
 if('copy' in d){navigator.clipboard?.writeText(appLink()).then(()=>toast('Link copied'),()=>toast(appLink(),6000));return}
 if('recheck' in d){recheck(b);return}
 if('loadsample' in d){loadSample(b);return}
 if('as' in d){me.as=d.as||null;if(me.as)location.hash='home';render();return}
 if(d.tog){const t=st.tasks.find(x=>x.id===d.tog);if(t){save('tasks',{...t,done:!t.done});toast(t.done?'Reopened':'Done')}return}
 if(d.mv){const [c,id,dl]=d.mv.split(':');const r=st[c].find(x=>x.id===id);const L=c==='members'?STAGES:VST;if(r){const i=Math.max(0,Math.min(L.length-1,L.indexOf(r.stage||L[0])+ +dl));save(c,{...r,stage:L[i]});if(c==='members'&&+dl>0)save('growth',{member:id,date:today(),kind:'Milestone',text:'Moved to '+L[i]+' on the discipleship track.'})}return}
 if(d.memo){const [vid,mid]=d.memo.split(':');const v=st.weekly.find(x=>x.id===vid);if(v){const s=new Set(v.memorized||[]);s.has(mid)?s.delete(mid):s.add(mid);save('weekly',{...v,memorized:[...s]})}return}
 if('setverse' in d)return setVerse();
 if(d.pm){ui.pm=d.pm;return render()}
 if(d.win){ui.win=+d.win;return render()}
 if(d.dis){save('dismissed',{id:d.dis,date:today()});toast('Done');return}
 if(d.fu){const v=st.visitors.find(x=>x.id===d.fu);if(v){save('visitors',{...v,stage:v.stage==='First visit'?'Contacted':v.stage,followDate:addDays(today(),7)});toast('Next follow-up in a week')}return}
 if(d.snz){const v=st.visitors.find(x=>x.id===d.snz);if(v){save('visitors',{...v,followDate:addDays(today(),3)});toast('Snoozed 3 days')}return}
 if(d.ics)return icsOne(d.ics);
 if('allb' in d)return icsBdays();
 if('allr' in d)return icsAll();
 if(d.att){const [wid,mid]=d.att.split(':');const w=st.weekly.find(x=>x.id===wid);if(w){const s=new Set(w.present||[]);s.has(mid)?s.delete(mid):s.add(mid);save('weekly',{...w,present:[...s]})}return}
 if(d.gst){const [wid,dl]=d.gst.split(':');const w=st.weekly.find(x=>x.id===wid);if(w)save('weekly',{...w,present:w.present||[],guests:Math.max(0,(+w.guests||0)+ +dl)});return}
 if(d.allp){const w=st.weekly.find(x=>x.id===d.allp);if(w){save('weekly',{...w,present:st.members.filter(m=>m.status!=='Inactive').map(m=>m.id)});toast('Everyone marked present')}return}
 if(d.care){const m=mem(d.care);if(m){const l=st.members.find(x=>x.serves==='Care')||st.members.find(x=>x.role==='Leader/Overseer');openForm('tasks',null,{title:'Check in with '+m.name,cat:'Care',owner:l?.id||'',due:today()})}return}
 if(d.pick){ui.verse=d.pick;return render()}
 if(d.tf){ui.taskF=d.tf;return render()}
 if(d.pf){ui.prayF=d.pf;return render()}
 if(d.ans){const p=st.prayers.find(x=>x.id===d.ans);if(p)openForm('prayers',p);setTimeout(()=>{const s=$('#f_status');if(s)s.value='Answered';$('#f_answer')?.focus()},40);return}
 if(d.conv){const v=st.visitors.find(x=>x.id===d.conv);if(v){const id=uid();save('members',{id,name:v.name,phone:v.phone||'',email:v.email||'',role:'Disciple',serves:'—',mentor:'',status:'New',stage:'Connect',joined:today(),birthday:'',notes:v.notes||''});save('visitors',{...v,memberId:id});toast(v.name+' added to members')}return}
 if('clear' in d){if(!b.dataset.armed){b.dataset.armed=1;b.textContent='Tap again to clear';return}clearSample(b);return}
 if(b.classList.contains('w'))b.classList.toggle('on');
});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.classList?.contains('w')){e.preventDefault();e.target.classList.toggle('on')}});
document.addEventListener('input',e=>{if(e.target.id==='q'){ui.q=e.target.value;const t=$('#mrows');if(t)t.innerHTML=memberRows()}});
document.addEventListener('change',e=>{if(e.target.id==='gsel'){const v=e.target.value;if(!v){location.hash='overview'}else{setGroup(v);if(view==='overview')location.hash='home';else render()}}if(e.target.id==='rf'){ui.role=e.target.value;render()}if(e.target.id==='gm'){ui.gm=e.target.value;render()}if(e.target.id==='am'){ui.att=e.target.value;render()}if(e.target.id==='rk'){ui.kind=e.target.value;render()}});
document.addEventListener('submit',async e=>{
 const f=e.target;if(!['authf','invf','oinvf','linvf'].includes(f.id))return;e.preventDefault();
 const btn=f.querySelector('button.p');
 if(f.id==='authf')return authSubmit(f.dataset.kind,btn);
 btn.disabled=true;
 try{
  if(f.id==='invf'){if(await invite(cur,$('#ie').value,$('#ir').value,$('#im').value))f.reset()}
  if(f.id==='oinvf'){if(await invite($('#og').value,$('#oe').value,'overseer',''))f.reset()}
  if(f.id==='linvf'){const em=$('#le').value.trim().toLowerCase();if(!okEmail(em))toast('Enter a valid email address');else if(await put('linvites',null,em,{email:em,by:me.name||'',date:today()})){toast(`Invited ${em} to church leadership. Send them the link to the app.`,4500);f.reset()}}
 }finally{btn.disabled=false}
});

/* ---------- sample data ---------- */
async function commitAll(ops){const F=fb.fs;for(let i=0;i<ops.length;i+=400){const b=F.writeBatch(fb.db);for(const [kind,ref,data] of ops.slice(i,i+400))kind==='set'?b.set(ref,data):b.delete(ref);await b.commit()}}
async function loadSample(btn){
 if(mode!=='live')return;btn.disabled=true;btn.textContent='Adding sample groups…';const ops=[];
 for(const g of SAMPLE.groups)ops.push(['set',dref('groups',null,g.id),{...strip(g),sample:true}]);
 for(const k of DATA)for(const r of SAMPLE[k]||[]){const d={...strip(r),sample:true};
  if(k==='members'){const con={gid:r.gid,sample:true};for(const c of CONTACT){con[c]=d[c]??'';delete d[c]}ops.push(['set',dref('contacts',r.gid,r.id),con])}
  if(k==='prayers'&&!d.privacy)d.privacy='Whole group';
  ops.push(['set',dref(k,r.gid,r.id),d])}
 try{await commitAll(ops);toast('Sample groups added')}catch(e){btn.disabled=false;btn.textContent='Add two sample groups to try it out';toast(errMsg(e),5000)}
}
async function clearSample(btn){
 const sg=new Set(raw.groups.filter(g=>g.sample).map(g=>g.id)),hit=r=>r.sample||sg.has(r.gid);
 if(mode!=='live'){for(const k of [...DATA,'roles','invites'])raw[k]=raw[k].filter(r=>!hit(r));raw.groups=raw.groups.filter(g=>!sg.has(g.id));derive();render();return}
 btn.disabled=true;btn.textContent='Clearing…';const ops=[];let n=0;
 for(const k of [...DATA,'roles','invites'])for(const r of raw[k].filter(hit)){ops.push(['del',dref(k,r.gid,r.id)]);n++}
 for(const id of sg){ops.push(['del',dref('groups',null,id)]);n++}
 try{await commitAll(ops);toast(n+' sample records cleared')}catch(e){btn.disabled=false;toast(errMsg(e),5000)}
}

/* ---------- Firebase ---------- */
const FB='https://www.gstatic.com/firebasejs/10.14.1/';
const parts={},unsubs={},subscribed={},watched=new Set();let rq=0;
const later=()=>{if(rq)return;rq=requestAnimationFrame(()=>{rq=0;derive();render()})};
function rebuild(col){const m=new Map();for(const p of Object.values(parts))if(p.col===col)for(const d of p.docs)m.set((d.gid||'')+'/'+d.id,d);raw[col]=[...m.values()]}
function listen(key,col,q,gid,tries=0){if(unsubs[key])return;
 unsubs[key]=fb.fs.onSnapshot(q,s=>{parts[key]={col,docs:s.docs.map(d=>gid?{...d.data(),id:d.id,gid}:{...d.data(),id:d.id})};rebuild(col);later()},
  err=>{console.warn('Could not load',key,err.code);delete unsubs[key];delete parts[key];rebuild(col);later();
   if(err.code==='permission-denied'&&tries<3)setTimeout(()=>{if(!gid||(subscribed[gid]&&key.startsWith(subscribed[gid])))listen(key,col,q,gid,tries+1)},1500*(tries+1))})}
function drop(prefix){for(const k of Object.keys(unsubs))if(k.startsWith(prefix)){try{unsubs[k]()}catch(e){}delete unsubs[k];const c=parts[k]?.col;delete parts[k];if(c)rebuild(c)}}
function stopAll(){drop('');for(const k of Object.keys(subscribed))delete subscribed[k];watched.clear();myRoles={};for(const k of [...DATA,...OTHER])raw[k]=[];cur=null;me={id:null,name:'',email:'',lead:false,as:null}}
function subscribeGroup(gid){
 const real=me.lead?'leadership':myRoles[gid]?.role,mid=myRoles[gid]?.memberId||'',key=`g:${gid}:${real}:${mid}:`;
 if(subscribed[gid]===key)return;drop('g:'+gid+':');subscribed[gid]=key;if(!real)return;
 const F=fb.fs,c=n=>F.collection(fb.db,'groups',gid,n),L=(n,q,tag='')=>listen(key+n+tag,n,q||c(n),gid);
 if(['leadership','overseer','mentor'].includes(real)){for(const n of [...DATA,'roles','invites'])L(n);return}
 for(const n of ['members','weekly','library'])L(n);
 L('prayers',F.query(c('prayers'),F.where('privacy','==','Whole group')),':pub');
 L('prayers',F.query(c('prayers'),F.where('byUser','==',me.id)),':mine');
 if(mid)L('growth',F.query(c('growth'),F.where('member','==',mid)));
}
function watchRole(gid){
 const F=fb.fs;let first=true;
 unsubs['me:'+gid]=F.onSnapshot(F.doc(fb.db,'groups',gid,'roles',me.id),{includeMetadataChanges:true},async s=>{
  if(s.metadata.hasPendingWrites)return;
  if(s.exists()){const d=s.data();myRoles[gid]={role:d.role,memberId:d.memberId||''};subscribeGroup(gid);if(first&&(d.name!==me.name||d.email!==me.email))F.setDoc(s.ref,{name:me.name,email:me.email},{merge:true}).catch(()=>{})}
  else{delete myRoles[gid];drop('g:'+gid+':');delete subscribed[gid];if(first)await acceptInvite(gid)}
  first=false;later()},err=>console.warn('role',gid,err.code));
}
async function acceptInvite(gid){
 const F=fb.fs;try{const inv=await F.getDoc(F.doc(fb.db,'groups',gid,'invites',me.email));if(!inv.exists())return false;const d=inv.data();
  await F.setDoc(F.doc(fb.db,'groups',gid,'roles',me.id),{role:d.role,memberId:d.memberId||'',email:me.email,name:me.name,joined:today()});
  await F.deleteDoc(inv.ref).catch(()=>{});toast(`You've joined ${raw.groups.find(g=>g.id===gid)?.name||'your group'}`,4000);return true}catch(e){console.warn('invite',gid,e.code);return false}
}
async function recheck(btn){btn.disabled=true;btn.textContent='Checking…';let n=0;for(const g of raw.groups)if(!myRoles[g.id]&&await acceptInvite(g.id))n++;btn.disabled=false;btn.textContent='Check again';if(!n)toast('No invite for '+me.email+' yet',4000)}
function onGroups(){
 const ids=new Set(raw.groups.map(g=>g.id));
 for(const gid of [...watched])if(!ids.has(gid)){watched.delete(gid);drop('g:'+gid+':');drop('me:'+gid);delete subscribed[gid];delete myRoles[gid]}
 for(const g of raw.groups){if(watched.has(g.id))continue;watched.add(g.id);if(me.lead)subscribeGroup(g.id);else watchRole(g.id)}
}
async function startSession(u){
 const F=fb.fs;me={id:u.uid,name:u.displayName||(u.email||'').split('@')[0],email:(u.email||'').toLowerCase(),lead:false,as:null};
 const aref=F.doc(fb.db,'admins',me.id);
 try{const a=await F.getDoc(aref);if(a.exists())me.lead=true;
  else if(u.emailVerified){try{await F.setDoc(aref,{email:me.email,name:me.name,since:today()});me.lead=true;F.deleteDoc(F.doc(fb.db,'leadershipInvites',me.email)).catch(()=>{})}catch(e){}}}
 catch(e){mode='error';ui.aerr=e?.code==='unavailable'?'Check your internet connection.':'The database refused to open ('+(e?.code||e?.message)+'). Make sure Firestore is created and the security rules are published.';render();return}
 mode='live';
 if(me.lead){listen('x:admins','admins',F.collection(fb.db,'admins'));listen('x:linvites','linvites',F.collection(fb.db,'leadershipInvites'))}
 unsubs['x:groups']=F.onSnapshot(F.collection(fb.db,'groups'),s=>{raw.groups=s.docs.map(d=>({...d.data(),id:d.id}));onGroups();later()},err=>toast('Could not load groups: '+err.code,5000));
 route();
}
const AERR={'auth/invalid-credential':"That email and password don't match. Try again or reset your password.",'auth/wrong-password':"That email and password don't match. Try again or reset your password.",'auth/user-not-found':"There's no account with that email yet. Create one instead.",'auth/invalid-email':"That email address doesn't look right.",'auth/email-already-in-use':"There's already an account with this email. Sign in instead.",'auth/weak-password':'Choose a password with at least 6 characters.','auth/too-many-requests':'Too many tries. Wait a few minutes and try again.','auth/network-request-failed':'No connection. Check your internet and try again.','auth/unauthorized-domain':"This website isn't allowed to sign in yet. In Firebase, add it under Authentication → Settings → Authorized domains.",'auth/operation-not-allowed':'This sign-in method is turned off. Turn it on in Firebase under Authentication → Sign-in method.','auth/popup-blocked':'Your browser blocked the sign-in window. Allow pop-ups for this site and try again.'};
function authErr(e){if(['auth/popup-closed-by-user','auth/cancelled-popup-request'].includes(e?.code))return;ui.aerr=AERR[e?.code]||e?.message||String(e);const el=$('#aerr');if(el)el.textContent=ui.aerr;else render()}
async function authSubmit(kind,btn){
 const A=fb.A,au=fb.auth,email=$('#au_email').value.trim(),pw=$('#au_pw')?.value;btn.disabled=true;ui.aerr='';const el=$('#aerr');if(el)el.textContent='';
 try{
  if(kind==='in')await A.signInWithEmailAndPassword(au,email,pw);
  if(kind==='up'){const name=$('#au_name').value.trim();const c=await A.createUserWithEmailAndPassword(au,email,pw);await A.updateProfile(c.user,{displayName:name});await A.sendEmailVerification(c.user);render()}
  if(kind==='reset'){await A.sendPasswordResetEmail(au,email);ui.auth='in';render();toast('Check your email for a link to reset your password',5000)}
 }catch(e){authErr(e)}finally{btn.disabled=false}
}
async function googleIn(btn){btn.disabled=true;try{await fb.A.signInWithPopup(fb.auth,new fb.A.GoogleAuthProvider())}catch(e){authErr(e)}finally{btn.disabled=false}}
async function checkVerified(btn){btn.disabled=true;const u=fb.auth.currentUser;try{await u.reload();if(u.emailVerified){await u.getIdToken(true);onUser(u)}else authErr({message:"It isn't confirmed yet. Open the link in the email we sent, then try again."})}catch(e){authErr(e)}finally{btn.disabled=false}}
async function resend(btn){btn.disabled=true;try{await fb.A.sendEmailVerification(fb.auth.currentUser);toast('Sent. Check your inbox.')}catch(e){authErr(e)}finally{btn.disabled=false}}
let session=0;
async function onUser(u){
 const n=++session;stopAll();ui.aerr='';
 if(!u){mode='auth';render();return}
 if(!u.emailVerified&&u.providerData.some(p=>p.providerId==='password')){mode='verify';render();return}
 mode='loading';render();await startSession(u);if(n!==session)return;
}

function route(){const h=location.hash.slice(1);view=(R[h]&&(h!=='overview'||isLead()))?h:'home';render();window.scrollTo(0,0);$('#nav [aria-current]')?.scrollIntoView({block:'nearest',inline:'center'})}
addEventListener('hashchange',route);
function demo(){mode='preview';me={id:'demo',name:'',email:'',lead:true,as:null};for(const k of [...DATA,...OTHER])raw[k]=(SAMPLE[k]||[]).map(x=>({...x}));derive();route()}
(async()=>{
 if(!firebaseConfig){demo();return}
 try{
  const [app,A,F]=await Promise.all([import(FB+'firebase-app.js'),import(FB+'firebase-auth.js'),import(FB+'firebase-firestore.js')]);
  const a=app.initializeApp(firebaseConfig),db=F.getFirestore(a),auth=A.getAuth(a);
  if(new URLSearchParams(location.search).has('emulator')){A.connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true});F.connectFirestoreEmulator(db,'127.0.0.1',8080)}
  fb={app:a,db,auth,A,fs:F};
  A.onAuthStateChanged(auth,onUser);
 }catch(e){mode='error';ui.aerr="Couldn't load Firebase. Check your internet connection and the settings in firebase-config.js.";render();console.error(e)}
})();
