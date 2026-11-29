import React from "react";
type Props={id:string;colors:[string,string];className?:string};
const styles:Record<string,{female?:boolean;hair:string;accent?:string;glasses?:boolean}> = {
 auren:{hair:"M18 62 Q9 18 47 13 Q78 2 99 25 Q116 44 101 83 L92 67 Q90 40 72 35 Q55 51 34 43 L29 85 Z",accent:"M28 25 Q42 4 69 10"},
 kaien:{hair:"M22 55 Q17 17 49 16 Q79 5 96 31 L91 46 Q73 32 55 39 Q38 35 28 54 Z"},
 lucan:{hair:"M20 56 Q15 18 50 15 Q85 9 98 40 L88 48 Q79 34 68 34 Q52 48 39 43 L28 59 Z"},
 zayden:{hair:"M18 55 L12 31 L30 37 L29 14 L49 29 L62 8 L72 30 L94 17 L89 43 Q73 34 61 42 Q39 35 25 58 Z"},
 renji:{hair:"M17 61 Q7 23 42 13 Q76 2 99 31 Q107 50 96 80 L86 54 Q76 37 58 42 Q38 49 29 76 Z"},
 xavian:{hair:"M19 56 Q14 18 49 13 Q84 4 99 36 L88 47 Q74 24 59 33 Q42 28 28 56 Z",accent:"M36 17 L48 7 L62 16"},
 mira:{female:true,hair:"M18 58 Q6 13 48 9 Q87 3 103 37 Q115 67 99 111 L88 72 Q83 44 62 37 Q43 46 31 77 L23 112 Q9 86 18 58 Z"},
 elara:{female:true,hair:"M18 57 Q10 16 48 10 Q81 2 101 33 Q112 58 97 100 L90 66 Q78 37 61 39 Q40 42 29 76 L23 96 Z",accent:"M34 15 Q60 -2 79 14"},
 soren:{hair:"M21 53 Q16 18 49 15 Q80 8 98 35 L91 45 Q74 28 55 35 Q38 32 28 54 Z",glasses:true},
 thalia:{female:true,hair:"M17 57 Q7 12 49 8 Q91 5 103 43 Q111 78 97 110 L88 72 Q82 41 62 36 Q43 44 30 78 L23 108 Z",accent:"M75 15 Q94 8 101 27"},
 orion:{hair:"M19 54 Q14 20 47 15 Q77 7 98 31 L90 43 Q74 28 59 34 Q39 30 28 55 Z"},
 nyra:{female:true,hair:"M17 58 Q5 15 48 8 Q87 2 104 38 Q115 75 98 111 L89 72 Q82 42 63 36 Q41 43 29 79 L22 108 Z",accent:"M27 28 Q34 4 60 9"}
};
export default function CompanionPortrait({id,colors,className}:Props){
 const s=styles[id]||styles.auren; const [a,b]=colors;
 return <svg className={className||"companion-face"} viewBox="0 0 120 140" role="img" aria-label={id+" character portrait"} xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id={"bg-"+id} x1="0" y1="0" x2="1" y2="1"><stop stopColor={a}/><stop offset="1" stopColor={b}/></linearGradient><linearGradient id={"skin-"+id} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#ffe0cc"/><stop offset="1" stopColor="#c98778"/></linearGradient></defs>
  <rect width="120" height="140" rx="16" fill={"url(#bg-"+id+")"}/>
  <circle cx="60" cy="54" r="48" fill="#fff" opacity=".09"/><circle cx="60" cy="54" r="40" fill="none" stroke="#fff" opacity=".24"/>
  <path d="M13 140 Q18 105 42 101 L78 101 Q104 107 108 140Z" fill="#111b31" opacity=".92"/>
  <path d="M45 92 L75 92 L78 111 Q60 123 42 111Z" fill={"url(#skin-"+id+")"}/>
  <path d="M25 57 Q23 27 60 24 Q97 27 95 59 L91 82 Q83 104 60 105 Q37 103 29 81Z" fill={"url(#skin-"+id+")"}/>
  <ellipse cx="27" cy="67" rx="5" ry="9" fill="#d99c89"/><ellipse cx="93" cy="67" rx="5" ry="9" fill="#d99c89"/>
  <path d={s.hair} fill="#171625"/>
  <path d="M38 63 Q45 58 52 63" fill="none" stroke="#38232a" strokeWidth="2.5" strokeLinecap="round"/><path d="M68 63 Q76 58 83 63" fill="none" stroke="#38232a" strokeWidth="2.5" strokeLinecap="round"/>
  <path d="M40 70 Q46 75 53 70" fill="none" stroke="#252033" strokeWidth="2" strokeLinecap="round"/><path d="M67 70 Q74 75 81 70" fill="none" stroke="#252033" strokeWidth="2" strokeLinecap="round"/>
  <circle cx="47" cy="71" r="2.1" fill="#202030"/><circle cx="74" cy="71" r="2.1" fill="#202030"/>
  <path d="M60 72 L56 84 Q60 87 64 84" fill="none" stroke="#b9796c" strokeWidth="1.6" strokeLinecap="round"/>
  <path d="M52 93 Q60 98 68 93" fill="none" stroke="#9b4e5c" strokeWidth="2" strokeLinecap="round"/>
  <path d="M20 140 Q28 115 47 110 L60 126 L74 110 Q94 117 101 140" fill="none" stroke={a} strokeWidth="3" opacity=".8"/>
  {s.female&&<path d="M29 109 Q60 126 91 109 L102 140 L18 140Z" fill={b} opacity=".65"/>}
  {s.glasses&&<g fill="none" stroke="#d7e7ed" strokeWidth="2"><rect x="36" y="65" width="20" height="15" rx="5"/><rect x="64" y="65" width="20" height="15" rx="5"/><path d="M56 71 H64"/></g>}
  {s.accent&&<path d={s.accent} fill="none" stroke="#f4d58a" strokeWidth="3" strokeLinecap="round"/>}
  <circle cx="60" cy="13" r="3" fill="#f7dda0"/><path d="M60 4 L63 10 L69 13 L63 16 L60 22 L57 16 L51 13 L57 10Z" fill="#f7dda0" opacity=".85"/>
 </svg>
}