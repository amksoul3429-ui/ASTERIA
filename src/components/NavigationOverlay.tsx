import {Activity,BookOpen,CalendarDays,ChevronRight,Compass,Edit3,Flame,LayoutDashboard,Settings,Target,Trophy,Video as VideoIcon,BrainCircuit,X} from 'lucide-react';
import {getLevel} from '../core/system';
import {labels,type Page,sections} from '../core/navigation';

type Props={page:Page;xp:number;onNavigate:(page:Page)=>void;onClose:()=>void};
const icons:Record<Page,typeof Compass>={Explore:Compass,Overview:LayoutDashboard,Missions:Target,Planner:CalendarDays,'Dream Life':Compass,Evolution:Activity,Knowledge:BookOpen,Tutor:BrainCircuit,Videos:VideoIcon,Rewards:Trophy,Journal:Edit3,Reports:Flame,Settings};
export default function NavigationOverlay({page,xp,onNavigate,onClose}:Props){
 return <div className="navigation-layer" onClick={onClose}>
  <aside id="asteria-navigation-dialog" role="dialog" aria-modal="true" aria-label="ASTERIA navigation" className="navigation-panel" onClick={event=>event.stopPropagation()}>
   <div className="navigation-heading">
    <a className="navigation-brand" href="#main-content" onClick={onClose}><span><img src="./asteria-mark.svg" alt=""/></span><span><b>ASTERIA</b><small>PERSONAL SYSTEM</small></span></a>
    <button className="navigation-close" aria-label="Close navigation" onClick={onClose}><X size={22}/></button>
   </div>
   <div className="navigation-operator"><b>ASTERIA Operator</b><small>Level {getLevel(xp)} · {xp} XP</small></div>
   <nav className="navigation-items" aria-label="Workspace navigation">
    {sections.map(item=>{const Icon=icons[item];return <button key={item} className={'navigation-item '+(page===item?'active':'')} aria-current={page===item?'page':undefined} onClick={()=>{onNavigate(item);onClose()}}><Icon className="navigation-item-icon" size={19}/><span>{labels[item]}</span>{page===item&&<ChevronRight className="navigation-item-current" size={17}/>}</button>})}
   </nav>
   <div className="navigation-footer"><span/> ASTERIA · LOCAL SYSTEM</div>
  </aside>
 </div>;
}
