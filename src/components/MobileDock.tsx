import {BookOpen,Compass,Ellipsis,Home,Sparkles,Target} from 'lucide-react';
import type {Page} from '../core/navigation';
type Props={page:Page;onNavigate:(page:Page)=>void;onMore:()=>void;onGuide:()=>void};
export default function MobileDock({page,onNavigate,onMore,onGuide}:Props){
 const items:[string,Page,any][]=[['Home','Overview',Home],['Missions','Missions',Target],['Knowledge','Knowledge',BookOpen]];
 return <nav className="asteria-mobile-dock" aria-label="Mobile navigation">
  {items.slice(0,2).map(([label,target,Icon])=><button key={target} className={page===target?'active':''} aria-current={page===target?'page':undefined} onClick={()=>onNavigate(target)}><Icon size={19}/><span>{label}</span></button>)}
  <button className="dock-guide" onClick={onGuide} aria-label="Open ASTERIA companion"><span><Sparkles size={22}/></span><small>GUIDE</small></button>
  <button className={page==='Knowledge'?'active':''} aria-current={page==='Knowledge'?'page':undefined} onClick={()=>onNavigate('Knowledge')}><BookOpen size={19}/><span>Knowledge</span></button>
  <button onClick={onMore} aria-label="More ASTERIA modules"><Ellipsis size={20}/><span>More</span></button>
 </nav>;
}
