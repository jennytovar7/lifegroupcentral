// Life Groups Central: church life group hub. Firebase Auth + Firestore, hosted as a static site.
import { firebaseConfig } from './firebase-config.js?v=20261217d';
import { SAMPLE } from './sample-data.js?v=20261217d';
import { MEMORY_VERSES } from './memory-verses.js?v=20261217d';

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
 verses:{one:'memory verse',f:[['week','Week of','date',1],['verse','Verse reference (for example John 3:16)','text',1],['verseText','Verse text','area']]},
 weekly:{one:'meeting',f:[['date','Meeting date','date',1],['lesson','Lesson or passage','text'],['host','Host','mem'],['notes','Notes','area']]},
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

const VIEWS=[['home','Home'],['reminders','Reminders'],['members','Members'],['tasks','Other to-dos'],['weekly','Weekly plan'],['attendance','Attendance'],['assign','Assignments'],['food','Food'],['growth','Discipleship'],['scripture','Scripture'],['library','Study library'],['prayer','Prayer log'],['visitors','Visitors']];
const DATA=['members','contacts','tasks','weekly','growth','library','prayers','visitors','dismissed','praydays','verses','plan','memo'];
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
const LIMITED={disciple:['home','weekly','assign','food','scripture','library','prayer','mygrowth'],visitor:['home','weekly','assign','food','scripture','prayer']};
const allowed=()=>{const r=myRole();return LIMITED[r]||[...VIEWS.map(v=>v[0]),...(manager()?['people']:[])]};
const canEditRec=(col,r)=>full()||((col==='prayers'||col==='growth')&&r.byUser&&r.byUser===me.id);
const canAdd=col=>full()||col==='prayers'||(col==='growth'&&myRole()==='disciple'&&!!myMember());
const addBtn=(col,label)=>canAdd(col)?`<button class="btn p" data-add="${col}">${label}</button>`:'';
const seeP=p=>full()||p.privacy!=='Leaders and mentors only'||p.byUser===me.id;
function mergeC(){const c=new Map(st.contacts.map(x=>[x.id,x]));st.members=st.members.map(m=>{const x=c.get(m.id);if(!x)return m;const o={...m};for(const k of CONTACT)o[k]=x[k]??'';return o})}
function pick(gid){for(const k of DATA)st[k]=raw[k].filter(x=>x.gid===gid);mergeC()}
function derive(){const mg=myGroups();if(!mg.some(g=>g.id===cur))cur=(mg.find(g=>g.id===lsCur)||mg[0])?.id||null;pick(cur);for(const k of OTHER)st[k]=raw[k]}
function setGroup(id){cur=id;lsCur=id;try{localStorage.setItem('lgc-group',id)}catch(e){}ui.att='';ui.verse='';ui.gm='';ui.pwk=null;derive()}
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
// Group directory: memberships/{email}/groups/{gid} points people to the groups they belong to or are invited to,
// so nobody needs to list every group (only church leadership can).
const dirRef=(email,gid)=>fb.fs.doc(fb.db,'memberships',String(email).toLowerCase(),'groups',gid);
async function dirAdd(email,gid){if(mode!=='live'||!email||!gid)return true;try{await fb.fs.setDoc(dirRef(email,gid),{gid,at:new Date().toISOString()});return true}catch(e){console.warn('dir',e.code);return false}}
function dirDel(email,gid){if(mode!=='live'||!email||!gid)return;fb.fs.deleteDoc(dirRef(email,gid)).catch(()=>{})}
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
const mon=d=>{const x=pd(d||today());x.setDate(x.getDate()-(x.getDay()+6)%7);return ymd(x)};
// Weekly memory verses live in their own collection, one per week (id = that week's Monday).
// Older verses saved on meetings still show, filed under the week of that meeting.
const vWeeks=()=>{const out=st.verses.filter(v=>v.verse).map(v=>({...v,date:v.week||v.id,_c:'verses'}));const have=new Set(out.map(v=>v.date));
 for(const w of st.weekly)if(w.verse){const wk=mon(w.date);if(!have.has(wk)){have.add(wk);out.push({...w,date:wk,_c:'weekly'})}}
 return out.sort((a,b)=>String(b.date).localeCompare(String(a.date)))};
const curVerse=()=>{const vs=vWeeks();return vs.find(v=>v.date<=today())||vs[vs.length-1]};
// Suggested verses for a week: a different set each week, skipping ones the group has already had.
const normRef=r=>String(r||'').toLowerCase().replace(/\s+/g,'');
function vIdeas(week,n){const used=new Set(vWeeks().map(v=>normRef(v.verse)));let pool=MEMORY_VERSES.filter(v=>!used.has(normRef(v[0])));if(!pool.length)pool=MEMORY_VERSES;
 const xmas=pool.find(v=>v[1]==='Christmas');if(xmas)pool=pool.filter(v=>v!==xmas);
 const wk=Math.floor(pd(week).getTime()/6048e5),start=((wk*7+(ui.vOff||0)*n)%pool.length+pool.length)%pool.length,out=[];
 for(let i=0;i<Math.min(n,pool.length);i++)out.push(pool[(start+i)%pool.length]);
 if(xmas&&week.slice(5,7)==='12'&&!ui.vOff){out.unshift(xmas);out.length=Math.min(out.length,n)}return out}
const ideaBtns=(week,n,attr)=>vIdeas(week,n).map(([r,th])=>`<button type="button" class="videa" ${attr}="${esc(r)}"><b>${esc(r)}</b><small>${esc(th)}</small></button>`).join('');
function pickVerse(ref){const v=MEMORY_VERSES.find(x=>x[0]===ref);if(!v)return;const wk=mon(today()),ex=st.verses.find(x=>x.id===wk);
 save('verses',{...(ex||{}),id:wk,week:wk,verse:v[0],verseText:v[2],memorized:[]});ui.vOff=0;toast(`${v[0]} is this week's verse`)}
function fillIdeas(){const el=$('#videas');if(!el)return;const w=$('#f_week');if(w&&!w.dataset.ideas){w.dataset.ideas=1;w.addEventListener('change',fillIdeas)}const wk=mon(w?.value||today());
 el.innerHTML=`<p class="sub" style="margin:0 0 6px">Suggestions for this week. Tap one, or type your own below.</p><div class="vpick">${ideaBtns(wk,6,'data-vfill')}</div><button type="button" class="lnk vmore" data-vmoref>Show other options</button>`}
const thisWeekVerse=()=>vWeeks().find(v=>v.date===mon(today()));
// Who memorized each week's verse: memo/{memberId}.weeks lists the weeks (Mondays) that person memorized.
// Only church leadership and the group's Leader/Overseer can read everyone's; others see only their own.
const vKey=v=>v._c==='weekly'?mon(v.date):(v.week||v.id||v.date);
const memoOf=v=>{if(!v)return[];const k=vKey(v),out=new Set((v.memorized||[]));for(const m of st.memo)if((m.weeks||[]).includes(k))out.add(m.id);return[...out]};
function legacyToMemo(r){const by={};for(const c of ['verses','weekly'])for(const v of r[c]||[]){const k=c==='weekly'?mon(v.date):(v.week||v.id);for(const mid of v.memorized||[]){const key=v.gid+'|'+mid;(by[key]=by[key]||{id:mid,gid:v.gid,memberId:mid,weeks:[]}).weeks.push(k)}v.memorized=[]}
 r.memo=[...(r.memo||[]),...Object.values(by)]}
async function toggleMemo(vid,mid,c){const v=vWeeks().find(x=>x._c===c&&x.id===vid),raw0=st[c]?.find(x=>x.id===vid);if(!v||!raw0||!mid)return;const k=vKey(v),ex=st.memo.find(m=>m.id===mid),w=new Set(ex?.weeks||[]),on=!memoOf(v).includes(mid);
 on?w.add(k):w.delete(k);await put('memo',cur,mid,{memberId:mid,weeks:[...w].sort().slice(-600),updated:Date.now()});
 if(!on&&(raw0.memorized||[]).includes(mid)&&manager())save(c,{...raw0,memorized:(raw0.memorized||[]).filter(x=>x!==mid)});
 if(on&&!manager())toast('Well done!')}
// One-time per session: move old "memorized" lists off the verse (which everyone can read) into private memo records.
const memoMig=new Set();
async function memoMigrate(gid){if(memoMig.has(gid)||mode!=='live')return;memoMig.add(gid);const F=fb.fs;
 try{const [vs,ws]=await Promise.all(['verses','weekly'].map(n=>F.getDocs(F.collection(fb.db,'groups',gid,n))));const b=F.writeBatch(fb.db);let n=0;
  for(const [c,snap] of [['verses',vs],['weekly',ws]])for(const d of snap.docs){const v=d.data(),ms=v.memorized||[];if(!ms.length)continue;const k=c==='weekly'?mon(v.date):(v.week||d.id);
   for(const mid of ms){b.set(F.doc(fb.db,'groups',gid,'memo',mid),{memberId:mid,weeks:F.arrayUnion(k)},{merge:true});n++}b.update(d.ref,{memorized:[]});n++}
  if(n)await b.commit()}catch(e){memoMig.delete(gid);console.warn('memo move',e.code)}}
const activeN=()=>st.members.filter(m=>m.status!=='Inactive').length;
const vWhen=v=>(v.date===mon(today())?'This week · ':v.date>today()?'Coming up · ':'')+'Week of '+fd(v.date,{month:'short',day:'numeric'});
function setVerse(next){const wk=next?addDays(mon(today()),7):mon(today()),ex=st.verses.find(v=>v.id===wk);openForm('verses',ex||null,{week:wk});setTimeout(()=>$('#f_verse')?.focus(),60)}
const vEdit=v=>v._c==='verses'?editBtn('verses',v,v.verse):`<span class="ro">${esc(v.verse)}</span>`;
/* ---------- assignments and food, planned by week or for the whole month ---------- */
const PLAN={assign:{t:'Assignments',one:'assignment',roles:[['host','Host'],['welcome','Welcome prayer'],['ice','Ice breaker'],['worship','Worship'],['study','Bible study'],['prayreq','Prayer requests'],['offering','Offering']]},
 food:{t:'Food',one:'food',roles:[['dish1','Dish 1'],['dish2','Dish 2'],['snacks','Snacks'],['paper','Paper goods'],['drinks','Drinks'],['dessert','Dessert']]}};
const LEGACY={host:'host',worship:'worship',study:'lead',prayreq:'prayer',snacks:'snacks'};
const ym=d=>String(d).slice(0,7);
const DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
function meetDates(month){const g=group(),wd=DAYS.indexOf(g.day),out=new Set(st.weekly.filter(w=>ym(w.date)===month).map(w=>w.date));
 const d=pd(month+'-01');while(ym(ymd(d))===month){if(wd<0?d.getDay()===1:d.getDay()===wd)out.add(ymd(d));d.setDate(d.getDate()+1)}return [...out].sort()}
const planDoc=(kind,month)=>st.plan.find(p=>p.id===kind+'-'+month);
function who4(kind,date,role){const p=planDoc(kind,ym(date)),w=p?.weeks?.[date]?.[role];if(w)return{m:w,src:'week'};if(p?.all?.[role])return{m:p.all[role],src:'month'};
 if(kind==='assign'||role==='snacks'){const mt=st.weekly.find(x=>x.date===date),k=LEGACY[role];if(mt&&k&&mt[k])return{m:mt[k],src:'meet'}}return null}
