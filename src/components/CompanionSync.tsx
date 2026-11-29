import {useEffect,useState} from "react";
import {Check,ChevronDown,Sparkles,X} from "lucide-react";
import CompanionPortrait from "./CompanionPortrait";
import "./CompanionSync.css";
const KEY="aeris-asteria-companion-v1";
const list=[
{id:"auren",name:"Auren",title:"The Strategist",trait:"Calm · analytical · dependable",colors:["#a78bfa","#4f46e5"],glyph:"A"},
{id:"kaien",name:"Kaien",title:"The Guardian",trait:"Loyal · composed · protective",colors:["#67e8f9","#2563eb"],glyph:"K"},
{id:"lucan",name:"Lucan",title:"The Creator",trait:"Curious · imaginative · expressive",colors:["#f0abfc","#9333ea"],glyph:"L"},
{id:"zayden",name:"Zayden",title:"The Catalyst",trait:"Bold · energetic · action-oriented",colors:["#fb7185","#be123c"],glyph:"Z"},
{id:"renji",name:"Renji",title:"The Sage",trait:"Thoughtful · patient · insightful",colors:["#86efac","#0f766e"],glyph:"R"},
{id:"xavian",name:"Xavian",title:"The Visionary",trait:"Ambitious · observant · future-focused",colors:["#fcd34d","#c2410c"],glyph:"X"},
{id:"mira",name:"Mira",title:"The Wellbeing Guide",trait:"Empathetic · grounding · encouraging",colors:["#f9a8d4","#be185d"],glyph:"M"},
{id:"elara",name:"Elara",title:"The Researcher",trait:"Curious · evidence-led · precise",colors:["#93c5fd","#1d4ed8"],glyph:"E"},
{id:"soren",name:"Soren",title:"The Analyst",trait:"Strategic · quantitative · prudent",colors:["#6ee7b7","#047857"],glyph:"S"},
{id:"thalia",name:"Thalia",title:"The Diplomat",trait:"Articulate · tactful · collaborative",colors:["#fda4af","#be123c"],glyph:"T"},
{id:"orion",name:"Orion",title:"The Technologist",trait:"Inventive · systematic · future-ready",colors:["#67e8f9","#0369a1"],glyph:"O"},
{id:"nyra",name:"Nyra",title:"The Archivist",trait:"Organised · attentive · detail-minded",colors:["#c4b5fd","#6d28d9"],glyph:"N"}
] as const;
const read=()=>{try{const id=localStorage.getItem(KEY);return list.some(x=>x.id===id)?id!:"auren"}catch{return"auren"}};
export default function CompanionSync(){const[id,setId]=useState(read),[open,setOpen]=useState(false);const active=list.find(x=>x.id===id)||list[0];
useEffect(()=>{const storage=(e:StorageEvent)=>{if(e.key===KEY&&e.newValue&&list.some(x=>x.id===e.newValue))setId(e.newValue)};const local=(e:Event)=>{const next=(e as CustomEvent<string>).detail;if(list.some(x=>x.id===next))setId(next)};window.addEventListener("storage",storage);window.addEventListener("aeris-companion-change",local);let channel:BroadcastChannel|undefined;try{channel=new BroadcastChannel("aeris-asteria-sync");channel.onmessage=e=>{if(e.data?.type==="companion"&&list.some(x=>x.id===e.data.id))setId(e.data.id)}}catch{}return()=>{window.removeEventListener("storage",storage);window.removeEventListener("aeris-companion-change",local);channel?.close()}},[]);
const choose=(next:string)=>{setId(next);try{localStorage.setItem(KEY,next);window.dispatchEvent(new CustomEvent("aeris-companion-change",{detail:next}));const channel=new BroadcastChannel("aeris-asteria-sync");channel.postMessage({type:"companion",id:next});channel.close()}catch{}setOpen(false)};
return <><section className="asteria-shared-companion"><div className="asc-label"><Sparkles size={13}/> SHARED COMPANION <span>ASTERIA × AERIS</span></div><div className="asc-current"><CompanionPortrait id={active.id} colors={[...active.colors] as [string,string]} className="asc-avatar"/><div><b>{active.name}</b><small>{active.title}</small></div><button onClick={()=>setOpen(true)}>CHANGE <ChevronDown size={12}/></button></div><p>Your companion selection is shared with AERIS on this browser.</p></section>
{open&&<div className="asc-backdrop" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)setOpen(false)}}><section className="asc-dialog" role="dialog" aria-modal="true" aria-labelledby="asc-title"><header><div><small>YOUR SHARED COMPANION · 12 SPECIALISTS</small><h2 id="asc-title">Choose your constant.</h2></div><button aria-label="Close" onClick={()=>setOpen(false)}><X size={18}/></button></header><p className="asc-desc">Choose the personality that fits the work ahead. Your selection follows you between ASTERIA and AERIS in this browser.</p><div className="asc-grid">{list.map(c=><button key={c.id} className={id===c.id?"asc-option selected":"asc-option"} onClick={()=>choose(c.id)}><CompanionPortrait id={c.id} colors={[...c.colors] as [string,string]} className="asc-portrait"/><b>{c.name}</b><small>{c.title}</small><span className="asc-trait">{c.trait}</span><em>{id===c.id?<><Check size={11}/> SELECTED</>:"SELECT"}</em></button>)}</div><footer>Same-browser sync · Cross-device sync requires an account</footer></section></div>}</>}