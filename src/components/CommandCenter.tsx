import {ArrowUpRight,BookOpen,Check,CheckCircle2,Flame,Heart,Target,Trophy,Zap,Compass,GraduationCap,Video,Sparkles,NotebookPen,BarChart3,Wallet} from 'lucide-react';
import type {Page} from '../core/navigation';
import {normalizeEvolution,habitWeeklyCount,type Habit} from '../core/evolution';
type Item={id:string;title:string;created:string;[key:string]:any};
type Data={missions:Item[];tasks:Item[];goals:Item[];knowledge:Item[];rewards:Item[];journal:Item[];xp:number;credits:number;evolution?:Item[]};
type Props={data:Data;level:number;xpIntoLevel:number;onOpen:(page:'Missions'|'Planner'|'Dream Life'|'Knowledge'|'Journal')=>void;onNavigate:(page:Page)=>void;onToggleTask:(id:string)=>void};
const dateKey=(date:Date)=>date.getFullYear()+'-'+String(date.getMonth()+1).padStart(2,'0')+'-'+String(date.getDate()).padStart(2,'0');
const clamp=(value:number)=>Math.min(100,Math.max(0,Number(value)||0));
const prettyDate=(date:Date)=>new Intl.DateTimeFormat(undefined,{weekday:'long',day:'numeric',month:'long'}).format(date);
const modules:{page:Page;title:string;description:string;icon:any;accent:string}[]=[
 {page:'Dream Life',title:'Vision & Goals',description:'Shape your long-term direction',icon:Compass,accent:'gold'},
 {page:'Evolution',title:'Personal Evolution',description:'Track growth across life areas',icon:Flame,accent:'violet'},
 {page:'Knowledge',title:'Knowledge Library',description:'Build knowledge and mastery',icon:BookOpen,accent:'blue'},
 {page:'Tutor',title:'Learning Intelligence',description:'Structured learning pathways',icon:GraduationCap,accent:'teal'},
 {page:'Videos',title:'Video Learning Studio',description:'Learn through curated videos',icon:Video,accent:'rose'},
 {page:'Rewards',title:'Rewards & Achievements',description:'XP, credits and milestones',icon:Trophy,accent:'gold'},
 {page:'Journal',title:'Personal Journal',description:'Capture thoughts and reflections',icon:NotebookPen,accent:'violet'},
 {page:'Reports',title:'System Reports',description:'Review patterns and progress',icon:BarChart3,accent:'blue'},
 {page:'Explore',title:'Universal Explorer',description:'Explore the complete system',icon:Sparkles,accent:'teal'},
 {page:'Settings',title:'System Settings',description:'Personalise your workspace',icon:Wallet,accent:'rose'}
];
type ProgressSignal={name:string;value:number|null;icon:any};
const habitRate=(habits:Habit[],today:string):number|null=>{
 if(!habits.length)return null;
 const actual=habits.reduce((sum,habit)=>sum+Math.min(habit.targetPerWeek,habitWeeklyCount(habit,today))/Math.max(1,habit.targetPerWeek),0);
 return Math.round(actual/habits.length*100);
};
export default function CommandCenter({data,level,xpIntoLevel,onOpen,onNavigate,onToggleTask}:Props){
 const now=new Date(),today=dateKey(now);
 const tasks=(data.tasks||[]).filter(t=>t.date===today);
 const done=tasks.filter(t=>t.done).length;
 const active=(data.missions||[]).filter(m=>m.status==='Active'&&!m.done);
 const completed=(data.missions||[]).filter(m=>m.done||m.status==='Completed').length;
 const xpProgress=clamp(xpIntoLevel/5);
 const daily=tasks.length?Math.round(done/tasks.length*100):null;
 // Count completed lessons, not just completed course containers. Legacy one-record courses remain supported.
 const knowledgeTotals=(data.knowledge||[]).reduce((totals,course)=>{
  const lessons=Array.isArray(course.lessons)?course.lessons:[];
  if(lessons.length){
   totals.total+=lessons.length;
   totals.done+=lessons.filter((lesson:any)=>lesson.done===true).length;
  }else{
   totals.total+=1;
   if(course.done)totals.done+=1;
  }
  return totals;
 },{total:0,done:0});
 const learning=knowledgeTotals.done;
 const knowledgeRate=knowledgeTotals.total?Math.round(learning/knowledgeTotals.total*100):null;
 // Evolution signals only use recorded check-ins. Untracked areas display a dash rather than a fabricated zero.
 const habits=normalizeEvolution(data.evolution||[]).filter((record):record is Habit=>record.kind==='habit'&&record.active);
 const healthHabits=habits.filter(h=>/health|fitness/i.test(String(h.category)+' '+String(h.title)));
 const evolution:ProgressSignal[]=[
  {name:'Knowledge',value:knowledgeRate,icon:BookOpen},
  {name:'Discipline',value:habitRate(habits,today),icon:Flame},
  {name:'Health',value:habitRate(healthHabits,today),icon:Heart},
  {name:'Productivity',value:daily,icon:Zap}
 ];
 const upcoming=[
  ...(data.missions||[])
   .filter(m=>!m.done&&m.status!=='Completed'&&m.status!=='Archived'&&m.deadline&&m.deadline>=today)
   .map(m=>({id:m.id,title:m.title,date:m.deadline,type:'MISSION'})),
  ...(data.goals||[])
   .filter(g=>!g.done&&g.status!=='Completed'&&g.status!=='Archived'&&g.target&&g.target>=today)
   .map(g=>({id:g.id,title:g.title,date:g.target,type:'GOAL'}))
 ].sort((a,b)=>a.date.localeCompare(b.date)).slice(0,3);
 const dayOffset=(date:string)=>Math.max(0,Math.round((new Date(date+'T00:00:00').getTime()-new Date(today+'T00:00:00').getTime())/86400000));
 const focusTask=tasks.find(t=>!t.done);
 const focusMission=focusTask?undefined:active[0];
 const focus=focusTask||focusMission;
 const focusTitle=focus?.title||'Choose your next meaningful action';
 const focusSub=focus?(focus.category||'YOUR NEXT ACTION'):'Your system is ready. Select a mission, learning path or goal to begin.';
 const focusPage:Page=focusTask?'Planner':focusMission?'Missions':'Explore';
 const actions=tasks.length?tasks:active;
 const progressLabel=(value:number|null)=>value===null?'—':value+'%';
 return <div className="mythic-dashboard native-command-center">
  <div className="mythic-welcome"><div className="mythic-welcome-mark">✧</div><div><h1>Good {now.getHours()<12?'morning':now.getHours()<18?'afternoon':'evening'}, Explorer</h1><p>Dream bigger. Grow stronger. Achieve more.</p></div><span className="mythic-date">{prettyDate(now)}</span></div>
  <section className="mythic-hero" aria-label="Your path, your becoming"><img className="mythic-reference-art mythic-dark-art" src="/ASTERIA/assets/asteria-reference-hero-dark.webp" alt="A glowing compass before a mystical mountain city"/><img className="mythic-reference-art mythic-light-art" src="/ASTERIA/assets/asteria-reference-hero-light.svg" alt="A luminous lavender mountain city and compass — Your path, your becoming"/></section>
  <section className="native-command-strip"><div><span>PERSONAL INTELLIGENCE SYSTEM</span><b>Your life, in one place.</b><small>One connected space for planning, learning, growth and long-term mastery.</small></div></section>
  <section className="mythic-top-grid">
   <article className="mythic-panel mythic-xp"><div className="mythic-level-ring" style={{'--ring':xpProgress+'%'} as any}><div><small>Level</small><strong>{String(level).padStart(2,'0')}</strong></div></div><div className="mythic-xp-copy"><b>XP Progress</b><strong>{data.xp.toLocaleString()} / {(Math.floor(data.xp/500)+1)*500} XP</strong><div className="mythic-progress"><i style={{width:xpProgress+'%'}}/></div><small>✦ Next Level: {Math.max(0,500-xpIntoLevel)} XP</small></div></article>
   <article className="mythic-panel mythic-daily"><div className="mythic-panel-title">Daily Progress</div><div className="mythic-daily-content"><div className="mythic-daily-ring" style={{'--ring':(daily??0)+'%'} as any}><b>{progressLabel(daily)}</b></div><ul><li><CheckCircle2/> {tasks.length?(done+' of '+tasks.length+' actions completed'):'No actions scheduled today'}</li><li><Target/> {active.length} active missions</li><li><BookOpen/> {knowledgeTotals.total?(learning+' of '+knowledgeTotals.total+' learning items completed'):'No learning progress recorded yet'}</li></ul></div></article>
   <article className="mythic-panel mythic-focus"><div className="mythic-panel-title">Focus Today</div><div className="mythic-focus-content"><span className="mythic-focus-star">✦</span><div><b>{focusTitle}</b><p>{focusSub}</p><button type="button" onClick={()=>onNavigate(focusPage)}>Open Focus <ArrowUpRight size={13}/></button></div></div></article>
  </section>
  <section className="native-module-section"><div className="native-section-heading"><div><span>YOUR PERSONAL SYSTEM</span><h2>Explore your world</h2><p>Every area of your life, connected in one intelligent workspace.</p></div><button type="button" onClick={()=>onNavigate('Explore')}>Open Explorer <ArrowUpRight size={15}/></button></div><div className="native-module-grid">{modules.map(({page,title,description,icon:Icon,accent})=><button type="button" className="native-module-card" data-accent={accent} key={page} onClick={()=>onNavigate(page)}><span className="native-module-icon"><Icon size={20}/></span><span className="native-module-copy"><b>{title}</b><small>{description}</small></span><ArrowUpRight className="native-module-arrow" size={16}/></button>)}</div></section>
  <section className="mythic-bottom-grid">
   <article className="mythic-panel mythic-list-panel"><div className="mythic-section-title"><b>Today's Actions</b><button type="button" onClick={()=>onNavigate('Missions')}>Mission Control <ArrowUpRight size={13}/></button></div>{actions.length?actions.slice(0,3).map((m,i)=><button type="button" className="mythic-mission-row" key={m.id} onClick={()=>tasks.length?onToggleTask(m.id):onNavigate('Missions')} aria-label={tasks.length?(m.done?'Mark '+m.title+' incomplete':'Complete '+m.title):'Open mission '+m.title}><span className="mythic-mission-icon">{m.done?<Check size={12}/>:i===0?'✦':i===1?'▣':'♡'}</span><span>{m.title}</span><b>{tasks.length?(m.done?'DONE':'TODAY'):('+'+(m.xp||0)+' XP')}</b></button>):<div className="mythic-empty"><span>✧</span><p>Your next action begins with a mission.</p><button type="button" onClick={()=>onOpen('Missions')}>Create a mission</button></div>}</article>
   <article className="mythic-panel mythic-evolution"><div className="mythic-section-title"><b>Personal Evolution</b><button type="button" onClick={()=>onNavigate('Evolution')}>View Details <ArrowUpRight size={13}/></button></div>{evolution.map(({name,value,icon:Icon})=><div className={'mythic-evolution-row'+(value===null?' is-untracked':'')} key={name}><Icon/><span>{name}</span><div><i style={{width:(value??0)+'%'}}/></div><b>{progressLabel(value)}</b></div>)}</article>
   <article className="mythic-panel mythic-milestones"><div className="mythic-section-title"><b>Upcoming Milestones</b><button type="button" onClick={()=>onNavigate('Dream Life')}>View All <ArrowUpRight size={13}/></button></div>{upcoming.length?upcoming.map(m=><div className="mythic-milestone-row" key={m.type+':'+m.id}><span>{m.type==='MISSION'?'✦':'▣'}</span><b>{m.title}</b><strong>{dayOffset(m.date)===0?'TODAY':dayOffset(m.date)===1?'TOMORROW':dayOffset(m.date)+' DAYS'}</strong></div>):<div className="mythic-empty"><span>✧</span><p>Your next milestone is waiting.</p><button type="button" onClick={()=>onNavigate('Dream Life')}>Set a milestone</button></div>}</article>
  </section>
  <section className="mythic-lower-row"><div><span><Target/> {active.length} active missions</span><span><Check/> {done}/{tasks.length} actions complete today</span><span><Trophy/> {completed} missions completed</span></div><button type="button" onClick={()=>onOpen('Planner')}>Open daily planner <ArrowUpRight size={13}/></button></section>
 </div>;
}