function setPlan(kind,month,date,role,val){const p=planDoc(kind,month)||{id:kind+'-'+month,kind,month,all:{},weeks:{}};const r={...p,all:{...(p.all||{})},weeks:JSON.parse(JSON.stringify(p.weeks||{}))};
 if(date==='all'){if(val)r.all[role]=val;else delete r.all[role]}else{r.weeks[date]={...(r.weeks[date]||{})};if(val)r.weeks[date][role]=val;else delete r.weeks[date][role];if(!Object.keys(r.weeks[date]).length)delete r.weeks[date]}
 save('plan',r);if(role==='host'&&date!=='all'){const mt=st.weekly.find(x=>x.date===date);if(mt&&mt.host!==val)save('weekly',{...mt,host:val||''})}}
const pOpts=(v,ph)=>`<option value="">${esc(ph||'—')}</option>${byName().filter(m=>m.status!=='Inactive'||m.id===v).map(m=>`<option value="${esc(m.id)}" ${m.id===v?'selected':''}>${esc(m.name)}</option>`).join('')}`;
function planView(kind){const P=PLAN[kind],mode=ui.pmode||'week',base=new Date();base.setDate(1);base.setMonth(base.getMonth()+(ui.pmon||0));const month=ymd(base).slice(0,7),ds=meetDates(month),mm=myMember();
 const seg=[['week','Week'],['month','Month']].map(([k,l])=>`<button data-pmode="${k}" aria-pressed="${mode===k}">${l}</button>`).join('');
 const nav=`<div class="pnav"><button class="btn s" data-pmon="-1" aria-label="Previous month">‹</button><b>${esc(base.toLocaleDateString(undefined,{month:'long',year:'numeric'}))}</b><button class="btn s" data-pmon="1" aria-label="Next month">›</button></div>`;
 const nameOf=(x)=>x?`<span class="${x.m===mm?'me':''}">${esc(x.m===mm?'You':mn(x.m)||'—')}</span>`:'<span class="open">Open</span>';
 const cell=(date,role,ph)=>{const x=date==='all'?(planDoc(kind,month)?.all?.[role]?{m:planDoc(kind,month).all[role]}:null):who4(kind,date,role);
  if(!full())return nameOf(x);const own=date==='all'?x?.m:(x&&x.src!=='month'?x.m:'');
  return `<select data-plan="${kind}|${month}|${date}|${role}" aria-label="${esc(P.roles.find(r=>r[0]===role)[1])}${date==='all'?', whole month':', '+fd(date)}">${pOpts(own,ph)}</select>`};
 const head=`<div class="bar"><h2>${P.t}</h2><div class="seg">${seg}</div></div><div class="bar" style="margin-top:-6px">${nav}<span class="sub">${full()?'Set someone for the whole month, or change one week.':''}</span></div>`;
 if(!ds.length)return head+'<p class="empty">No meeting days this month. Set the group\'s meeting day in Group settings or plan a meeting.</p>';
 if(mode==='month'){
  return head+`<section class="panel" style="overflow-x:auto"><table class="ptab stack"><thead><tr><th>${P.t}</th>${full()?'<th>Whole month</th>':''}${ds.map(d=>`<th>${esc(fd(d,{weekday:'short',month:'short',day:'numeric'}))}</th>`).join('')}</tr></thead><tbody>
  ${P.roles.map(([k,l])=>{const all=planDoc(kind,month)?.all?.[k];return `<tr><th scope="row">${l}</th>${full()?`<td data-l="Whole month">${cell('all',k,'—')}</td>`:''}${ds.map(d=>`<td data-l="${esc(fd(d,{weekday:'short',month:'short',day:'numeric'}))}">${cell(d,k,all?'Month: '+(mn(all)||'—').split(' ')[0]:'—')}</td>`).join('')}</tr>`}).join('')}</tbody></table></section>`}
 const idx=Math.max(0,Math.min(ds.length-1,ui.pwk!=null?ui.pwk:(()=>{const i=ds.findIndex(d=>d>=today());return i<0?ds.length-1:i})())),d=ds[idx];
 const all=planDoc(kind,month)?.all||{};
 return head+`<section class="panel pweek"><div class="pnav" style="margin-bottom:10px"><button class="btn s" data-pwk="${idx-1}" ${idx?'':'disabled'} aria-label="Previous week">‹</button><h3 style="margin:0">${esc(fd(d,{weekday:'long',month:'long',day:'numeric'}))}</h3><button class="btn s" data-pwk="${idx+1}" ${idx<ds.length-1?'':'disabled'} aria-label="Next week">›</button></div>
 <ul class="l">${P.roles.map(([k,l])=>{const x=who4(kind,d,k);return `<li><span class="grow"><b>${l}</b>${x?.src==='month'?'<div class="sub">Whole month</div>':''}</span>${cell(d,k,all[k]?'Month: '+(mn(all[k])||'—').split(' ')[0]:'—')}</li>`}).join('')}</ul></section>
 ${kind==='assign'&&full()?`<p class="sub" style="margin-top:18px"><a href="#tasks" style="color:var(--gt);font-weight:600">Other to-dos (${st.tasks.filter(t=>!t.done).length} open)</a></p>`:''}`}
const assign=()=>planView('assign'),food=()=>planView('food');
const dutyRows=w=>[['Host','host'],['Discussion lead','lead'],['Worship','worship'],['Prayer time','prayer'],['Snacks','snacks'],['Kids corner','kids']].map(([l,k])=>`<div><span>${l}</span>${esc(mn(w[k])||'Open')}</div>`).join('');
const dueTxt=t=>{if(!t.due)return'';const late=!t.done&&t.due<today();return `<span class="nw ${late?'late':'sub'}">${late?'Overdue · ':'Due '}${esc(fd(t.due))}</span>`};
const editBtn=(col,r,label)=>canEditRec(col,r)?`<button class="lnk" data-edit="${col}:${esc(r.id)}">${esc(label)}</button>`:`<span class="ro">${esc(label)}</span>`;

