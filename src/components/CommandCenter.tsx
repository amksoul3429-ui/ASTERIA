import {ArrowUpRight,BookOpen,Check,CheckCircle2,Flame,Heart,Target,Trophy,Zap,Compass,GraduationCap,Video,Sparkles,NotebookPen,ChartNoAxesCombined,Wallet,CalendarDays} from 'lucide-react';
import type {Page} from '../core/navigation';

type Item={id:string;title:string;created:string;[key:string]:any};
type Data={missions:Item[];tasks:Item[];goals:Item[];knowledge:Item[];rewards:Item[];journal:Item[];xp:number;credits:number;evolution?:Item[]};
type Props={data:Data;level:number;xpIntoLevel:number;onOpen:(page:'Missions'|'Planner'|'Dream Life'|'Knowledge'|'Journal')=>void;onNavigate:(page:Page)=>void;onToggleTask:(id:string)=>void};
const dateKey=(date:Date)=>`${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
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
 {page:'Reports',title:'System Reports',description:'Review patterns and progress',icon:ChartNoAxesCombined,accent:'blue'},
 {page:'Explore',title:'Universal Explorer',description:'Explore the complete system',icon:Sparkles,accent:'teal'},
 {page:'Settings',title:'System Settings',description:'Personalise your workspace',icon:Wallet,accent:'rose'}
];
export default function CommandCenter({data,level,xpIntoLevel,onOpen,onNavigate,onToggleTask}:Props){
 const now=new Date(),today=dateKey(now),tasks=data.tasks.filter(t=>t.date===today),done=tasks.filter(t=>t.done).length;
 const active=data.missions.filter(m=>m.status==='Active'&&!m.done),completed=data.missions.filter(m=>m.done||m.status==='Completed').length;
 const progress=Math.min(100,Math.max(0,xpIntoLevel/5)),daily=tasks.length?Math.round(done/tasks.length*100):0;
 const learning=data.knowledge.filter(k=>k.done).length,goals=data.goals;
 const evolution=[{name:'Knowledge',value:clamp(data.knowledge.length?learning/data.knowledge.length*100:0),icon:BookOpen},{name:'Discipline',value:clamp(data.evolution?.length?data.evolution.length*8:0),icon:Flame},{name:'Health',value:clamp((data.evolution||[]).filter(x=>/health|fitness/i.test(x.category||x.title)).length*12),icon:Heart},{name:'Productivity',value:clamp(tasks.length?daily:0),icon:Zap}];
 const upcoming=[...data.missions.filter(m=>!m.done&&m.deadline&&m.deadline>=today).map(m=>({id:m.id,title:m.title,date:m.deadline,reward:m.xp||0,type:'MISSION'})),...goals.filter(g=>g.target&&g.target>=today).map(g=>({id:g.id,title:g.title,date:g.target,reward:0,type:'GOAL'}))].sort((a,b)=>a.date.localeCompare(b.date)).slice(0,3);
 const dayOffset=(date:string)=>Math.max(0,Math.round((new Date(date+'T00:00:00').getTime()-new Date(today+'T00:00:00').getTime())/86400000));
 const focus=tasks.find(t=>!t.done)||data.missions.find(m=>m.status==='Active'&&!m.done);
 const focusTitle=focus?.title||'Choose your next meaningful action';
 const focusSub=focus?(focus.category||'YOUR NEXT ACTION'):'Your system is ready. Select a mission, learning path or goal to begin.';
 const missions=(tasks.length?tasks:active).slice(0,3);
 return <div className="mythic-dashboard native-command-center">
  <div className="mythic-welcome"><div className="mythic-welcome-mark">✧</div><div><h1>Good {now.getHours()<12?'morning':now.getHours()<18?'afternoon':'evening'}, Explorer</h1><p>Dream bigger. Grow stronger. Achieve more.</p></div><span className="mythic-date">{prettyDate(now)}</span></div>
  <section className="mythic-hero" aria-label="Your path, your becoming"><img className="mythic-reference-art mythic-dark-art" src="/ASTERIA/assets/asteria-reference-hero-dark.webp" alt="Mystical mountain landscape with the words Your path, your becoming"/><img className="mythic-reference-art mythic-light-art" src="/ASTERIA/assets/asteria-reference-hero-light.webp" alt="Mystical landscape banner for the light theme"/></section>
  <section className="native-command-strip"><div><span>PERSONAL INTELLIGENCE SYSTEM</span><b>Your life, in one place.</b><small>One connected space for planning, learning, growth and long-term mastery.</small></div><div className="native-command-date"><CalendarDays size={16}/><span>{prettyDate(now)}</span></div></section>
  <section className="mythic-top-grid">
   <article className="mythic-panel mythic-xp"><div className="mythic-level-ring" style={{'--ring':progress+'%'} as any}><div><small>Level</small><strong>{String(level).padStart(2,'0')}</strong></div></div><div className="mythic-xp-copy"><b>XP Progress</b><strong>{data.xp.toLocaleString()} / {(Math.floor(data.xp/500)+1)*500} XP</strong><div className="mythic-progress"><i style={{width:progress+'%'}}/></div><small>✦ Next Level: {Math.max(0,500-xpIntoLevel)} XP</small></div></article>
   <article className="mythic-panel mythic-daily"><div className="mythic-panel-title">Daily Progress</div><div className="mythic-daily-content"><div className="mythic-daily-ring" style={{'--ring':daily+'%'} as any}><b>{daily}%</b></div><ul><li><CheckCircle2/> {done} of {tasks.length} actions completed</li><li><Target/> {active.length} active missions</li><li><BookOpen/> {learning} learning items completed</li></ul></div></article>
   <article className="mythic-panel mythic-focus"><div className="mythic-panel-title">Focus Today</div><div className="mythic-focus-content"><span className="mythic-focus-star">✦</span><div><b>{focusTitle}</b><p>{focusSub}</p><button onClick={()=>focus?onOpen('Planner'):onNavigate('Explore')}>Open Focus <ArrowUpRight size={13}/></button></div></div></article>
  </section>
  <section className="native-module-section"><div className="native-section-heading"><div><span>YOUR PERSONAL SYSTEM</span><h2>Explore your world</h2><p>Every area of your life, connected in one intelligent workspace.</p></div><button onClick={()=>onNavigate('Explore')}>Open Explorer <ArrowUpRight size={15}/></button></div><div className="native-module-grid">{modules.map(({page,title,description,icon:Icon,accent})=><button className="native-module-card" data-accent={accent} key={page} onClick={()=>onNavigate(page)}><span className="native-module-icon"><Icon size={20}/></span><span className="native-module-copy"><b>{title}</b><small>{description}</small></span><ArrowUpRight className="native-module-arrow" size={16}/></button>)}</div></section>
  <section className="mythic-bottom-grid">
   <article className="mythic-panel mythic-list-panel"><div className="mythic-section-title"><b>Today's Actions</b><button onClick={()=>onNavigate('Missions')}>Mission Control <ArrowUpRight size={13}/></button></div>{missions.length?missions.map((m,i)=><button type="button" className="mythic-mission-row" key={m.id} onClick={()=>tasks.length&&onToggleTask(m.id)}><span className="mythic-mission-icon">{m.done?<Check size={12}/>:i===0?'✦':i===1?'▣':'♡'}</span><span>{m.title}</span><b>{tasks.length?(m.done?'DONE':'TODAY'):('+'+(m.xp||0)+' XP')}</b></button>):<div className="mythic-empty"><span>✧</span><p>Your next action begins with a mission.</p><button onClick={()=>onOpen('Missions')}>Create a mission</button></div>}</article>
   <article className="mythic-panel mythic-evolution"><div className="mythic-section-title"><b>Personal Evolution</b><button onClick={()=>onNavigate('Evolution')}>View Details <ArrowUpRight size={13}/></button></div>{evolution.map(({name,value,icon:Icon})=><div className="mythic-evolution-row" key={name}><Icon/><span>{name}</span><div><i style={{width:value+'%'}}/></div><b>{value}%</b></div>)}</article>
   <article className="mythic-panel mythic-milestones"><div className="mythic-section-title"><b>Upcoming Milestones</b><button onClick={()=>onNavigate('Dream Life')}>View All <ArrowUpRight size={13}/></button></div>{upcoming.length?upcoming.map((m,i)=><div className="mythic-milestone-row" key={m.id}><span>{i===0?'✦':i===1?'▣':'♜'}</span><b>{m.title}</b><strong>{m.reward?m.reward.toLocaleString()+' XP':dayOffset(m.date)===0?'TODAY':dayOffset(m.date)+' DAYS'}</strong></div>):<div className="mythic-empty"><span>✧</span><p>Your next milestone is waiting.</p><button onClick={()=>onOpen('Missions')}>Set a milestone</button></div>}</article>
  </section>
  <section className="mythic-lower-row"><div><span><Target/> {active.length} active missions</span><span><Check/> {done}/{tasks.length} actions complete today</span><span><Trophy/> {completed} missions completed</span></div><button onClick={()=>onOpen('Planner')}>Open daily planner <ArrowUpRight size={13}/></button></section>
 </div>;
}
