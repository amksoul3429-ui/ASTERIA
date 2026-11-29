import {useMemo,useState} from "react";
import {ArrowUpRight,BookOpen,BrainCircuit,CalendarClock,CheckCircle2,Clock3,MessageCircle,Send,Settings2,Sparkles,Target} from "lucide-react";
import type {Data} from "../core/appData";
import {normalizeKnowledgeCourse} from "../core/knowledge";
import {buildStudySession,learnerProfile,localTutorReply,recommendLearning} from "../core/adaptiveLearning";
import "./LearningTutor.css";
type Message={role:"assistant"|"user";content:string};
type Props={data:Data;onNavigate:(page:"Knowledge"|"Planner")=>void};
export default function LearningTutor({data,onNavigate}:Props){
 const courses=useMemo(()=>data.knowledge.map(normalizeKnowledgeCourse).filter(Boolean),[data.knowledge]);
 const profile=useMemo(()=>learnerProfile(courses),[courses]);
 const recommendations=useMemo(()=>recommendLearning(courses),[courses]);
 const [minutes,setMinutes]=useState(30),[selectedCourse,setSelectedCourse]=useState(""),[selectedLesson,setSelectedLesson]=useState("");
 const [messages,setMessages]=useState<Message[]>([{role:"assistant",content:"Welcome to your learning studio. I can help you plan a focused session, reason through a concept, or practise retrieval. Choose a lesson for contextual guidance, or start with your own question."}]);
 const [draft,setDraft]=useState(""),[busy,setBusy]=useState(false),[endpoint,setEndpoint]=useState(""),[accessToken,setAccessToken]=useState(""),[showSettings,setShowSettings]=useState(false),[connection,setConnection]=useState("local");
 const course=courses.find(c=>c?.id===selectedCourse),lesson=course?.lessons.find(l=>l.id===selectedLesson);
 const session=useMemo(()=>buildStudySession(courses,minutes),[courses,minutes]);
 const submit=async(text=draft)=>{
  const prompt=text.trim();if(!prompt||busy)return;
  const next=[...messages,{role:"user" as const,content:prompt}];setMessages(next);setDraft("");setBusy(true);
  try{
   let reply="";
   if(endpoint.trim()){
    const response=await fetch(endpoint.trim(),{method:"POST",headers:{"content-type":"application/json",...(accessToken?{"Authorization":"Bearer "+accessToken}:{})},body:JSON.stringify({messages:next.slice(-12),context:{product:"ASTERIA",course:course?{title:course.title,subject:course.subject,level:course.level}:null,lesson:lesson?{title:lesson.title,summary:lesson.summary,objectives:lesson.objectives,content:lesson.content.slice(0,6000)}:null,learner:{masteryPercent:profile.masteryPercent,assessmentAccuracy:profile.assessmentAccuracy}}})});
    const payload=await response.json();if(!response.ok)throw new Error(payload.error||"Tutor service returned "+response.status);
    reply=typeof payload.reply==="string"?payload.reply:typeof payload.response==="string"?payload.response:"";
    if(!reply)throw new Error("Tutor service returned no reply.");setConnection("connected");
   }else reply=localTutorReply(prompt,course,lesson);
   setMessages(current=>[...current,{role:"assistant",content:reply}]);
  }catch(error){setConnection("error");setMessages(current=>[...current,{role:"assistant",content:"I couldn’t reach the configured tutor service: "+(error instanceof Error?error.message:"unknown error")+". Check the endpoint settings or continue with local study guidance."}]);}
  finally{setBusy(false);}
 };
 const testConnection=async()=>{
  if(!endpoint.trim()){setConnection("local");return;}setConnection("checking");
  try{const response=await fetch(endpoint.trim(),{method:"POST",headers:{"content-type":"application/json",...(accessToken?{"Authorization":"Bearer "+accessToken}:{})},body:JSON.stringify({messages:[{role:"user",content:"Reply with exactly: ASTERIA tutor connection successful."}],context:{product:"ASTERIA",connectionTest:true}})});const body=await response.json();if(!response.ok||!(body.reply||body.response))throw new Error();setConnection("connected");}catch{setConnection("error");}
 };
 const startSession=()=>{
  const lines=session.items.map((item,i)=>(i+1)+". "+item.kind.toUpperCase()+": "+item.lessonTitle+" · "+item.minutes+" min — "+item.reason);
  setMessages(current=>[...current,{role:"assistant",content:session.empty?"Your learning library has no unlocked unfinished lessons or due reviews yet. Add or unlock a course in Knowledge Library to build a personalised session.":"Your "+session.plannedMinutes+"-minute adaptive session is ready:\n\n"+lines.join("\n")+"\n\n"+session.focus+". After each item, explain the idea from memory and check the gaps."}]);
 };
 return <div className="lt-page">
  <header className="lt-hero"><div><span className="lt-eyebrow"><Sparkles size={13}/> ASTERIA LEARNING INTELLIGENCE</span><h1>Learn with intention.<br/><em>Master with evidence.</em></h1><p>An adaptive study space using your course progress, assessment history and revision schedule to recommend the next useful step.</p></div><div className="lt-hero-orbit"><BrainCircuit size={44}/><span>✧</span></div></header>
  <section className="lt-profile"><div className="lt-profile-head"><div><span className="lt-eyebrow">LEARNER MODEL</span><h2>Your learning profile</h2></div><span className={"lt-confidence "+profile.confidence}>{profile.confidence} signal</span></div>
   <div className="lt-metrics"><article><b>{profile.masteryPercent}%</b><small>Mastery signal</small></article><article><b>{profile.assessmentAccuracy}%</b><small>Assessment accuracy</small></article><article><b>{profile.dueReviews}</b><small>Reviews due</small></article><article><b>{profile.completedLessons}/{profile.lessons}</b><small>Lessons completed</small></article></div>
   <div className="lt-profile-notes"><span><CheckCircle2 size={14}/> Strengths: {profile.strongestSubjects.join(", ")||"Not enough evidence yet"}</span><span><Target size={14}/> Focus areas: {profile.needsAttention.join(", ")||"No flagged weak areas"}</span><small>Calculated locally from saved learning records. This is a guidance signal, not a formal cognitive assessment.</small></div>
  </section>
  <div className="lt-grid">
   <section className="lt-panel"><div className="lt-panel-title"><div><span className="lt-eyebrow">ADAPTIVE SESSION</span><h2>Build your next study block</h2></div><CalendarClock size={19}/></div><p className="lt-muted">Choose your available time. ASTERIA prioritises due reviews, then unfinished lessons that fit.</p>
    <div className="lt-time-options">{[15,30,45,60,90].map(n=><button key={n} className={minutes===n?"selected":""} onClick={()=>setMinutes(n)}>{n} min</button>)}</div>
    <div className="lt-session-summary"><div><small>PLANNED</small><b>{session.plannedMinutes} min</b></div><div><small>ACTIVITIES</small><b>{session.items.length}</b></div><div><small>REMAINING</small><b>{session.remainingMinutes} min</b></div></div>
    <div className="lt-recommendations">{recommendations.slice(0,4).map(item=><div className="lt-recommendation" key={item.lessonId}><span className={"lt-kind "+item.kind}>{item.kind==="review"?"REVIEW":item.kind==="continue"?"CONTINUE":"START"}</span><div><b>{item.lessonTitle}</b><small>{item.courseTitle} · {item.subject}</small><p>{item.reason}</p></div><span className="lt-duration"><Clock3 size={12}/>{item.minutes}m</span></div>)}{!recommendations.length&&<div className="lt-empty">No recommendations yet. Add an unlocked course in Knowledge Library.</div>}</div>
    <button className="lt-primary" onClick={startSession}><Sparkles size={15}/> Create adaptive session</button>
   </section>
   <section className="lt-panel lt-chat"><div className="lt-panel-title"><div><span className="lt-eyebrow">TUTOR STUDIO</span><h2>Ask. Explore. Practise.</h2></div><button className="lt-icon-button" onClick={()=>setShowSettings(v=>!v)} aria-label="Tutor connection settings"><Settings2 size={17}/></button></div>
    <div className="lt-tutor-status"><span className={connection==="connected"?"online":connection==="error"?"error":""}/>{connection==="connected"?"Remote tutor connected":connection==="checking"?"Testing tutor endpoint":connection==="error"?"Connection needs attention":"Local study guidance · Remote AI optional"}</div>
    {showSettings&&<div className="lt-settings"><label>Remote tutor endpoint<input value={endpoint} onChange={e=>{setEndpoint(e.target.value);setConnection("local")}} placeholder="https://your-secure-tutor.example/api/chat"/></label><label>Session access token (optional)<input type="password" autoComplete="off" value={accessToken} onChange={e=>setAccessToken(e.target.value)} placeholder="Held in memory only"/></label><button onClick={testConnection} disabled={connection==="checking"}>{connection==="checking"?"Testing…":"Test connection"}</button><small>Use a backend you control. Keep provider API keys on that server; this access token is not persisted and clears on reload.</small></div>}
    <div className="lt-context"><label><BookOpen size={13}/> Study context</label><select value={selectedCourse} onChange={e=>{setSelectedCourse(e.target.value);setSelectedLesson("");}}><option value="">General learning</option>{courses.map(c=>c&&<option key={c.id} value={c.id}>{c.title}</option>)}</select>{course&&<select value={selectedLesson} onChange={e=>setSelectedLesson(e.target.value)}><option value="">Whole course</option>{course.lessons.map(l=><option key={l.id} value={l.id}>{l.title}</option>)}</select>}</div>
    <div className="lt-messages" aria-live="polite">{messages.map((m,i)=><div className={"lt-message "+m.role} key={i}><span>{m.role==="assistant"?<BrainCircuit size={14}/>:<MessageCircle size={14}/>}</span><p>{m.content}</p></div>)}{busy&&<div className="lt-typing">ASTERIA is thinking…</div>}</div>
    <form className="lt-compose" onSubmit={e=>{e.preventDefault();void submit();}}><textarea value={draft} onChange={e=>setDraft(e.target.value)} placeholder="Ask about a concept, request a practice question…" rows={2}/><button type="submit" disabled={!draft.trim()||busy} aria-label="Send message"><Send size={16}/></button></form>
    <small className="lt-chat-foot">{endpoint?"Remote endpoint selected · verify provider and privacy terms":"Local guidance is rule-based, not a generative AI model."}</small>
   </section>
  </div>
  <div className="lt-footer"><span><BrainCircuit size={14}/> LEARNING INTELLIGENCE</span><button onClick={()=>onNavigate("Knowledge")}>Open Knowledge Library <ArrowUpRight size={14}/></button><button onClick={()=>onNavigate("Planner")}>Open Daily Planner <ArrowUpRight size={14}/></button></div>
 </div>;
}