const ICON={chart:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',home:'<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',cal:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',users:'<circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-6 7-6s7 2 7 6M16 4a4 4 0 0 1 0 8M22 21c0-3-2-5-5-6"/>',sprout:'<path d="M12 21v-9M12 12C12 7 8 4 3 4c0 5 4 8 9 8zM12 14c0-4 3-7 8-7 0 4-3 7-8 7z"/>',heart:'<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',bell:'<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/>',book:'<path d="M12 6C10 4.5 6 4 3 5v14c3-1 7-.5 9 1 2-1.5 6-2 9-1V5c-3-1-7-.5-9 1zM12 6v14"/>',grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>'};
const svg=(k,s=22)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;
const SECT=[['home','Home','Home','home',['home']],['meet','Gatherings','Meet','cal',['weekly','attendance','assign','food','tasks']],['people','People','People','users',['members','visitors','people']],['grow','Grow','Grow','sprout',['mygrowth','growth','scripture','library']],['prayer','Prayer','Prayer','heart',['prayer']]];
const VLABEL={...Object.fromEntries(VIEWS),mygrowth:'My growth',people:'Group access',overview:'All groups'};
const greet=()=>{const h=new Date().getHours(),f=(me.name||'').split(/\s+/)[0];return (h<12?'Good morning':h<18?'Good afternoon':'Good evening')+(f?', '+f:'')};
function duties(w){const m=myMember(),fst=n=>String(mn(n)||'').split(' ')[0];
 const xs=[...PLAN.assign.roles.map(r=>['assign',...r]),...PLAN.food.roles.map(r=>['food',...r])].map(([kd,k,l])=>[l,who4(kd,w.date,k)?.m]).filter(x=>x[1]&&mem(x[1]));if(!xs.length)return '';
 const mine=xs.filter(x=>x[1]===m),rest=xs.filter(x=>x[1]!==m&&!PLAN.food.roles.some(r=>r[1]===x[0]));
 return `<ul class="duties">${mine.map(([l])=>`<li class="me">You: ${esc(l)}</li>`).join('')}${rest.map(([l,id])=>`<li><b>${esc(fst(id))}</b> ${esc(l.toLowerCase())}</li>`).join('')}</ul>`}
function homeHero(){const [ref,txt]=vodFor(new Date());return `<section class="hero home-hero"><div><div class="lbl">Verse of the day</div><blockquote>${esc(txt)}</blockquote><cite>${esc(ref)}</cite></div>${book}</section>`}
function gatherCard(nm){const g=group();
 return `<article class="hc"><p class="hh">${svg('cal',20)}Next gathering</p>${nm?`<div class="when"><div class="dbox"><small>${esc(fd(nm.date,{weekday:'short'}).toUpperCase())}</small><b>${esc(pd(nm.date).getDate())}</b></div><div><p class="big">${esc(nm.lesson||'Lesson to be chosen')}</p><p class="sub">${esc([fd(nm.date,{month:'long',day:'numeric'}),g.time].filter(Boolean).join(' · '))}</p></div></div>${duties(nm)}`:`<p class="empty" style="padding:0">No gathering planned yet.</p>${full()?'<button class="btn" data-add="weekly">Plan a gathering</button>':''}`}<a class="more" href="#weekly">See the plan</a></article>`}
function verseCard(v){const n=activeN(),k=memoOf(v).length,mm=myMember(),mine=v&&memoOf(v).includes(mm),isThis=v&&v.date===mon(today());
 return `<article class="hc vcard"><p class="hh">${svg('book',20)}Memory verse of the week</p>${v?`<p class="sub" style="margin:0">${esc(vWhen(v))}</p><p class="vref">${esc(v.verse)}</p>${v.verseText?`<p class="vfull">${esc(v.verseText)}</p>`:''}
 ${manager()?`<div class="prog" role="img" aria-label="${k} of ${n} memorized"><i style="width:${n?Math.round(k/n*100):0}%"></i></div><p class="sub" style="margin:0">${k} of ${n} memorized</p>`:''}
 ${full()&&!isThis?`<p class="vnote">This week's verse isn't chosen yet. Pick one:</p><div class="vpick">${ideaBtns(mon(today()),3,'data-vpick')}</div><p class="sub" style="margin:6px 0 0"><button class="lnk vmore" data-vmore>More options</button> · <button class="lnk vmore" data-setverse>Write your own</button></p>`:''}
 <div class="vacts"><a class="btn hbtn" href="#scripture">Practise</a>${!manager()&&mm?`<button class="btn ${mine?'':'p'}" data-memo="${v._c}:${esc(v.id)}:${esc(mm)}" aria-pressed="${!!mine}">${mine?'✓ I know it':'I know this verse'}</button>`:''}</div>`
 :`<p class="empty" style="padding:0">${full()?'Pick a verse for the group to learn this week:':'Your leader hasn\'t chosen this week\'s verse yet.'}</p>${full()?`<div class="vpick">${ideaBtns(mon(today()),3,'data-vpick')}</div><p class="sub" style="margin:6px 0 0"><button class="lnk vmore" data-vmore>More options</button> · <button class="lnk vmore" data-setverse>Write your own</button></p>`:''}`}</article>`}
function needsCard(){const all=remList(7),rs=all.slice(0,4),late=all.filter(r=>r.n<0).length;
 const what=r=>r.kind==='pray'?`Ask how it's going: ${r.title.replace(/^Ask how this is going: /,'')}`:r.title;
 return `<article class="hc"><p class="hh">${svg('bell',20)}Needs you this week${late?`<span class="lpill">${late} overdue</span>`:''}</p><ul class="l needs">${rs.map(r=>`<li><span class="av k-${r.kind}">${esc(r.kind==='verse'?'MV':ini(r.who))}</span><span class="grow"><span class="clamp">${esc(what(r))}</span>${r.kind==='pray'&&r.who?`<span class="sub">For ${esc(r.who)}</span>`:''}</span><span class="sub nw ${r.n<0?'late':''}">${esc(r.n<0?fd(r.date,{month:'short',day:'numeric'}):r.n===0?'Today':r.n===1?'Tomorrow':fd(r.date,{weekday:'short'}))}</span></li>`).join('')||'<li class="empty">You\'re all caught up.</li>'}</ul><a class="more" href="#reminders">All reminders${all.length>4?` (${all.length})`:''}</a></article>`}
function prayCard(){const ps=st.prayers.filter(p=>p.status!=='Answered'&&seeP(p)).sort((a,b)=>String(b.date).localeCompare(String(a.date)));
 return `<article class="hc"><p class="hh">${svg('heart',20)}Praying for</p><ul class="l">${ps.slice(0,3).map(p=>`<li><span class="grow">${esc(p.request)}</span><span class="sub nw">${esc(p.who||'')}</span></li>`).join('')||'<li class="empty">No open requests.</li>'}</ul>${full()?'':'<button class="btn" data-add="prayers">Share a prayer request</button>'}<a class="more" href="#prayer">Prayer log${ps.length>3?` (${ps.length})`:''}</a></article>`}
/* ---------- daily prayer check-in ---------- */
const myPD=()=>st.praydays.find(p=>p.id===me.id);
const prayedOn=(p,d)=>(p?.days||[]).includes(d);
function streak(p){const s=new Set(p?.days||[]);let d=today(),n=0;if(!s.has(d))d=addDays(d,-1);while(s.has(d)){n++;d=addDays(d,-1)}return n}
const pdName=p=>p.id===me.id?'You':(mn(p.memberId)||p.name||'Someone');
const last7=()=>[...Array(7)].map((_,i)=>addDays(today(),i-6));
function weekDots(p,lbl){return `<div class="wdots" role="img" aria-label="${esc(lbl)}: prayed ${last7().filter(d=>prayedOn(p,d)).length} of the last 7 days">${last7().map(d=>`<span class="${prayedOn(p,d)?'on':''} ${d===today()?'td':''}"><i></i>${lbl===null?'':esc(fd(d,{weekday:'narrow'}))}</span>`).join('')}</div>`}
function pdCard(){const p=myPD(),t=today(),done=prayedOn(p,t),n=streak(p);
 const who=manager()?st.praydays.filter(x=>x.id!==me.id&&prayedOn(x,t)).map(pdName):[];
 const others=who.length?(who.length<=2?who.join(' and '):`${who.slice(0,2).join(', ')} and ${who.length-2} other${who.length-2===1?'':'s'}`)+` prayed today`:manager()?'No one else has checked in today yet':'Only you and your leaders can see your check-ins';
 return `<article class="hc pday"><p class="hh">${svg('heart',20)}Daily prayer</p>
 <button class="pbtn" data-pday aria-pressed="${done}">${done?'<span class="tick" aria-hidden="true">✓</span>You prayed today':'I prayed today'}</button>
 ${weekDots(p,'Your week')}
 <p class="sub" style="margin:0">${n>=2?`<b class="strk">${n} days in a row</b> · `:''}${esc(others)}</p></article>`}
async function togglePray(){if(!cur)return;const p=myPD(),t=today(),days=new Set(p?.days||[]),on=!days.has(t);if(on)days.add(t);else days.delete(t);
 const ok=await put('praydays',cur,me.id,{days:[...days].sort().slice(-400),name:me.name||'',memberId:myMember()||'',updated:Date.now()});
 if(ok&&on){const n=streak({days:[...days]});toast(n>=2?`Amen! ${n} days in a row.`:'Amen! Marked for today.')}}
function pdTeam(){const t=today(),rows=[...st.praydays].sort((a,b)=>pdName(a).localeCompare(pdName(b)));
 const n=rows.filter(p=>prayedOn(p,t)).length;
 return `<section class="panel"><div class="bar" style="margin-bottom:6px"><h3 style="margin-right:auto">Who's praying this week</h3><span class="sub">${n} prayed today</span></div>
 <ul class="l">${rows.map(p=>`<li><span class="av">${esc(ini(pdName(p)))}</span><span class="grow"><b>${esc(pdName(p))}</b>${streak(p)>=2?`<div class="sub">${streak(p)} days in a row</div>`:''}</span>${weekDots(p,pdName(p))}</li>`).join('')||'<li class="empty">No one has checked in yet. Everyone can mark their daily prayer on Home. Only church leadership and this group\'s Leader/Overseer see this list.</li>'}</ul></section>`}
function home(){const nm=nextMeeting(),v=curVerse();
 return `${homeHero()}<div class="hgrid">${verseCard(v)}${pdCard()}${gatherCard(nm)}${full()?needsCard():''}${prayCard()}</div>`}
function openMe(){armed=false;editing={custom:()=>{}};const r=myRole();
 $('#frm').innerHTML=`<h3>${esc(me.name||'You')}</h3>${me.email?`<p class="sub" style="margin:0">${esc(me.email)}</p>`:''}${cur?`<p style="margin:0">${esc(group().name||'')}${r?` · ${esc(RLABEL[r])}`:''}</p>`:''}
 <div class="acts">${cur&&manager()?'<button type="button" class="btn" data-settings>Group settings</button>':''}${mode==='live'?'<button type="button" class="btn" data-signout>Sign out</button>':''}<button type="button" class="btn p" id="fcancel" style="margin-left:auto">Close</button></div>`;
 $('#dlg').showModal()}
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
  <p class="sub" style="margin-bottom:0"><b>The app doesn't email them.</b> After inviting, press <b>Email invite</b> next to their name, or send them the link yourself: <button class="lnk" data-copy style="color:var(--gt)">${esc(appLink())}</button>. They create an account with that email and join this group as soon as they confirm it.</p>
 </section>
 <section class="panel" style="margin-top:20px"><h3>People with access</h3><ul class="l">
  ${rs.map(r=>`<li><div class="av">${esc(ini(who(r)))}</div><div class="grow"><b>${esc(who(r))}</b>${r.id===me.id?' <span class="sub">(you)</span>':''}<div class="sub"><span class="tag ${r.role==='overseer'?'a':''}">${esc(RLABEL[r.role]||r.role)}</span> ${esc(r.email||'')}${r.memberId&&mn(r.memberId)?' · Profile: '+esc(mn(r.memberId)):' · Not linked to a member profile'}</div></div>${canChange(r)?`<button class="btn s" data-role="${esc(r.id)}">Change</button>`:''}</li>`).join('')||'<li class="empty">No one has joined yet.</li>'}
 </ul>
 ${inv.length?`<h3 style="margin-top:18px">Invited, not joined yet</h3><ul class="l">${inv.map(x=>`<li><div class="av">${esc(ini(x.id))}</div><div class="grow"><b>${esc(x.id)}</b><div class="sub"><span class="tag">${esc(RLABEL[x.role]||x.role)}</span>${x.memberId&&mn(x.memberId)?' · Profile: '+esc(mn(x.memberId)):''}${x.date?' · invited '+esc(fd(x.date)):''}</div></div><div class="row">${mailInv(x.id,roleWhat(x.role,x.gid||cur))}${isLead()||x.role!=='overseer'?`<button class="btn s" data-uninv="${esc(x.id)}">Cancel</button>`:''}</div></li>`).join('')}</ul>`:''}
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
 $('#rdel').addEventListener('click',async e=>{if(!armed){armed=true;e.target.textContent='Tap again to remove';return}$('#dlg').close();if(await remove('roles',cur,id)){dirDel(r.email,cur);toast('Removed from the group')}});
}
const okEmail=v=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
async function invite(gid,email,role,memberId){
 email=String(email||'').trim().toLowerCase();if(!okEmail(email)){toast('Enter a valid email address');return false}
 if(raw.roles.some(r=>r.gid===gid&&(r.email||'').toLowerCase()===email)){toast('That person is already in this group. Use Change to update their role.',4500);return false}
 await dirAdd(email,gid);
 const ok=await put('invites',gid,email,{role,memberId:memberId||'',email,by:me.name||'',date:today()});
 if(ok)toast(`Added ${email}. The app doesn't send emails: press Email invite next to their name to send the link.`,7000);return ok;
}
function accessSection(){
 const gs=myGroups(),ovs=raw.roles.filter(r=>r.role==='overseer'),oinv=raw.invites.filter(x=>x.role==='overseer');

 const admins=mode==='live'?raw.admins:[{id:me.id||'you',name:'You',email:'demo mode'}];
 return `<div class="grid2" style="margin-top:24px">
 <section class="panel"><h3>Group leaders and overseers</h3>
 <p class="sub" style="margin-top:0">Each group's leader/overseer runs only their own group and invites its mentors, disciples and visitors. The app doesn't send emails: after inviting, press <b>Email invite</b> to send them the link.</p>
 <form id="oinvf" class="inv"><label for="oe">Email<input id="oe" type="email" required autocomplete="off" placeholder="name@example.com"></label>
  <label for="og" style="grid-column:span 2">Group<select id="og">${gs.map(g=>`<option value="${esc(g.id)}">${esc(g.name)}</option>`).join('')}</select></label>
  <button class="btn p" ${gs.length?'':'disabled'}>Invite overseer</button></form>
 <ul class="l" style="margin-top:10px">${ovs.map(r=>`<li><div class="av">${esc(ini(who(r)))}</div><div class="grow"><b>${esc(who(r))}</b><div class="sub">Oversees ${esc(gname(r.gid))} · ${esc(r.email||'')}</div></div><button class="btn s" data-orole="${esc(r.gid)}~${esc(r.id)}">Change</button></li>`).join('')}
 ${oinv.map(x=>`<li><div class="av">${esc(ini(x.id))}</div><div class="grow"><b>${esc(x.id)}</b><div class="sub">Invited to oversee ${esc(gname(x.gid))}, not joined yet</div></div><div class="row">${mailInv(x.id,roleWhat('overseer',x.gid))}<button class="btn s" data-uninv="${esc(x.gid)}~${esc(x.id)}">Cancel</button></div></li>`).join('')}
 ${!ovs.length&&!oinv.length?'<li class="empty">No overseers yet.</li>':''}</ul></section>
 <section class="panel"><h3>Church leadership</h3>
 <p class="sub" style="margin-top:0">Leadership sees and manages every group, creates groups and assigns overseers.</p>
 <form id="linvf" class="inv"><label for="le">Email<input id="le" type="email" required autocomplete="off" placeholder="name@example.com"></label><button class="btn p" style="grid-column:3">Invite to leadership</button></form>
 <ul class="l" style="margin-top:10px">${admins.map(a=>`<li><div class="av">${esc(ini(who(a)))}</div><div class="grow"><b>${esc(who(a))}</b>${a.id===me.id?' <span class="sub">(you)</span>':''}<div class="sub">${esc(a.email||'')}</div></div>${a.id!==me.id&&mode==='live'?`<button class="btn s" data-unadmin="${esc(a.id)}">Remove</button>`:''}</li>`).join('')}
 ${raw.linvites.map(x=>`<li><div class="av">${esc(ini(x.id))}</div><div class="grow"><b>${esc(x.id)}</b><div class="sub">Invited, not joined yet</div></div><div class="row">${mailInv(x.id,'join your church leadership team')}<button class="btn s" data-unlinv="${esc(x.id)}">Cancel</button></div></li>`).join('')}</ul></section></div>`;
}
function mailInv(email,what){const sub='You\'re invited to Life Groups Central',body=`Hi,\n\nYou've been invited to ${what} on Life Groups Central.\n\n1. Open ${appLink()}\n2. Choose "Create an account" and sign up with this email address: ${email}\n3. Open the confirmation email from Life Groups Central (check your spam folder) and click the link.\n\nAfter that you'll be in.\n\n${me.name||''}`.trim();
 return `<a class="btn s" href="mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(sub)}&body=${encodeURIComponent(body)}">Email invite</a>`}
