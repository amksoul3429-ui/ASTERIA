import {CalendarDays,Ellipsis,Home,Sparkles,Target} from 'lucide-react';
import type {Page} from '../core/navigation';
type Props={page:Page;onNavigate:(page:Page)=>void;onMore:()=>void;onGuide:()=>void};
export default function MobileDock({page,onNavigate,onMore,onGuide}:Props){
 const items:[string,Page,any][]=[['Home','Overview',Home],['Missions','Missions',Target],['Planner','Planner',CalendarDays]];
 return <nav className="asteria-mobile-dock" aria-label="Mobile navigation">
  {items.slice(0,2).map(([label,target,Icon])=><button key={target} className={page===target?'active':''} aria-current={page===target?'page':undefined} onClick={()=>onNavigate(target)}><Icon size={19}/><span>{label}</span></button>)}
  <button className="dock-guide" onClick={onGuide} aria-label="Open ASTERIA companion"><span><Sparkles size={22}/></span><small>ASTERIA</small></button>
  <button className={page==='Planner'?'active':''} aria-current={page==='Planner'?'page':undefined} onClick={()=>onNavigate('Planner')}><CalendarDays size={19}/><span>Planner</span></button>
  <button onClick={onMore} aria-label="Open all ASTERIA modules"><Ellipsis size={20}/><span>Modules</span></button>
 </nav>;
}
