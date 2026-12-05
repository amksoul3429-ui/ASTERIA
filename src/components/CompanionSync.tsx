import {useEffect,useState} from "react";
import {Check,ChevronDown,Sparkles,X} from "lucide-react";
import CompanionPortrait from "./CompanionPortrait";
import "./CompanionSync.css";
const KEY="asteria-companion-v1";
const list=[
{id:"auren",name:"Auren",title:"The Strategist",trait:"Calm · analytical · dependable",colors:["#a78bfa","#4f46e5"]},
{id:"kaien",name:"Kaien",title:"The Guardian",trait:"Loyal · composed · protective",colors:["#67e8f9","#2563eb"]},
{id:"lucan",name:"Lucan",title:"The Creator",trait:"Curious · imaginative · expressive",colors:["#f0abfc","#9333ea"]},
{id:"zayden",name:"Zayden",title:"The Catalyst",trait:"Bold · energetic · action-oriented",colors:["#fb7185","#be123c"]},
{id:"renji",name:"Renji",title:"The Sage",trait:"Thoughtful · patient · insightful",colors:["#86efac","#0f766e"]},
{id:"xavian",name:"Xavian",title:"The Visionary",trait:"Ambitious · observant · future-focused",colors:["#fcd34d","#c2410c"]},
{id:"mira",name:"Mira",title:"The Wellbeing Guide",trait:"Empathetic · grounding · encouraging",colors:["#f9a8d4","#be185d"]},
{id:"elara",name:"Elara",title:"The Researcher",trait:"Curious · evidence-led · precise",colors:["#93c5fd","#1d4ed8"]},
{id:"soren",name:"Soren",title:"The Analyst",trait:"Strategic · quantitative · prudent",colors:["#6ee7b7","#047857"]},
{id:"thalia",name:"Thalia",title:"The Diplomat",trait:"Articulate · tactful · collaborative",colors:["#fda4af","#be123c"]},
{id:"orion",name:"Orion",title:"The Technologist",trait:"Inventive · systematic · future-ready",colors:["#67e8f9","#0369a1"]},
{id:"nyra",name:"Nyra",title:"The Archivist",trait:"Organised · attentive · detail-minded",colors:["#c4b5fd","#6d28d9"]}
] as const;
const read=()=>{try{const id=localStorage.getItem(KEY);return list.some(x=>x.id===id)?id!:"auren"}catch{return"auren"}};
export default function CompanionSync(){
 const[id,setId]=useState(read),[open,setOpen]=useState(false),active=list.find(x=>x.id===id)||list[0];
 useEffect(()=>{const storage=(e:StorageEvent)=>{if(e.key===KEY&&e.newValue&&list.some(x=>x.id===e.newValue))setId(e.newValue)};const local=(e:Event)=>{const next=(e as CustomEvent<string>).detail;if(list.some(x=>x.id===next))setId(next)};window.addEventListener("storage",storage);window.addEventListener("asteria-companion-change",local);let channel:BroadcastChannel|undefined;try{channel=new BroadcastChannel("asteria-companion-sync");channel.onmessage=e=>{if(e.data?.type==="companion"&&list.some(x=>x.id===e.data.id))setId(e.data.id)}}catch{}return()=>{window.removeEventListener("storage",storage);window.removeEventListener("asteria-companion-change",local);channel?.close()}},[]);
 useEffect(()=>{if(!open)return;const previous=document.activeElement as HTMLElement|null,dialog=document.querySelector<HTMLElement>(".asc-dialog");dialog?.querySelector<HTMLElement>("button")?.focus();const keydown=(event:KeyboardEvent)=>{if(event.key==="Escape"){event.preventDefault();setOpen(false);return}if(event.key!=="Tab"||!dialog)return;const f=Array.from(dialog.querySelectorAll<HTMLElement>('button:not([disabled]),[tabindex]:not([tabindex="-1"])'));if(!f.length)return;const first=f[0],last=f[f.length-1];if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}};window.addEventListener("keydown",keydown);return()=>{window.removeEventListener("keydown",keydown);previous?.focus()}},[open]);
 const choose=(next:string)=>{setId(next);try{localStorage.setItem(KEY,next);window.dispatchEvent(new CustomEvent("asteria-companion-change",{detail:next}));const channel=new BroadcastChannel("asteria-companion-sync");channel.postMessage({type:"companion",id:next});channel.close()}catch{}setOpen(false)};
 return <><section className="asteria-shared-companion"><div className="asc-label"><Sparkles size={13}/> YOUR COMPANION <span>ASTERIA</span></div><div className="asc-current"><CompanionPortrait id={active.id}  className="asc-avatar"/><div className="asc-current-copy"><b>{active.name}</b><small>{active.title}</small></div><button type="button" onClick={()=>setOpen(true)}>CHANGE <ChevronDown size={12}/></button></div><p>Your companion belongs to your ASTERIA workspace.</p></section>
 {open&&<div className="asc-backdrop" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)setOpen(false)}}><section className="asc-dialog" role="dialog" aria-modal="true" aria-labelledby="asc-title"><header><div><small>YOUR YOUR COMPANION · 12 SPECIALISTS</small><h2 id="asc-title">Choose your constant.</h2></div><button type="button" aria-label="Close companion selector" onClick={()=>setOpen(false)}><X size={18}/></button></header><p className="asc-desc">Choose the guide that fits the work ahead. Your selection is saved in this ASTERIA workspace.</p><div className="asc-grid">{list.map(c=><button type="button" key={c.id} className={id===c.id?"asc-option selected":"asc-option"} aria-pressed={id===c.id} onClick={()=>choose(c.id)}><CompanionPortrait id={c.id} colors={[...c.colors] as [string,string]} className="asc-portrait"/><b>{c.name}</b><small>{c.title}</small><span className="asc-trait">{c.trait}</span><em>{id===c.id?<><Check size={11}/> SELECTED</>:"SELECT"}</em></button>)}</div><footer>Saved in this browser · Export your data in Settings</footer></section></div>}</>;
}