const gname=id=>raw.groups.find(g=>g.id===id)?.name||'a removed group';
const roleWhat=(role,gid)=>role==='overseer'?`lead and oversee ${gname(gid)}`:`join ${gname(gid)} as ${/^[aeiou]/i.test(RLABEL[role]||role)?'an':'a'} ${(RLABEL[role]||role).toLowerCase()}`;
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
 const row=(w,i)=>{const h=w.host||who4('assign',w.date,'host')?.m;return `<div class="meet ${i===0&&w.date>=today()?'next':''}"><div class="d">${esc(fd(w.date,{month:'short',day:'numeric'}))}<small>${esc(fd(w.date,{weekday:'long'}))}</small></div><div><h3>${editBtn('weekly',w,w.lesson||'Lesson to be chosen')}</h3><div class="duty"><div><span>Host</span>${esc(mn(h)||'Open')}</div></div>${w.notes?`<p class="sub" style="margin:8px 0 0">${esc(w.notes)}</p>`:''}</div></div>`};
 const g=group();
 return `<div class="bar"><h2>Weekly plan</h2><span class="sub">${esc([g.day&&g.day+'s',g.time,g.place].filter(Boolean).join(' · '))}</span>${addBtn('weekly','Plan a meeting')}</div>
 <section>${up.map(row).join('')||'<p class="empty">No upcoming meetings. Plan the next one.</p>'}</section>
 ${past.length?`<details style="margin-top:20px"><summary class="btn" style="display:inline-flex;align-items:center">Past meetings (${past.length})</summary>${past.map(row).join('')}</details>`:''}`;
}

