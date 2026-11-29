type Props={id:string;colors:[string,string];className?:string};
const hair:Record<string,string>={
auren:"M17 70 Q8 20 53 12 Q91 7 108 48 L100 92 Q88 54 67 38 Q49 57 25 52 L23 103Z",
kaien:"M18 61 Q14 18 55 13 Q95 12 105 55 Q81 38 62 39 Q38 35 20 64Z",
lucan:"M17 65 Q10 18 53 11 Q93 7 106 49 L94 68 Q78 35 58 42 Q38 39 24 72Z",
zayden:"M15 61 L10 29 L32 43 L33 14 L56 34 L76 10 L82 38 L108 24 L98 67 Q71 43 51 49 Q30 43 15 61Z",
renji:"M15 72 Q4 22 51 10 Q95 4 110 52 L101 104 Q88 59 66 39 Q41 57 24 94Z",
xavian:"M17 64 Q11 20 53 11 Q92 6 106 48 L92 69 Q74 33 58 39 Q36 35 24 67Z",
mira:"M13 67 Q4 15 53 9 Q101 8 111 61 L105 137 L91 87 Q77 49 59 42 Q34 51 24 101 L18 137Z",
elara:"M14 65 Q7 14 53 9 Q100 6 110 60 L103 132 L91 82 Q75 44 57 43 Q35 47 23 94 L17 130Z",
soren:"M17 62 Q13 19 54 12 Q95 8 107 52 Q83 37 63 39 Q39 34 22 62Z",
thalia:"M13 66 Q5 14 54 9 Q101 6 111 61 L104 137 L90 85 Q73 44 57 42 Q35 49 22 98 L17 137Z",
orion:"M17 62 Q12 20 53 12 Q95 6 107 50 L94 68 Q78 34 59 39 Q38 35 22 65Z",
nyra:"M13 67 Q4 14 53 9 Q100 5 111 61 L105 137 L91 84 Q76 46 58 42 Q34 48 23 97 L17 137Z"};
export default function CompanionPortrait({id,colors,className}:Props){
 const [a,b]=colors; const female=["mira","elara","thalia","nyra"].includes(id);
 return <svg className={className||"companion-face"} viewBox="0 0 120 140" role="img" aria-label={id+" portrait"} xmlns="http://www.w3.org/2000/svg">
 <defs>
 <linearGradient id={"bg"+id} x2="1" y2="1"><stop stopColor={a}/><stop offset="1" stopColor={b}/></linearGradient>
 <linearGradient id={"skin"+id} x2=".8" y2="1"><stop stopColor="#ffe5d7"/><stop offset="1" stopColor="#c9877c"/></linearGradient>
 <linearGradient id={"cloth"+id} x2="1" y2="1"><stop stopColor={a}/><stop offset="1" stopColor="#10172c"/></linearGradient>
 <filter id={"shadow"+id}><feGaussianBlur stdDeviation="2"/></filter>
 </defs>
 <rect width="120" height="140" rx="13" fill={"url(#bg"+id+")"}/>
 <circle cx="60" cy="51" r="48" fill="none" stroke="#fff" strokeOpacity=".24" strokeWidth="1.2"/>
 <path d="M0 117 Q30 87 60 99 Q91 85 120 117 V140 H0Z" fill="#10172b" opacity=".45"/>
 <path d="M10 140 Q15 104 43 98 L77 98 Q105 105 110 140Z" fill={"url(#cloth"+id+")"}/>
 <path d="M43 91 L77 91 L81 112 Q60 125 39 112Z" fill={"url(#skin"+id+")"}/>
 <path d="M24 58 Q25 28 60 25 Q95 28 96 59 L91 83 Q83 105 60 108 Q37 105 29 83Z" fill={"url(#skin"+id+")"}/>
 <path d="M30 76 Q36 88 46 87 M90 76 Q84 88 74 87" stroke="#e6a99a" strokeWidth="2" fill="none" opacity=".6"/>
 <ellipse cx="26" cy="68" rx="5" ry="9" fill="#d99a8a"/><ellipse cx="94" cy="68" rx="5" ry="9" fill="#d99a8a"/>
 <path d={hair[id]||hair.auren} fill="#171321"/>
 <path d="M37 63 Q45 57 54 63 M66 63 Q76 57 84 63" fill="none" stroke="#34212c" strokeWidth="2.8" strokeLinecap="round"/>
 <path d="M39 70 Q46 76 54 70 M66 70 Q74 76 82 70" fill="none" stroke="#211b2a" strokeWidth="2.1" strokeLinecap="round"/>
 <ellipse cx="47" cy="70" rx="2.3" ry="2.8" fill="#222030"/><ellipse cx="74" cy="70" rx="2.3" ry="2.8" fill="#222030"/>
 <path d="M60 72 L56 85 Q60 88 64 85" fill="none" stroke="#b77770" strokeWidth="1.6" strokeLinecap="round"/>
 <path d="M51 95 Q60 100 69 95" fill="none" stroke="#a64f63" strokeWidth="2" strokeLinecap="round"/>
 <path d="M29 117 Q45 106 60 127 Q75 106 91 117" fill="none" stroke={a} strokeWidth="3" opacity=".9"/>
 {female&&<path d="M21 101 Q60 120 99 101 L108 140 H12Z" fill={b} opacity=".5"/>}
 {id==="soren"&&<g fill="none" stroke="#d7e9ef" strokeWidth="2"><rect x="35" y="63" width="21" height="15" rx="5"/><rect x="64" y="63" width="21" height="15" rx="5"/><path d="M56 69 H64"/></g>}
 <path d="M60 5 L64 13 L72 16 L64 19 L60 27 L56 19 L48 16 L56 13Z" fill="#f7dda0"/>
 </svg>
}