const taken=()=>st.weekly.filter(w=>Array.isArray(w.present)&&w.date<=today()).sort((a,b)=>String(a.date).localeCompare(String(b.date)));
const tot=w=>(w.present||[]).length+(w.vpresent||[]).length+(+w.guests||0);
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
 <div class="stats"><div><b>${avgAtt()}</b>average, last 4 meetings</div><div><b>${T.length?tot(T[T.length-1]):'–'}</b>at the last meeting</div><div><b>${last.reduce((s,w)=>s+(+w.guests||0)+(w.vpresent||[]).length,0)}</b>visitors and guests, last ${last.length} meetings</div><div><b>${care.length}</b>need a check-in</div></div>
 <div class="grid2 wide">
 <section class="panel">${pick?`<div class="hd"><h3>${esc(fd(pick.date,{weekday:'long',month:'long',day:'numeric'}))}</h3></div><p style="margin:0;font-weight:600">${esc(pick.lesson||'')}</p>
  <p class="sub" style="margin:4px 0 0">${Array.isArray(pick.present)?`${pres.length} of ${roster.length} members present${(pick.vpresent||[]).length?` · ${(pick.vpresent||[]).length} visitor${(pick.vpresent||[]).length===1?'':'s'}`:''}${g?` · ${g} guest${g===1?'':'s'}`:''}`:'Attendance not taken yet. Tap each person who came.'}</p>
  <div class="mems">${roster.map(m=>`<button data-att="${esc(pick.id)}:${esc(m.id)}" aria-pressed="${pres.includes(m.id)}">${esc(m.name)}</button>`).join('')||'<span class="empty">Add members first.</span>'}</div>
  <h3 style="margin-top:20px;font-size:19px">Visitors</h3><div class="mems">${st.visitors.filter(v=>v.stage!=='Joined'||(pick.vpresent||[]).includes(v.id)).sort((a,b)=>String(a.name).localeCompare(String(b.name))).map(v=>`<button data-vatt="${esc(pick.id)}:${esc(v.id)}" aria-pressed="${(pick.vpresent||[]).includes(v.id)}">${esc(v.name)}</button>`).join('')}<button class="btn s addv" data-addv="${esc(pick.id)}">+ Add a visitor</button></div>
  <div class="bar" style="margin:16px 0 0"><span style="font-weight:600">Other guests</span><div class="seg"><button data-gst="${esc(pick.id)}:-1" aria-label="One fewer guest">−</button><button disabled aria-live="polite" style="min-width:3em">${g}</button><button data-gst="${esc(pick.id)}:1" aria-label="One more guest">+</button></div><button class="btn s" data-allp="${esc(pick.id)}">Everyone was here</button></div>${(()=>{const v=vWeeks().find(x=>x.date===mon(pick.date));return v&&manager()?`<h3 style="margin-top:20px;font-size:19px">Recited ${esc(v.verse)}</h3><p class="sub" style="margin:2px 0 0">Tap each person who recited this week's memory verse.</p><div class="mems">${roster.map(m=>`<button data-memo="${v._c}:${esc(v.id)}:${esc(m.id)}" aria-pressed="${memoOf(v).includes(m.id)}">${esc(m.name)}</button>`).join('')}</div>`:''})()}`:'<p class="empty">Plan a meeting first, then take attendance here.</p>'}
 </section>
 <section class="panel"><h3>Needs a check-in</h3><p class="sub" style="margin-top:-4px">Members who missed the last two or more meetings.</p><ul class="l">${care.map(([m,a])=>`<li><div class="av">${esc(ini(m.name))}</div><div class="grow">${editBtn('members',m,m.name)}<div class="sub">Missed last ${a.miss} meetings${m.phone?' · '+esc(m.phone):''}</div></div><button class="btn s" data-care="${esc(m.id)}">Add task</button></li>`).join('')||'<li class="empty">Everyone has been around lately.</li>'}</ul></section></div>
 <div class="grid2" style="margin-top:20px">
 <section class="panel"><h3>Last ${last.length||''} meetings</h3><p class="sub" style="margin-top:-4px"><span style="color:var(--gt)">■</span> members <span style="color:var(--gold)">■</span> visitors and guests</p>
  <div class="rows">${last.map(w=>`<span class="sub nw">${esc(fd(w.date))}</span><div class="trk"><i style="width:${w.present.length/max*100}%"></i><i class="gu" style="width:${((+w.guests||0)+(w.vpresent||[]).length)/max*100}%"></i></div><b class="nw">${tot(w)}</b>`).join('')||'<span class="empty">No attendance taken yet.</span>'}</div></section>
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
 {const wk=mon(today());if(!vWeeks().some(v=>v.date===wk))out.push({key:'verse-'+wk,kind:'verse',date:today(),who:'MV',id:wk,title:`Choose the memory verse for the week of ${fd(wk,{month:'short',day:'numeric'})}`,sub:'Weekly memory verse'})}
 for(const t of st.tasks){if(t.done||!t.due)continue;
  out.push({key:'task-'+t.id,kind:'task',date:t.due,who:mn(t.owner)||'?',id:t.id,title:t.title,sub:mn(t.owner)||'Unassigned'})}
 return out.map(r=>({...r,n:dUntil(r.date)})).filter(r=>!gone.has(r.key)&&r.n<=win&&(r.kind!=='task'||r.n<=2)).sort((a,b)=>a.n-b.n||a.title.localeCompare(b.title));
}
const icsTxt=s=>String(s||'').replace(/\\/g,'\\\\').replace(/;/g,'\;').replace(/,/g,'\\,').replace(/\r?\n/g,'\\n');
const fold=l=>{const out=[];while(l.length>73){out.push(l.slice(0,73));l=' '+l.slice(73)}out.push(l);return out.join('\r\n')};
function vevent(id,date,summary,desc,yearly){
 const stamp=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+/,'');
 return ['BEGIN:VEVENT','UID:'+id+'@lifegroupcentral','DTSTAMP:'+stamp,'DTSTART;VALUE=DATE:'+date.replace(/-/g,''),'DTEND;VALUE=DATE:'+addDays(date,1).replace(/-/g,''),
  'SUMMARY:'+icsTxt(summary),'DESCRIPTION:'+icsTxt(desc+'\nFrom Life Groups Central.'),'TRANSP:TRANSPARENT',...(yearly?['RRULE:FREQ=YEARLY']:[]),
  'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+icsTxt(summary),'TRIGGER:-PT15H','END:VALARM','END:VEVENT'].map(fold).join('\r\n');
}
function icsFor(r){
 if(r.kind==='bday'){const m=mem(r.id),b=nextBday(m.birthday);return vevent('bday-'+m.id,b.date,m.name+"'s birthday",'Life group member birthday.',true)}
 return vevent(r.key,r.n<0?today():r.date,r.title,r.sub,false);
}
function download(name,events){
 const body=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Life Groups Central//EN','CALSCALE:GREGORIAN','METHOD:PUBLISH',...events,'END:VCALENDAR'].join('\r\n')+'\r\n';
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
  task:`<button class="btn s" data-tog="${esc(r.id)}">Done</button>`,verse:`<button class="btn s" data-setverse>Choose verse</button>`}[r.kind];return b+cal};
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
   <li>If this week has no memory verse yet, you're reminded to choose one.</li></ul>
 </aside></div>`;
}

const STC=['#d6e0ee','#a7bbd6','#6f8fb8','#3d6491','#1f3a5f'];
function gStats(g){return withGroup(g.id,()=>{const act=st.members.filter(m=>m.status!=='Inactive'),T=taken(),last=T[T.length-1],L4=T.slice(-4);
 return{g,act:act.length,avg:avgAtt(),last,rate:L4.length&&act.length?Math.round(L4.reduce((s,w)=>s+w.present.length,0)/L4.length/act.length*100):null,
  pray:st.prayers.filter(p=>p.status!=='Answered').length,vis:st.visitors.filter(v=>v.stage!=='Joined').length,joined:st.visitors.filter(v=>v.stage==='Joined').length,
  open:st.tasks.filter(t=>!t.done).length,over:st.tasks.filter(t=>!t.done&&t.due&&t.due<today()).length,care:act.filter(m=>memberAtt(m).miss>=2).length,
  due:remList(0).length,nm:nextMeeting(),vwk:thisWeekVerse(),stages:STAGES.map(s=>act.filter(m=>(m.stage||'Connect')===s).length),
  leaders:act.filter(m=>m.role==='Leader/Overseer').map(m=>m.name),mix:ROLES.slice(1).map(r=>[r,act.filter(m=>m.role===r).length]).filter(x=>x[1])}})}
function gCard(x){const g=x.g,fl=[];
 if(!x.last)fl.push('No attendance taken yet');else if(-dUntil(x.last.date)>14)fl.push('No attendance since '+fd(x.last.date));
 if(x.care)fl.push(`${x.care} member${x.care===1?'':'s'} missing meetings`);
 if(x.over)fl.push(`${x.over} overdue task${x.over===1?'':'s'}`);
 if(!x.vwk)fl.push('No memory verse this week');
 if(x.due)fl.push(`${x.due} reminder${x.due===1?'':'s'} due`);
 const nf=fl.filter(f=>!/reminder/.test(f)).length,hl=nf>=3?'bad':nf?'warn':'ok',hlt={ok:'On track',warn:'Needs a look',bad:'Needs attention'}[hl];
 return `<article class="panel gc"><div class="hd"><h3><button class="lnk" data-open="${esc(g.id)}">${esc(g.name||'Untitled group')}</button></h3><span class="health ${hl}">${hlt}</span></div>
 <p class="sub" style="margin:0">${esc([g.day&&g.day+'s',g.time].filter(Boolean).join(' · '))}${x.leaders.length?' · Led by '+esc(x.leaders.join(', ')):''}</p>
 <p class="gnext">${x.nm?`<b>Next: ${esc(fd(x.nm.date,{weekday:'short',month:'short',day:'numeric'}))}</b> · ${esc(x.nm.lesson||'Lesson to be chosen')}`:'No upcoming meeting planned'}</p>
 ${x.vwk?`<p class="gnext">Memory verse: <b>${esc(x.vwk.verse)}</b></p>`:''}
 <p class="gnums"><span><b>${x.act}</b> members</span><span><b>${x.rate==null?'–':x.rate+'%'}</b> come each week</span></p>
 ${fl.length?`<ul class="flags">${fl.slice(0,2).map(f=>`<li>${esc(f)}</li>`).join('')}${fl.length>2?`<li class="more1">and ${fl.length-2} more</li>`:''}</ul>`:''}
 <button class="btn s" data-open="${esc(g.id)}">Open group</button></article>`}

// ---------- Reports (church leadership) ----------
const RPER=[['4w','Last 4 weeks'],['month','This month'],['3m','Last 3 months'],['year','This year']];
function rRange(){const t=today(),p=ui.rp||'3m';return [p==='4w'?addDays(t,-27):p==='month'?t.slice(0,8)+'01':p==='3m'?addDays(t,-90):t.slice(0,4)+'-01-01',t]}
const pct=(a,b)=>b?Math.round(a/b*100):null;
function rStats(g,from,to){return withGroup(g.id,()=>{const inR=d=>!!d&&d>=from&&d<=to;
 const act=st.members.filter(m=>m.status!=='Inactive'),meets=taken().filter(w=>inR(w.date)),n=meets.length;
 const mem=meets.reduce((s,w)=>s+(w.present||[]).length,0),att=meets.reduce((s,w)=>s+tot(w),0);
 const pr=st.prayers.filter(p=>inR(p.date)),vw=vWeeks().filter(v=>inR(v.date));
 const byWeek={};for(const w of meets){const k=mon(w.date);byWeek[k]=(byWeek[k]||0)+tot(w)}
 return{g,leaders:act.filter(m=>m.role==='Leader/Overseer').map(m=>m.name).join(', '),act:act.length,n,att,mem,
  avg:n?Math.round(att/n*10)/10:null,rate:n&&act.length?Math.round(mem/n/act.length*100):null,
  vchk:meets.reduce((s,w)=>s+(w.vpresent||[]).length+(+w.guests||0),0),vis:st.visitors.filter(v=>inR(v.first)).length,
  newm:st.members.filter(m=>inR(m.joined)).length,req:pr.length,ans:pr.filter(p=>p.status==='Answered').length,
  pdays:st.praydays.reduce((s,p)=>s+(p.days||[]).filter(inR).length,0),prayed:st.praydays.filter(p=>(p.days||[]).some(inR)).length,
  vset:vw.length,memo:vw.reduce((s,v)=>s+memoOf(v).length,0),miles:st.growth.filter(e=>e.kind==='Milestone'&&inR(e.date)).length,
  stages:STAGES.map(x=>act.filter(m=>(m.stage||'Connect')===x).length),byWeek}})}
function rWeeks(from,to){const out=[];for(let d=mon(from);d<=to;d=addDays(d,7))out.push(d);return out}
function reports(){
 const all=myGroups();if(ui.rg&&!all.some(g=>g.id===ui.rg))ui.rg='';
 const gs=ui.rg?all.filter(g=>g.id===ui.rg):all,[from,to]=rRange(),rs=gs.map(g=>rStats(g,from,to)),S=k=>rs.reduce((a,x)=>a+(+x[k]||0),0);
 const n=S('n'),act=S('act'),wks=rWeeks(from,to),per=RPER.find(x=>x[0]===(ui.rp||'3m'))[1];
 const memRate=rs.reduce((a,x)=>a+(x.n?x.mem/x.n:0),0),rate=pct(memRate,rs.filter(x=>x.n).reduce((a,x)=>a+x.act,0));
 const avg=Math.round(rs.reduce((a,x)=>a+(x.avg||0),0)*10)/10;
 const tile=(v,l,sub)=>`<div class="rtile"><b>${v}</b><span>${l}</span>${sub?`<small>${sub}</small>`:''}</div>`;
 const head=`<div class="bar"><h2>Reports</h2><div class="row noprint"><button class="btn" data-rcsv>Download spreadsheet</button><button class="btn" data-rprint>Print</button></div></div>
 <div class="rfil noprint"><div class="seg" role="group" aria-label="Time period">${RPER.map(([k,l])=>`<button class="${(ui.rp||'3m')===k?'on':''}" aria-pressed="${(ui.rp||'3m')===k}" data-rp="${k}">${l}</button>`).join('')}</div>
 <label class="rg">Groups<select id="rg"><option value="">All groups (${all.length})</option>${all.map(g=>`<option value="${esc(g.id)}" ${g.id===ui.rg?'selected':''}>${esc(g.name)}</option>`).join('')}</select></label></div>
 <p class="sub rper">${esc(per)}: ${esc(fd(from,{month:'short',day:'numeric',year:'numeric'}))} to ${esc(fd(to,{month:'short',day:'numeric',year:'numeric'}))} · ${gs.length===all.length?`all ${all.length} group${all.length===1?'':'s'}`:esc(gs[0]?.name||'')}</p>`;
 if(!gs.length)return head+'<p class="empty">No groups yet. Create a group to see reports.</p>';
 const tiles=`<div class="rtiles">${tile(n,'Gatherings held')}${tile(n?avg:'–','Average attendance','per week, all groups together')}${tile(rate==null?'–':rate+'%','Members attending',`of ${act} active members`)}
 ${tile(S('vis'),'New visitors',`${S('vchk')} visitor check-ins`)}${tile(S('newm'),'New members')}${tile(S('miles'),'Growth milestones','discipleship steps taken')}
 ${tile(S('pdays'),'Daily prayer check-ins',`${S('prayed')} of ${act} people prayed`)}${tile(S('memo'),'Verses memorized',`${S('vset')} weekly verses set`)}</div>`;
 // weekly attendance chart (one series)
 const vals=wks.map(w=>rs.reduce((a,x)=>a+(x.byWeek[w]||0),0)),mx=Math.max(1,...vals),H=160,W=matchMedia('(max-width:640px)').matches?340:800,bw=Math.min(18,W/wks.length-6),step=W/wks.length;
 const ticks=[0,Math.ceil(mx/2),mx];
 const chart=`<section class="panel"><h3>Weekly attendance</h3><p class="sub" style="margin-top:0">Everyone checked in each week: members, visitors and guests${gs.length>1?', all groups together':''}. Hover or tap a bar for the number.</p>
 <div class="rchart"><svg viewBox="-34 -8 ${W+40} ${H+34}" role="img" aria-label="Weekly attendance, ${wks.length} weeks">${ticks.map(t=>`<line x1="0" x2="${W}" y1="${H-t/mx*H}" y2="${H-t/mx*H}" class="gl"/><text x="-8" y="${H-t/mx*H+4}" text-anchor="end" class="ax">${t}</text>`).join('')}
 ${wks.map((w,i)=>{const h=vals[i]/mx*H,x=i*step+(step-bw)/2,lab=`Week of ${fd(w)}: ${vals[i]} ${vals[i]?'people':'(no attendance taken)'}`;return `<g class="rb" tabindex="0" aria-label="${esc(lab)}"><title>${esc(lab)}</title><rect x="${i*step}" y="0" width="${step}" height="${H}" fill="transparent"/>${vals[i]?`<path d="M${x},${H}V${H-h+4}q0,-4 4,-4h${bw-8}q4,0 4,4V${H}z" class="bar1"/>`:`<rect x="${x}" y="${H-2}" width="${bw}" height="2" class="bar0"/>`}${(i%Math.ceil(wks.length/8)===0)?`<text x="${i*step+step/2}" y="${H+18}" text-anchor="middle" class="ax">${esc(fd(w))}</text>`:''}</g>`}).join('')}</svg></div></section>`;
 // by group table
 const cell=(l,v)=>`<td data-l="${l}">${v}</td>`,tot1=x=>x==null?'–':x;
 const table=`<section class="panel"><h3>By group</h3><div class="rtab"><table class="stack"><thead><tr><th>Group</th><th>Active members</th><th>Gatherings</th><th>Avg attendance</th><th>Members attending</th><th>New visitors</th><th>New members</th><th>Prayed daily</th><th>Verses memorized</th><th>Milestones</th></tr></thead><tbody>
 ${rs.map(x=>`<tr><td data-l="Group"><button class="lnk" data-open="${esc(x.g.id)}"><b>${esc(x.g.name||'Untitled group')}</b></button>${x.leaders?`<div class="sub">${esc(x.leaders)}</div>`:''}</td>${cell('Active members',x.act)}${cell('Gatherings',x.n)}${cell('Avg attendance',tot1(x.avg))}${cell('Members attending',x.rate==null?'–':x.rate+'%')}${cell('New visitors',x.vis)}${cell('New members',x.newm)}${cell('Prayed daily',`${x.prayed} of ${x.act}`)}${cell('Verses memorized',x.memo)}${cell('Milestones',x.miles)}</tr>`).join('')}
 ${rs.length>1?`<tr class="rtot"><td data-l="Group"><b>All groups</b></td>${cell('Active members',act)}${cell('Gatherings',n)}${cell('Avg attendance',n?avg:'–')}${cell('Members attending',rate==null?'–':rate+'%')}${cell('New visitors',S('vis'))}${cell('New members',S('newm'))}${cell('Prayed daily',`${S('prayed')} of ${act}`)}${cell('Verses memorized',S('memo'))}${cell('Milestones',S('miles'))}</tr>`:''}</tbody></table></div>
 <p class="sub" style="margin-bottom:0">"Members attending" is the share of active members at a typical gathering. Groups with no attendance taken in this period show –.</p></section>`;
 // stages
 const tS=STAGES.map((_,i)=>rs.reduce((a,x)=>a+x.stages[i],0));
 const sbar=(arr,lab)=>{const t=arr.reduce((a,b)=>a+b,0)||1;return `<div class="sbar" role="img" aria-label="${esc(lab)}: ${STAGES.map((x,i)=>`${x} ${arr[i]}`).join(', ')}">${arr.map((v,i)=>v?`<span style="flex:${v/t};background:${STC[i]}" title="${esc(STAGES[i])}: ${v}"></span>`:'').join('')}</div>`};
 const stages=`<section class="panel"><h3>Discipleship stages today</h3><p class="sub" style="margin-top:0">Where active members are on the growth track right now.</p>
 <ul class="slg">${STAGES.map((x,i)=>`<li><i style="background:${STC[i]}"></i>${x} <b>${tS[i]}</b></li>`).join('')}</ul>
 ${rs.length>1?`<div class="srow"><span><b>All groups</b></span>${sbar(tS,'All groups')}</div>`:''}${rs.map(x=>`<div class="srow"><span>${esc(x.g.name)}</span>${sbar(x.stages,x.g.name)}</div>`).join('')}</section>`;
 return head+tiles+chart+table+stages;
}
function reportCSV(){const all=myGroups(),gs=ui.rg?all.filter(g=>g.id===ui.rg):all,[from,to]=rRange(),rs=gs.map(g=>rStats(g,from,to));
 const q=v=>{const t=String(v??'');return /[",\n]/.test(t)?'"'+t.replace(/"/g,'""')+'"':t};
 const H=['Group','Leaders','Active members','Gatherings','Total attendance','Average attendance','Members attending %','New visitors','Visitor check-ins','New members','Daily prayer check-ins','People who prayed','Weekly verses set','Verses memorized','Prayer requests','Answered','Milestones',...STAGES];
 const rows=rs.map(x=>[x.g.name,x.leaders,x.act,x.n,x.att,x.avg??'',x.rate??'',x.vis,x.vchk,x.newm,x.pdays,x.prayed,x.vset,x.memo,x.req,x.ans,x.miles,...x.stages]);
 const csv=[[`Life Groups Central report ${from} to ${to}`],H,...rows].map(r=>r.map(q).join(',')).join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv'}));a.download=`life-groups-report-${from}-to-${to}.csv`;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}
function overview(){
 const gs=myGroups().map(gStats),sum=k=>gs.reduce((s,x)=>s+(+x[k]||0),0);
 const wk=Math.round(gs.reduce((s,x)=>s+(typeof x.avg==='number'?x.avg:0),0));
 return `<div class="bar"><h2>All groups</h2><button class="btn p" data-newgroup>New group</button></div>
 <div class="stats"><div><b>${gs.length}</b>group${gs.length===1?'':'s'}</div><div><b>${sum('act')}</b>active members</div><div><b>${wk}</b>in a group each week</div></div>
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
 const vs=vWeeks(),tw=thisWeekVerse();
 const cur=vs.find(v=>v.id===ui.verse)||curVerse();
 const act=byName().filter(m=>m.status!=='Inactive');
 const seg=[['read','Read'],['first','First letters'],['hide','Hide words']].map(([k,l])=>`<button data-pm="${k}" aria-pressed="${ui.pm===k}">${l}</button>`).join('');
 return `<div class="bar"><h2>Scripture memorization</h2>${full()?`<button class="btn" data-setverse="next">Plan next week's verse</button><button class="btn p" data-setverse>${tw?'Change this week\'s verse':'Choose this week\'s verse'}</button>`:''}</div>
 <p class="sub" style="margin:-8px 0 18px">One memory verse each week, Monday to Sunday. Practise it all week and say it together when you meet.</p>
 <div class="grid2 wide">
 <section class="panel">${cur?`<div class="bar" style="margin-bottom:6px"><h3 style="margin-right:auto">${vEdit(cur)}</h3><div class="seg">${seg}</div></div><p class="sub" style="margin:-4px 0 0">${esc(vWhen(cur))}</p>
  <p class="verse" id="pv">${practice(String(cur.verseText||''))}</p>${ui.pm==='hide'?'<p class="sub">Say each word, then tap it to check.</p>':''}
  <p class="sub" style="margin-top:14px">${manager()?'Who has it memorized? Tap a name to mark it. Only you and church leadership see this.':myMember()?'Got it memorized? Tap your name. Only you and your leaders see this.':''}</p><div class="mems">${act.filter(m=>manager()||m.id===myMember()).map(m=>`<button data-memo="${cur._c}:${esc(cur.id)}:${esc(m.id)}" aria-pressed="${memoOf(cur).includes(m.id)}">${esc(m.name)}</button>`).join('')}</div>`:`<p class="empty">${full()?'Choose a memory verse so the group can learn it together this week.':'Your leader hasn\'t chosen a memory verse yet.'}</p>`}
 </section>
 <section class="panel"><h3>Week by week</h3><ul class="l">${vs.map(v=>`<li><div class="grow"><button class="lnk" data-pick="${esc(v.id)}">${esc(v.verse)}</button><div class="sub">Week of ${esc(fd(v.date,{month:'short',day:'numeric',year:'numeric'}))}${manager()?` · ${memoOf(v).length} recited`:''}</div></div></li>`).join('')||'<li class="empty">None yet.</li>'}</ul></section></div>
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
 return `<div class="ptop2">${pdCard()}${manager()?pdTeam():''}</div><div class="bar"><h2>Prayer log</h2><div class="seg">${seg}</div>${addBtn('prayers','Add request')}</div>
 <section>${list.map(p=>`<div class="pr"><div><p style="font-size:18px">${editBtn('prayers',p,p.request)}</p><p class="sub">For ${esc(p.who||'—')}${p.by?' · shared by '+esc(mn(p.by)):''} · ${esc(fd(p.date))}${p.status!=='Answered'?` · praying ${days(p.date)} day${days(p.date)===1?'':'s'}`:''}</p></div>
  <div>${p.privacy==='Leaders and mentors only'?'<span class="tag">Leaders only</span> ':''}${p.status==='Answered'?'<span class="tag a">Answered</span>':canEditRec('prayers',p)?`<button class="btn s" data-ans="${esc(p.id)}">Mark answered</button>`:''}</div>${p.answer?`<div class="ans">${esc(p.answer)}</div>`:''}</div>`).join('')||'<p class="empty">No requests here.</p>'}</section>`;
}

function visitors(){
 const cols=VST.map((s,i)=>{const vs=st.visitors.filter(v=>(v.stage||'First visit')===s);return `<div class="col"><h3>${s}<span>${vs.length}</span></h3>${vs.map(v=>`<div class="chip">${editBtn('visitors',v,v.name)}<div class="sub">First visit ${esc(fd(v.first))}${v.invited?' · invited by '+esc(mn(v.invited)):''}</div>${v.follow?`<div class="sub">Follow-up: ${esc(mn(v.follow))}</div>`:''}${v.next?`<div style="font-size:15px;margin-top:4px">Next: ${esc(v.next)}</div>`:''}${v.phone?`<div class="sub nw">${esc(v.phone)}</div>`:''}
  <div class="row">${i>0?`<button class="btn s" data-mv="visitors:${esc(v.id)}:-1" aria-label="Move back">‹</button>`:''}${i<VST.length-1?`<button class="btn s" data-mv="visitors:${esc(v.id)}:1">${esc(VST[i+1])} ›</button>`:''}${s==='Joined'&&!v.memberId?`<button class="btn s" data-conv="${esc(v.id)}">Add to members</button>`:''}</div></div>`).join('')}</div>`}).join('');
 return `<div class="bar"><h2>Visitor connections</h2>${addBtn('visitors','Add visitor')}</div><div class="board">${cols}</div>`;
}

const R={overview,reports,home,mygrowth,people,reminders,members,tasks,weekly,attendance,assign,food,growth,scripture,library,prayer,visitors};
const book=`<svg viewBox="0 0 320 210" aria-hidden="true"><g stroke="#f2d9a0" stroke-width="2" stroke-linecap="round">${[...Array(9)].map((_,i)=>{const a=(-160+i*17.5)*Math.PI/180;return `<line class="ray" x1="${160+Math.cos(a)*52}" y1="${78+Math.sin(a)*52}" x2="${160+Math.cos(a)*78}" y2="${78+Math.sin(a)*78}" style="animation-delay:${i*.3}s" opacity=".6"/>`}).join('')}</g>
<ellipse cx="160" cy="196" rx="140" ry="9" fill="#0f2440" opacity=".55"/>
<path d="M160 90C124 74 66 72 20 86V190C66 178 124 180 160 196Z" fill="#f8fafd"/><path d="M160 90C196 74 254 72 300 86V190C254 178 196 180 160 196Z" fill="#dde6f2"/>
<path d="M160 90V196C150 190 140 186 128 184V100C140 94 150 92 160 90Z" fill="#c8d4e5" opacity=".7"/>
<g stroke="#9fb1c9" stroke-width="3" stroke-linecap="round">${[0,1,2,3,4,5,6].map(i=>`<line x1="40" y1="${104+i*11}" x2="${i===6?100:140}" y2="${100+i*11}"/><line x1="180" y1="${100+i*11}" x2="${i===6?230:280}" y2="${104+i*11}"/>`).join('')}</g>
<path d="M156 194V206L162 200L168 206V194" fill="#e3b04b"/><path d="M162 92C166 120 158 160 162 196" stroke="#e3b04b" stroke-width="5" fill="none"/></svg>`;


const hero=()=>{const [ref,txt]=vodFor(new Date());return `<section class="hero"><div class="wrap" style="width:100%"><div class="brand"><img src="logo.png" alt="">Life Groups Central</div><div class="lbl">Verse of the day · ${esc(new Date().toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'}))}</div><blockquote>${esc(txt)}</blockquote><cite>${esc(ref)} (KJV)</cite></div>${book}</section>`};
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
  document.body.classList.add('bare');
  for(const id of ['#nav','#tabs','#ptop','#dtop','#sgrp'])$(id).innerHTML='';
  $('#acct').innerHTML='';
  $('#heroWrap').innerHTML=mode==='loading'?'':hero();
  $('#view').innerHTML=(mode==='verify'?'<p style="text-align:right;margin:0 0 12px"><button class="btn s" data-signout>Sign out</button></p>':'')+(mode==='loading'?'<p class="sub">Opening Life Groups Central…</p>':mode==='error'?`<section class="panel auth"><h2>Can't reach the app</h2><p>${esc(ui.aerr)}</p><button class="btn p" onclick="location.reload()">Try again</button></section>`:authView());
  if(aid){const el=document.getElementById(aid);if(el)el.focus()}
  return;
 }
 document.body.classList.remove('bare');$('#heroWrap').innerHTML='';
 const g=group(),mg=myGroups(),ov=view==='overview'||view==='reports';
 if(!ov&&cur&&!allowed().includes(view))view='home';
 const al=allowed(),due=cur&&full()?remList(0).length:0;
 const secs=cur?SECT.filter(s=>s[4].some(v=>al.includes(v))):[],first=s=>s[4].find(v=>al.includes(v));
 const cs=ov?null:SECT.find(s=>s[4].includes(view));
 const cur$=k=>k?'aria-current="page"':'';
 $('#nav').innerHTML=(isLead()?`<a href="#overview" ${cur$(view==='overview')}>${svg('grid')}All groups</a><a href="#reports" ${cur$(view==='reports')}>${svg('chart')}Reports</a>`:'')+secs.map(s=>`<a href="#${first(s)}" ${cur$(cs===s)}>${svg(s[3])}${s[1]}</a>`).join('');
 const tabs=[...secs];$('#tabs').style.setProperty('--n',tabs.length||1);
 $('#tabs').innerHTML=tabs.map(s=>`<a href="#${first(s)}" ${cur$(cs===s)}>${svg(s[3],24)}${s[2]}</a>`).join('');
 const gpick=(mg.length>1||(isLead()&&mg.length))?`<select class="gsel" data-gsel aria-label="Choose group">${isLead()?`<option value="" ${view==='overview'?'selected':''}>All groups</option><option value="#reports" ${view==='reports'?'selected':''}>Reports</option>`:''}${mg.map(x=>`<option value="${esc(x.id)}" ${x.id===cur&&!ov?'selected':''}>${esc(x.name)}</option>`).join('')}</select>`:'';
 const r=myRole(),meta=cur&&!ov?[r&&RLABEL[r],[g.day&&g.day+'s',g.time].filter(Boolean).join(' · ')].filter(Boolean).join(' · '):'';
 $('#sgrp').innerHTML=mg.length?`<div class="gcard">${gpick||`<b>${esc(mg[0].name)}</b>`}${meta?`<span>${esc(meta)}</span>`:''}${cur&&!ov&&manager()?'<button class="lnk" data-settings>Group settings</button>':''}</div>`:'';
 $('#acct').innerHTML=mode==='live'?`<span>${esc(me.name)}</span><button data-signout>Sign out</button>`:'<span>Demo mode</span>';
 const bell=cur&&!ov&&full()?`<a href="#reminders" class="bell" aria-label="Reminders${due?', '+due+' due':''}">${svg('bell')}${due?`<span class="cnt">${due}</span>`:''}</a>`:'';
 const isHome=view==='home'&&cur;
 $('#dtop').hidden=!isHome&&!bell;$('#dtop').innerHTML=`<div class="grow">${isHome?`<p>${esc(new Date().toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'}))}</p><h1>${esc(greet())}</h1>`:''}</div>${bell}`;
 $('#ptop').innerHTML=`<button class="pav" data-me aria-label="Your account">${esc(ini(me.name||'You'))}</button><div class="grow">${gpick||`<div class="gn">${esc(g.name||'')}</div>`}<b>${esc(isHome?greet():view==='reports'?'Reports':ov?'All groups':cs?.[1]||VLABEL[view]||'')}</b></div>${bell}`;
 let note='';
 if(me.as)note=`<div class="note"><span>You're seeing this group as a <b>${RLABEL[me.as]}</b> would.</span><button class="btn s" data-as="">Back to leadership view</button></div>`;
 else if(!(isHome||ov));
 else if(mode==='preview')note=`<div class="note"><span>Demo mode, shown as church leadership. Changes here are not kept.</span></div>`;
 else if(mode==='live'&&isLead()&&[...DATA,'groups'].some(k=>raw[k].some(r=>r.sample)))note=`<div class="note"><span>Sample groups are filled in so you can see how everything works. Clear them when you're ready to add your real groups.</span><button class="btn s" data-clear>Clear sample data</button></div>`;
 const sv=cs?cs[4].filter(v=>al.includes(v)&&(v!=='tasks'||view==='tasks')):[];
 const subt=ov&&isLead()?`<nav class="subt ovt" aria-label="Church leadership"><a href="#overview" ${cur$(view==='overview')}>All groups</a><a href="#reports" ${cur$(view==='reports')}>Reports</a></nav>`:sv.length>1?`<nav class="subt" aria-label="${esc(cs[1])}">${sv.map(v=>`<a href="#${v}" ${cur$(v===view)}>${esc(VLABEL[v])}</a>`).join('')}</nav>`:'';
 const body=ov&&isLead()?(view==='reports'?reports():overview()):cur?R[view]():noGroup();
 const leadBar=isHome&&isLead()?`<nav class="leadbar" aria-label="Church leadership"><span>${svg('grid',18)}Leadership</span><a class="btn s" href="#overview">All groups</a><a class="btn s" href="#reports">Reports</a></nav>`:'';
 $('#view').innerHTML=isHome?(me.as?note:'')+leadBar+body+(note&&!me.as?`<div style="margin-top:22px">${note}</div>`:''):note+subt+body;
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
 $('#frm').innerHTML=`<h3>${rec?'Edit':'New'} ${sc.one}</h3>${col==='verses'?'<div id="videas"></div>':''}${sc.f.map(field).join('')}<div class="acts">${rec&&col!=='groups'?'<button type="button" class="btn del" id="fdel">Delete</button>':''}<button type="button" class="btn" id="fcancel" style="${rec&&col!=='groups'?'':'margin-left:auto'}">Cancel</button><button class="btn p">Save</button></div>`;
 $('#dlg').showModal();if(col==='verses'){ui.vOff=0;fillIdeas()}
 setTimeout(()=>{const f=$('#frm input,#frm textarea,#frm select');f&&f.focus()},30);
}
$('#frm').addEventListener('submit',e=>{e.preventDefault();if(!editing)return;if(editing.custom){editing.custom();$('#dlg').close();return}
 const {col,rec}=editing,out={...(rec||{})};
 for(const [k,,t] of S[col].f){const el=document.getElementById('f_'+k);out[k]=t==='chk'?el.checked:t==='number'?(el.value===''?'':+el.value):el.value.trim()}
 if(col==='verses'){out.week=mon(out.week);const ex=st.verses.find(v=>v.id===out.week&&v!==rec);out.memorized=[];if(rec&&rec.id!==out.week)del('verses',rec.id);out.id=out.week}
 if(!rec&&(col==='prayers'||col==='growth'))out.byUser=me.id;
 let newG=null;if(col==='groups'&&!rec){out.id=uid();newG=out.id}
 if(col==='prayers'&&out.answer&&out.status==='Praying'&&!rec?.answer)out.status='Answered';
 const addv=col==='visitors'&&!rec&&ui.addvTo;ui.addvTo='';
 Promise.resolve(save(col,out)).then(r=>{if(addv&&r){const w=st.weekly.find(x=>x.id===addv);if(w)save('weekly',{...w,present:w.present||[],vpresent:[...new Set([...(w.vpresent||[]),r.id])]})}});if(newG){setGroup(newG);location.hash='home';render()}$('#dlg').close();toast('Saved');});
$('#frm').addEventListener('click',e=>{
 if(e.target.id==='fcancel'){ui.addvTo='';$('#dlg').close()}
 if(e.target.id==='fdel'){if(!armed){armed=true;e.target.textContent='Tap again to delete';return}const {col,rec}=editing;del(col,rec.id);$('#dlg').close();toast('Deleted')}});

/* ---------- events ---------- */
document.addEventListener('click',e=>{
 const ga=e.target.closest('[data-goatt]');if(ga){ui.att=ga.dataset.goatt}
 const b=e.target.closest('button,[role=button]');if(!b)return;const d=b.dataset;
 if(d.vpick!=null){pickVerse(d.vpick);return}
 if('vmore' in d){ui.vOff=(ui.vOff||0)+1;return render()}
 if(d.vfill!=null){const v=MEMORY_VERSES.find(x=>x[0]===d.vfill);if(v){$('#f_verse').value=v[0];$('#f_verseText').value=v[2];$('#frm').querySelectorAll('.videa').forEach(x=>x.setAttribute('aria-pressed',x===b))}return}
 if('vmoref' in d){ui.vOff=(ui.vOff||0)+1;fillIdeas();return}
 if(d.rp){ui.rp=d.rp;return render()}
 if('rcsv' in d){reportCSV();return}
 if('rprint' in d){window.print();return}
 if(d.au){ui.auth=d.au;ui.aerr='';return render()}
 if('google' in d)return googleIn(b);
 if('verified' in d)return checkVerified(b);
 if('resend' in d)return resend(b);
 if('signout' in d){if($('#dlg').open)$('#dlg').close();return fb&&fb.A.signOut(fb.auth)}
 if(d.add)return openForm(d.add);
 if(d.edit){const [c,id]=d.edit.split(':');const r=st[c].find(x=>x.id===id);if(r)openForm(c,r);return}
 if('me' in d)return openMe();
 if('settings' in d){if($('#dlg').open)$('#dlg').close();openForm('groups',raw.groups.find(g=>g.id===cur)||null);return}
 if('newgroup' in d)return openForm('groups');
 if(d.open){setGroup(d.open);location.hash='home';render();return}
 if(d.role)return openRole(d.role);
 if(d.orole){const [g,id]=d.orole.split('~');setGroup(g);location.hash='people';setTimeout(()=>openRole(id),50);return}
 if(d.uninv){const [g,id]=d.uninv.includes('~')?d.uninv.split('~'):[cur,d.uninv];remove('invites',g,id).then(ok=>{if(!ok)return;if(!raw.roles.some(r=>r.gid===g&&(r.email||'').toLowerCase()===id))dirDel(id,g);toast('Invite cancelled')});return}
 if(d.unlinv){remove('linvites',null,d.unlinv).then(ok=>ok&&toast('Invite cancelled'));return}
 if(d.unadmin){if(!b.dataset.armed){b.dataset.armed=1;b.textContent='Tap again to remove';return}remove('admins',null,d.unadmin).then(ok=>ok&&toast('Removed from church leadership'));return}
 if('copy' in d){navigator.clipboard?.writeText(appLink()).then(()=>toast('Link copied'),()=>toast(appLink(),6000));return}
 if('recheck' in d){recheck(b);return}
 if('loadsample' in d){loadSample(b);return}
 if('pday' in d){togglePray();return}
 if('as' in d){me.as=d.as||null;if(me.as)location.hash='home';render();return}
 if(d.tog){const t=st.tasks.find(x=>x.id===d.tog);if(t){save('tasks',{...t,done:!t.done});toast(t.done?'Reopened':'Done')}return}
 if(d.mv){const [c,id,dl]=d.mv.split(':');const r=st[c].find(x=>x.id===id);const L=c==='members'?STAGES:VST;if(r){const i=Math.max(0,Math.min(L.length-1,L.indexOf(r.stage||L[0])+ +dl));save(c,{...r,stage:L[i]});if(c==='members'&&+dl>0)save('growth',{member:id,date:today(),kind:'Milestone',text:'Moved to '+L[i]+' on the discipleship track.'})}return}
 if(d.memo){const [c,vid,mid]=d.memo.split(':');if(manager()||mid===myMember())toggleMemo(vid,mid,c);return}
 if('setverse' in d)return setVerse(d.setverse==='next');
 if(d.pm){ui.pm=d.pm;return render()}
 if(d.win){ui.win=+d.win;return render()}
 if(d.dis){save('dismissed',{id:d.dis,date:today()});toast('Done');return}
 if(d.fu){const v=st.visitors.find(x=>x.id===d.fu);if(v){save('visitors',{...v,stage:v.stage==='First visit'?'Contacted':v.stage,followDate:addDays(today(),7)});toast('Next follow-up in a week')}return}
 if(d.snz){const v=st.visitors.find(x=>x.id===d.snz);if(v){save('visitors',{...v,followDate:addDays(today(),3)});toast('Snoozed 3 days')}return}
 if(d.ics)return icsOne(d.ics);
 if('allb' in d)return icsBdays();
 if('allr' in d)return icsAll();
 if(d.att){const [wid,mid]=d.att.split(':');const w=st.weekly.find(x=>x.id===wid);if(w){const s=new Set(w.present||[]);s.has(mid)?s.delete(mid):s.add(mid);save('weekly',{...w,present:[...s]})}return}
 if(d.vatt){const [wid,vid]=d.vatt.split(':');const w=st.weekly.find(x=>x.id===wid);if(w){const s=new Set(w.vpresent||[]);s.has(vid)?s.delete(vid):s.add(vid);save('weekly',{...w,present:w.present||[],vpresent:[...s]})}return}
 if(d.addv){const w=st.weekly.find(x=>x.id===d.addv);ui.addvTo=d.addv;openForm('visitors',null,{first:w?.date||today(),stage:'First visit'});return}
 if(d.pmode){ui.pmode=d.pmode;return render()}
 if(d.pmon){ui.pmon=(ui.pmon||0)+ +d.pmon;ui.pwk=null;return render()}
 if(d.pwk!=null&&d.pwk!==''){ui.pwk=+d.pwk;return render()}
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
document.addEventListener('change',e=>{if(e.target.matches?.('[data-gsel]')){const v=e.target.value;if(v==='#reports'){location.hash='reports'}else if(!v){location.hash='overview'}else{setGroup(v);if(view==='overview'||view==='reports')location.hash='home';else render()}}if(e.target.id==='rg'){ui.rg=e.target.value;render()}if(e.target.id==='rf'){ui.role=e.target.value;render()}if(e.target.id==='gm'){ui.gm=e.target.value;render()}if(e.target.id==='am'){ui.att=e.target.value;render()}if(e.target.matches?.('[data-plan]')){const [k,m,d,r]=e.target.dataset.plan.split('|');setPlan(k,m,d,r,e.target.value);toast('Saved')}if(e.target.id==='rk'){ui.kind=e.target.value;render()}});
document.addEventListener('submit',async e=>{
 const f=e.target;if(!['authf','invf','oinvf','linvf'].includes(f.id))return;e.preventDefault();
 const btn=f.querySelector('button.p');
 if(f.id==='authf')return authSubmit(f.dataset.kind,btn);
 btn.disabled=true;
 try{
  if(f.id==='invf'){if(await invite(cur,$('#ie').value,$('#ir').value,$('#im').value))f.reset()}
  if(f.id==='oinvf'){if(await invite($('#og').value,$('#oe').value,'overseer',''))f.reset()}
  if(f.id==='linvf'){const em=$('#le').value.trim().toLowerCase();if(!okEmail(em))toast('Enter a valid email address');else if(await put('linvites',null,em,{email:em,by:me.name||'',date:today()})){toast(`Added ${em}. The app doesn't send emails: press Email invite next to their name to send the link.`,7000);f.reset()}}
 }finally{btn.disabled=false}
});

/* ---------- sample data ---------- */
async function commitAll(ops){const F=fb.fs;for(let i=0;i<ops.length;i+=400){const b=F.writeBatch(fb.db);for(const [kind,ref,data] of ops.slice(i,i+400))kind==='set'?b.set(ref,data):b.delete(ref);await b.commit()}}
async function loadSample(btn){
 if(mode!=='live')return;btn.disabled=true;btn.textContent='Adding sample groups…';const ops=[];
 for(const g of SAMPLE.groups)ops.push(['set',dref('groups',null,g.id),{...strip(g),sample:true}]);
 const SM={};for(const k of DATA)SM[k]=(SAMPLE[k]||[]).map(x=>({...x}));legacyToMemo(SM);
 for(const k of DATA)for(const r of SM[k]||[]){const d={...strip(r),sample:true};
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
 unsubs[key]=fb.fs.onSnapshot(q,s=>{parts[key]={col,docs:(s.docs||(s.exists()?[s]:[])).map(d=>gid?{...d.data(),id:d.id,gid}:{...d.data(),id:d.id})};rebuild(col);later()},
  err=>{console.warn('Could not load',key,err.code);delete unsubs[key];delete parts[key];rebuild(col);later();
   if(err.code==='permission-denied'&&tries<3)setTimeout(()=>{if(!gid||(subscribed[gid]&&key.startsWith(subscribed[gid])))listen(key,col,q,gid,tries+1)},1500*(tries+1))})}
function drop(prefix){for(const k of Object.keys(unsubs))if(k.startsWith(prefix)){try{unsubs[k]()}catch(e){}delete unsubs[k];const c=parts[k]?.col;delete parts[k];if(c)rebuild(c)}}
function stopAll(){drop('');dirMig=false;for(const k of Object.keys(subscribed))delete subscribed[k];watched.clear();myRoles={};for(const k of [...DATA,...OTHER])raw[k]=[];cur=null;me={id:null,name:'',email:'',lead:false,as:null}}
function subscribeGroup(gid){
 const real=me.lead?'leadership':myRoles[gid]?.role,mid=myRoles[gid]?.memberId||'',key=`g:${gid}:${real}:${mid}:`;
 if(subscribed[gid]===key)return;drop('g:'+gid+':');subscribed[gid]=key;if(!real)return;
 const F=fb.fs,c=n=>F.collection(fb.db,'groups',gid,n),L=(n,q,tag='')=>listen(key+n+tag,n,q||c(n),gid);
 // Daily prayer check-ins: leadership and the overseer see everyone's; everyone else sees only their own.
 const myPray=()=>{L('praydays',F.doc(fb.db,'groups',gid,'praydays',me.id),':mine');if(mid)L('memo',F.doc(fb.db,'groups',gid,'memo',mid),':mine')};
 if(['leadership','overseer'].includes(real)){for(const n of [...DATA,'roles','invites'])L(n);memoMigrate(gid);return}
 if(real==='mentor'){for(const n of [...DATA,'roles','invites'])if(n!=='praydays'&&n!=='memo')L(n);myPray();return}
 for(const n of ['members','weekly','library','verses','plan'])L(n);myPray();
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
// Everyone except leadership finds their groups through their own directory entries.
function watchDir(){
 const F=fb.fs,docs={};let legacy=false;
 const sync=()=>{raw.groups=Object.values(docs);onGroups();later()};
 // Older rules allowed listing every group; fall back to that until the new rules and directory are in place.
 const tryLegacy=()=>{if(legacy)return;legacy=true;unsubs['x:groups']=F.onSnapshot(F.collection(fb.db,'groups'),s=>{if(Object.keys(docs).length)return;raw.groups=s.docs.map(d=>({...d.data(),id:d.id}));onGroups();later()},()=>{})};
 unsubs['x:dir']=F.onSnapshot(F.collection(fb.db,'memberships',me.email,'groups'),s=>{
  const ids=new Set(s.docs.map(d=>d.id));
  for(const k of Object.keys(unsubs))if(k.startsWith('x:gdoc:')&&!ids.has(k.slice(7))){try{unsubs[k]()}catch(e){}delete unsubs[k];delete docs[k.slice(7)]}
  for(const gid of ids)if(!unsubs['x:gdoc:'+gid])unsubs['x:gdoc:'+gid]=F.onSnapshot(F.doc(fb.db,'groups',gid),d=>{if(d.exists())docs[gid]={...d.data(),id:gid};else delete docs[gid];sync()},()=>{delete unsubs['x:gdoc:'+gid];delete docs[gid];sync()});
  if(!ids.size){sync();tryLegacy()}
 },()=>tryLegacy());
}
// One-time: add directory entries for everyone already in a group or invited, from before the directory existed.
let dirMig=false;
async function dirMigrate(){if(dirMig)return;dirMig=true;const k='lgc-dir1-'+me.id;try{if(localStorage.getItem(k))return}catch(e){}
 const F=fb.fs;try{for(const g of [...raw.groups]){const [r,i]=await Promise.all([F.getDocs(F.collection(fb.db,'groups',g.id,'roles')),F.getDocs(F.collection(fb.db,'groups',g.id,'invites'))]);
  const b=F.writeBatch(fb.db);let n=0;for(const d of [...r.docs,...i.docs]){const em=String(d.data().email||'').toLowerCase();if(em){b.set(dirRef(em,g.id),{gid:g.id,at:new Date().toISOString()});n++}}if(n)await b.commit()}
  try{localStorage.setItem(k,'1')}catch(e){}}catch(e){console.warn('directory update',e.code)}}
async function startSession(u){
 const F=fb.fs;me={id:u.uid,name:u.displayName||(u.email||'').split('@')[0],email:(u.email||'').toLowerCase(),lead:false,as:null};
 const aref=F.doc(fb.db,'admins',me.id);
 try{const a=await F.getDoc(aref);if(a.exists())me.lead=true;
  else if(u.emailVerified){try{await F.setDoc(aref,{email:me.email,name:me.name,since:today()});me.lead=true;F.deleteDoc(F.doc(fb.db,'leadershipInvites',me.email)).catch(()=>{})}catch(e){}}}
 catch(e){mode='error';ui.aerr=e?.code==='unavailable'?'Check your internet connection.':'The database refused to open ('+(e?.code||e?.message)+'). Make sure Firestore is created and the security rules are published.';render();return}
 mode='live';
 if(me.lead){listen('x:admins','admins',F.collection(fb.db,'admins'));listen('x:linvites','linvites',F.collection(fb.db,'leadershipInvites'))}
 if(me.lead)unsubs['x:groups']=F.onSnapshot(F.collection(fb.db,'groups'),s=>{raw.groups=s.docs.map(d=>({...d.data(),id:d.id}));onGroups();later();dirMigrate()},err=>toast('Could not load groups: '+err.code,5000));
 else watchDir();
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

function route(){const h=location.hash.slice(1);view=(R[h]&&(!['overview','reports'].includes(h)||isLead()))?h:'home';render();window.scrollTo(0,0);$('#nav [aria-current]')?.scrollIntoView({block:'nearest',inline:'center'})}
addEventListener('hashchange',route);
function demoPD(){let seed=7;const rnd=()=>(seed=(seed*9301+49297)%233280)/233280;
 return SAMPLE.members.filter(m=>m.status!=='Inactive'&&rnd()<.85).map(m=>{const r=.45+rnd()*.5,days=[];for(let i=0;i<21;i++)if(rnd()<r)days.push(addDays(today(),-i));return{id:'demo-'+m.id,gid:m.gid,memberId:m.id,name:m.name,days:days.sort()}})}
function demoPlan(){const out=[],month=today().slice(0,7);for(const g of SAMPLE.groups){const ms=SAMPLE.members.filter(m=>m.gid===g.id).map(m=>m.id);let i=0;const nx=()=>ms[(i++)%ms.length];
 const wd=DAYS.indexOf(g.day),d=pd(month+'-01'),ds=[];while(ymd(d).slice(0,7)===month){if(d.getDay()===wd)ds.push(ymd(d));d.setDate(d.getDate()+1)}
 const weeks={};for(const dt of ds){weeks[dt]={welcome:nx(),ice:nx(),worship:nx(),study:nx(),prayreq:nx(),offering:nx()}}
 out.push({id:'assign-'+month,gid:g.id,kind:'assign',month,all:{host:ms[2]||ms[0]},weeks});
 const fw={};ds.forEach((dt,k)=>{if(k%2===0)fw[dt]={dish1:nx(),dish2:nx(),dessert:nx()}});
 out.push({id:'food-'+month,gid:g.id,kind:'food',month,all:{paper:nx(),drinks:nx()},weeks:fw})}return out}
function demo(){mode='preview';me={id:'demo',name:'',email:'',lead:true,as:null};for(const k of [...DATA,...OTHER])raw[k]=(SAMPLE[k]||[]).map(x=>({...x}));raw.praydays=demoPD();raw.plan=demoPlan();legacyToMemo(raw);derive();route()}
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
