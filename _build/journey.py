import re, json
import os
P=os.path.join(os.path.dirname(os.path.abspath(__file__)),'source')+'/'
OL='#3B2A20'; SK='#E3A97C'; HR='#2E1F18'; CH='#F49B8B'
def blink(cx,cy,rx=2.6,ry=3.4):
    return (f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="{OL}"><animate attributeName="ry" values="{ry};{ry};.4;{ry}" keyTimes="0;.9;.95;1" dur="4.2s" repeatCount="indefinite"></animate></ellipse>'
            f'<circle cx="{cx+0.9}" cy="{cy-1.2}" r="1" fill="#fff"></circle>')
def chibi(shirt='#E5531F', eyes='open', mouth='smile', extra=''):
    o=f'<path d="M44 104 C42 86 48 74 60 74 C72 74 78 86 76 104 Z" fill="{shirt}" stroke="{OL}" stroke-width="1.6" stroke-linejoin="round"></path>'
    o+=f'<circle cx="36" cy="50" r="4.5" fill="{SK}" stroke="{OL}" stroke-width="1.4"></circle><circle cx="84" cy="50" r="4.5" fill="{SK}" stroke="{OL}" stroke-width="1.4"></circle>'
    o+=f'<circle cx="60" cy="48" r="24" fill="{SK}" stroke="{OL}" stroke-width="1.6"></circle>'
    o+=f'<path d="M37 46 C35 30 44 22 52 24 C54 18 64 17 68 22 C76 20 85 28 83 44 C78 36 72 33 66 35 C62 31 56 31 52 35 C46 33 40 38 37 46 Z" fill="{HR}" stroke="{OL}" stroke-width="1.4" stroke-linejoin="round"></path>'
    if eyes=='open': o+=blink(51,51)+blink(69,51)
    elif eyes=='happy': o+=f'<path d="M47 52 q4 -5 8 0 M65 52 q4 -5 8 0" fill="none" stroke="{OL}" stroke-width="2" stroke-linecap="round"></path>'
    elif eyes=='pain': o+=f'<path d="M47 48 l7 3.5 l-7 3.5 M73 48 l-7 3.5 l7 3.5" fill="none" stroke="{OL}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path>'
    elif eyes=='down': o+=f'<path d="M47 53 q4 3 8 0 M65 53 q4 3 8 0" fill="none" stroke="{OL}" stroke-width="2" stroke-linecap="round"></path>'
    o+=f'<ellipse cx="45" cy="59" rx="4" ry="2.6" fill="{CH}" opacity=".7"></ellipse><ellipse cx="75" cy="59" rx="4" ry="2.6" fill="{CH}" opacity=".7"></ellipse>'
    if mouth=='smile': o+=f'<path d="M55 60 q5 5 10 0" fill="#B5473A" stroke="{OL}" stroke-width="1.4" stroke-linejoin="round"></path>'
    elif mouth=='wavy': o+=f'<path d="M53 63 q2.5 -3 5 0 q2.5 3 5 0 q2.5 -3 5 0" fill="none" stroke="{OL}" stroke-width="1.6" stroke-linecap="round"></path>'
    elif mouth=='sad': o+=f'<path d="M55 64 q5 -4 10 0" fill="none" stroke="{OL}" stroke-width="1.6" stroke-linecap="round"></path>'
    elif mouth=='small': o+=f'<path d="M56 61 q4 2 8 0" fill="none" stroke="{OL}" stroke-width="1.6" stroke-linecap="round"></path>'
    return o+extra
def girl(x,y,s=1.0,shirt='#A78BFA',eyes='open',mouth='smile'):
    g=f'<g transform="translate({x} {y}) scale({s})">'
    g+=f'<path d="M33 50 C29 25 46 18 60 18 C75 18 91 25 87 50 C89 66 87 80 81 88 L39 88 C33 80 31 66 33 50Z" fill="{HR}" stroke="{OL}" stroke-width="1.4"></path>'
    g+=f'<path d="M44 104 C42 86 48 74 60 74 C72 74 78 86 76 104 Z" fill="{shirt}" stroke="{OL}" stroke-width="1.6" stroke-linejoin="round"></path>'
    g+=f'<circle cx="60" cy="48" r="23" fill="{SK}" stroke="{OL}" stroke-width="1.6"></circle>'
    g+=f'<path d="M37 45 C38 30 50 24 62 25 C74 25 84 32 83 45 C76 37 66 35 58 39 C52 35 44 38 37 45Z" fill="{HR}" stroke="{OL}" stroke-width="1.4" stroke-linejoin="round"></path>'
    if eyes=='open': g+=blink(51,51)+blink(69,51)
    elif eyes=='down': g+=f'<path d="M47 53 q4 3 8 0 M65 53 q4 3 8 0" fill="none" stroke="{OL}" stroke-width="2" stroke-linecap="round"></path>'
    elif eyes=='happy': g+=f'<path d="M47 52 q4 -5 8 0 M65 52 q4 -5 8 0" fill="none" stroke="{OL}" stroke-width="2" stroke-linecap="round"></path>'
    g+=f'<ellipse cx="45" cy="59" rx="4" ry="2.6" fill="{CH}" opacity=".7"></ellipse><ellipse cx="75" cy="59" rx="4" ry="2.6" fill="{CH}" opacity=".7"></ellipse>'
    if mouth=='smile': g+=f'<path d="M55 60 q5 5 10 0" fill="#B5473A" stroke="{OL}" stroke-width="1.4"></path>'
    elif mouth=='sad': g+=f'<path d="M55 64 q5 -4 10 0" fill="none" stroke="{OL}" stroke-width="1.6" stroke-linecap="round"></path>'
    elif mouth=='small': g+=f'<path d="M56 61 q4 2 8 0" fill="none" stroke="{OL}" stroke-width="1.6" stroke-linecap="round"></path>'
    return g+'</g>'
def phase(inner,values,keys,dur):
    return f'<g opacity="{values.split(";")[0]}"><animate attributeName="opacity" values="{values}" keyTimes="{keys}" dur="{dur}s" fill="freeze"></animate>{inner}</g>'
def boy(x,y,s=1.0,**k):
    return f'<g transform="translate({x} {y}) scale({s})">'+chibi(**k)+'</g>'
def bob(inner,dur='3s',amp=3):
    return f'<g><animateTransform attributeName="transform" type="translate" values="0 0;0 -{amp};0 0" dur="{dur}" repeatCount="indefinite" calcMode="spline" keyTimes="0;.5;1" keySplines=".45 0 .55 1;.45 0 .55 1"></animateTransform>{inner}</g>'
def svg(label,inner):
    return f'<svg role="img" aria-label="{label}" viewBox="0 0 240 200" style="width:100%;max-width:440px;height:auto;overflow:visible"><ellipse cx="120" cy="186" rx="90" ry="7" fill="#0F172A" opacity=".12"></ellipse>{inner}</svg>'
STAR='<path d="M{x} {y} l2.5 -6 l2.5 6 l6 2.5 l-6 2.5 l-2.5 6 l-2.5 -6 l-6 -2.5z" fill="#FBBF24"><animate attributeName="opacity" values="0;1;0" dur="{d}s" begin="{b}s" repeatCount="indefinite"></animate></path>'
def star(x,y,d=2.4,b=0): return STAR.format(x=x,y=y,d=d,b=b)
S=[]
# 0 intro
S.append(svg('A cartoon boy waving hello',
 bob(boy(60,40,1.25,shirt='#E5531F',eyes='happy')+
 '<path d="M150 150 q24 -6 28 -42" fill="none" stroke="#3B2A20" stroke-width="9" stroke-linecap="round"></path><path d="M150 150 q24 -6 28 -42" fill="none" stroke="#E3A97C" stroke-width="6" stroke-linecap="round"><animateTransform attributeName="transform" type="rotate" values="0 150 150;-20 150 150;0 150 150" dur=".8s" repeatCount="indefinite"></animateTransform></path>')+
 star(40,40)+star(196,56,2,1)+star(184,150,2.8,.5)))
# 1 TCS
S.append(svg('A cartoon boy at a computer next to a blinking server rack',
 '<rect x="20" y="132" width="150" height="10" rx="3" fill="#94A3B8" stroke="#3B2A20" stroke-width="1.5"></rect>'
 '<rect x="78" y="78" width="78" height="52" rx="5" fill="#1E293B" stroke="#3B2A20" stroke-width="1.6"></rect>'
 '<g clip-path="inset(0)"><rect x="86" y="88" width="40" height="4" rx="2" fill="#4ADE80"><animate attributeName="width" values="10;48;10" dur="2.4s" repeatCount="indefinite"></animate></rect><rect x="86" y="98" width="56" height="4" rx="2" fill="#60A5FA"></rect><rect x="86" y="108" width="30" height="4" rx="2" fill="#F8FAFC"><animate attributeName="width" values="30;50;30" dur="1.8s" repeatCount="indefinite"></animate></rect></g>'
 '<rect x="112" y="130" width="10" height="4" fill="#3B2A20"></rect>'
 + boy(-8,52,1.05,shirt='#2563EB') +
 '<rect x="178" y="56" width="44" height="126" rx="5" fill="#334155" stroke="#3B2A20" stroke-width="1.6"></rect>'
 + ''.join(f'<rect x="186" y="{68+i*22}" width="28" height="14" rx="3" fill="#1E293B"></rect><circle cx="208" cy="{75+i*22}" r="2.6" fill="#4ADE80"><animate attributeName="opacity" values="1;.2;1" dur="{0.8+i*0.3:.1f}s" repeatCount="indefinite"></animate></circle>' for i in range(5)) +
 '<g><circle cx="150" cy="58" r="12" fill="#22C55E" stroke="#3B2A20" stroke-width="1.5"></circle><path d="M144 58 l4 4 l8 -8" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"></path><animateTransform attributeName="transform" type="scale" values="0;1.1;1;1;0" keyTimes="0;.15;.25;.85;1" dur="3s" repeatCount="indefinite" additive="sum"></animateTransform></g>'))
# 2 break: study
S.append(svg('A cartoon boy studying with books, dreaming of a graduation cap',
 '<rect x="150" y="150" width="70" height="12" rx="2" fill="#F87171" stroke="#3B2A20" stroke-width="1.4"></rect><rect x="155" y="138" width="62" height="12" rx="2" fill="#60A5FA" stroke="#3B2A20" stroke-width="1.4"></rect><rect x="148" y="126" width="66" height="12" rx="2" fill="#FBBF24" stroke="#3B2A20" stroke-width="1.4"></rect>'
 + boy(30,60,1.05,shirt='#10B981',eyes='down',mouth='small') +
 '<path d="M93 158 L64 152 L64 182 L93 188 Z" fill="#F8FAFC" stroke="#3B2A20" stroke-width="1.5"></path><path d="M93 158 L122 152 L122 182 L93 188 Z" fill="#fff" stroke="#3B2A20" stroke-width="1.5"></path>'
 '<g><path d="M30 40 c-6 0 -10 -4 -10 -9 c0 -5 4 -8 9 -8 c2 -5 7 -8 12 -7 c5 1 8 5 8 9 c4 0 7 3 7 7 c0 5 -4 8 -9 8 Z" fill="#E0F2FE" stroke="#3B2A20" stroke-width="1.4"></path><text x="28" y="36" font-family="Inter,sans-serif" font-size="7" font-weight="700" fill="#0369A1">cloud</text><animateTransform attributeName="transform" type="translate" values="0 0;6 0;0 0" dur="4s" repeatCount="indefinite"></animateTransform></g>'))
# 3 Concentrix
S.append(svg('A cartoon boy with a headset answering customer chat messages',
 bob(boy(10,58,1.1,shirt='#7C3AED') +
 '<path d="M40 114 C40 66 116 66 116 114" fill="none" stroke="#1F2937" stroke-width="4"></path><rect x="34" y="104" width="10" height="16" rx="4" fill="#1F2937"></rect><rect x="112" y="104" width="10" height="16" rx="4" fill="#1F2937"></rect><path d="M40 118 q6 22 34 22" fill="none" stroke="#1F2937" stroke-width="2.5"></path><circle cx="76" cy="140" r="3.5" fill="#1F2937"></circle>',dur='2.4s',amp=2) +
 ''.join(f'<g opacity="0"><rect x="{x}" y="{y}" width="{w}" height="22" rx="11" fill="{c}" stroke="#3B2A20" stroke-width="1.3"></rect><circle cx="{x+14}" cy="{y+11}" r="2" fill="#3B2A20"><animate attributeName="cy" values="{y+11};{y+8};{y+11}" dur=".8s" repeatCount="indefinite"></animate></circle><circle cx="{x+22}" cy="{y+11}" r="2" fill="#3B2A20"><animate attributeName="cy" values="{y+11};{y+8};{y+11}" dur=".8s" begin=".15s" repeatCount="indefinite"></animate></circle><circle cx="{x+30}" cy="{y+11}" r="2" fill="#3B2A20"><animate attributeName="cy" values="{y+11};{y+8};{y+11}" dur=".8s" begin=".3s" repeatCount="indefinite"></animate></circle><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.1;.85;1" dur="4s" begin="{b}s" repeatCount="indefinite"></animate></g>' for x,y,w,c,b in [(150,40,64,'#fff',0),(140,76,76,'#FFE4D6',1),(152,112,60,'#fff',2)]) +
 '<g transform="translate(196 150)"><circle r="18" fill="#fff" stroke="#3B2A20" stroke-width="1.6"></circle><path d="M0 -11 V0" stroke="#3B2A20" stroke-width="2" stroke-linecap="round"><animateTransform attributeName="transform" type="rotate" values="0;360" dur="4s" repeatCount="indefinite"></animateTransform></path><path d="M0 0 L7 4" stroke="#E5531F" stroke-width="2" stroke-linecap="round"></path></g>'))
# 4 recovery: injury, then coding
INJ=('<g transform="rotate(-8 120 186)">'+boy(64,52,1.1,shirt='#F59E0B',eyes='pain',mouth='wavy')+'</g>'
 '<circle cx="150" cy="150" r="6" fill="#E3A97C" stroke="#3B2A20" stroke-width="1.3"></circle>'
 '<g stroke="#EF4444" stroke-width="2.6" stroke-linecap="round" fill="none"><path d="M162 132 l6 -4 l-2 6 l7 -3"></path><path d="M166 152 l8 0 l-4 5 l8 0"></path><path d="M160 170 l6 4 l-1 -6 l6 3"></path><animate attributeName="opacity" values="1;.2;1" dur=".7s" repeatCount="indefinite"></animate></g>'
 '<text x="168" y="118" font-family="Caveat,cursive" font-size="20" font-weight="600" fill="#EF4444">ouch!<animate attributeName="opacity" values="0;1;1;0" dur="1.6s" repeatCount="indefinite"></animate></text>'
 '<g transform="translate(40 50)"><circle r="16" fill="#fff" stroke="#3B2A20" stroke-width="1.5"></circle><path d="M-3 -9 h6 v6 h6 v6 h-6 v6 h-6 v-6 h-6 v-6 h6z" fill="#16A34A"></path><animateTransform attributeName="transform" type="translate" values="0 0;0 -5;0 0" dur="2.4s" repeatCount="indefinite" additive="sum"></animateTransform></g>')
CODE=( '<g><circle cx="196" cy="70" r="18" fill="#FBBF24"><animateTransform attributeName="transform" type="translate" values="0 40;0 0;0 0" keyTimes="0;.5;1" dur="5s" repeatCount="indefinite"></animateTransform></circle></g>'
 '<rect x="168" y="96" width="60" height="4" fill="#94A3B8"></rect>'
 '<path d="M20 170 q0 -24 30 -24 h100 q30 0 30 24 v10 h-160z" fill="#A78BFA" stroke="#3B2A20" stroke-width="1.6"></path>'
 + boy(40,48,1.1,shirt='#F59E0B',mouth='small') +
 '<path d="M64 150 h96 v8 h-96z" fill="#CBD5E1" stroke="#3B2A20" stroke-width="1.4"></path><path d="M78 150 l8 -30 h62 l-8 30z" fill="#1E293B" stroke="#3B2A20" stroke-width="1.4"></path><path d="M92 132 h36 M90 140 h28" stroke="#4ADE80" stroke-width="3" stroke-linecap="round"><animate attributeName="stroke-dasharray" values="0 60;60 0" dur="2s" repeatCount="indefinite"></animate></path>'
 '<g transform="translate(196 176)"><rect x="-14" y="-6" width="28" height="18" rx="3" fill="#C2410C" stroke="#3B2A20" stroke-width="1.4"></rect><g><path d="M0 -6 C0 -24 0 -30 0 -40" stroke="#16A34A" stroke-width="3"></path><ellipse cx="-8" cy="-26" rx="8" ry="4" fill="#22C55E" transform="rotate(-30 -8 -26)"></ellipse><ellipse cx="8" cy="-34" rx="8" ry="4" fill="#22C55E" transform="rotate(30 8 -34)"></ellipse><animateTransform attributeName="transform" type="scale" values="0.2;1;1" keyTimes="0;.6;1" dur="5s" repeatCount="indefinite"></animateTransform></g></g>')
S.append(svg('A cartoon boy hurts his back, then recovers at home and starts writing code',
 phase(INJ,'1;1;0;0','0;.42;.46;1',11)+phase(CODE,'0;0;1;1','0;.44;.5;1',11)))
# 5 Finxter
S.append(svg('A cartoon boy typing Python tutorials as articles stack up',
 '<rect x="40" y="140" width="140" height="10" rx="3" fill="#94A3B8" stroke="#3B2A20" stroke-width="1.5"></rect>'
 + boy(50,38,1.1,shirt='#0EA5E9',mouth='smile') +
 '<path d="M74 140 l10 -36 h72 l-10 36z" fill="#334155" stroke="#3B2A20" stroke-width="1.5"></path><text x="100" y="128" font-family="JetBrains Mono,monospace" font-size="14" fill="#FBBF24">{ }</text>'
 '<g><circle cx="86" cy="138" r="5" fill="#E3A97C" stroke="#3B2A20" stroke-width="1.2"></circle><animateTransform attributeName="transform" type="translate" values="0 0;0 -3;0 0" dur=".3s" repeatCount="indefinite"></animateTransform></g><g><circle cx="134" cy="138" r="5" fill="#E3A97C" stroke="#3B2A20" stroke-width="1.2"></circle><animateTransform attributeName="transform" type="translate" values="0 -3;0 0;0 -3" dur=".3s" repeatCount="indefinite"></animateTransform></g>'
 + ''.join(f'<g opacity="0"><rect x="186" y="{150-i*16}" width="40" height="14" rx="2" fill="#fff" stroke="#3B2A20" stroke-width="1.2"></rect><path d="M192 {155-i*16} h20 M192 {159-i*16} h14" stroke="#CBD5E1" stroke-width="1.4"></path><animate attributeName="opacity" values="0;1;1" keyTimes="0;.1;1" dur="6s" begin="{i*0.8}s" fill="freeze"></animate><animateTransform attributeName="transform" type="translate" values="-60 -40;0 0" dur=".6s" begin="{i*0.8}s" fill="freeze"></animateTransform></g>' for i in range(6)) +
 '<g font-family="JetBrains Mono,monospace" font-size="11" fill="#FBBF24"><text x="28" y="60">def<animateTransform attributeName="transform" type="translate" values="0 10;0 -16" dur="3s" repeatCount="indefinite"></animateTransform><animate attributeName="opacity" values="0;1;0" dur="3s" repeatCount="indefinite"></animate></text><text x="176" y="40">print()<animateTransform attributeName="transform" type="translate" values="0 10;0 -16" dur="3s" begin="1.5s" repeatCount="indefinite"></animateTransform><animate attributeName="opacity" values="0;1;0" dur="3s" begin="1.5s" repeatCount="indefinite"></animate></text></g>'))
# 6 MoneyView
icons=[('#F8FAFC','M-8 -6 h16 v12 h-16z M-8 -6 l8 7 l8 -7','email'),('#DCFCE7','M-8 -6 h16 v10 h-10 l-4 4 v-4 h-2z','chat'),('#E0F2FE','M-8 -7 h16 v14 h-16z M-5 -3 h10 M-5 1 h7','blog')]
S.append(svg('A cartoon boy sending one message out as email, SMS, WhatsApp and blog posts',
 '<path id="r1" d="M96 110 C130 70 170 50 206 44" fill="none"></path><path id="r2" d="M96 110 C140 104 180 100 214 102" fill="none"></path><path id="r3" d="M96 110 C130 140 170 160 206 166" fill="none"></path>'
 '<path d="M96 110 C130 70 170 50 206 44 M96 110 C140 104 180 100 214 102 M96 110 C130 140 170 160 206 166" fill="none" stroke="#475569" stroke-width="1.5" stroke-dasharray="3 6"></path>'
 + boy(0,50,1.1,shirt='#E5531F',eyes='open') +
 '<rect x="76" y="100" width="22" height="36" rx="4" fill="#1E293B" stroke="#3B2A20" stroke-width="1.5"></rect><rect x="79" y="105" width="16" height="24" rx="2" fill="#60A5FA"></rect><circle cx="80" cy="134" r="5" fill="#E3A97C" stroke="#3B2A20" stroke-width="1.2"></circle>'
 + ''.join(f'<g><circle r="13" fill="{c}" stroke="#3B2A20" stroke-width="1.4"></circle><path d="{d}" fill="none" stroke="#3B2A20" stroke-width="1.5" stroke-linejoin="round"></path><animateMotion dur="2.8s" begin="{i*0.5}s" repeatCount="indefinite" keyPoints="0;1;1" keyTimes="0;.7;1" calcMode="linear"><mpath href="#r{i+1}"></mpath></animateMotion></g>' for i,(c,d,_) in enumerate(icons)) +
 '<g font-family="Inter,sans-serif" font-size="9" font-weight="700" style="fill:var(--smuted)"><text x="196" y="26">EMAIL</text><text x="200" y="92">SMS · CHAT</text><text x="196" y="190">BLOG</text></g>'))
# 7 SocialVoice
S.append(svg('A cartoon boy recording a video course with a camera while gears turn',
 boy(10,48,1.1,shirt='#0F766E',eyes='open') +
 '<path d="M150 120 l-16 60 M160 120 v60 M170 120 l16 60" stroke="#3B2A20" stroke-width="3" stroke-linecap="round"></path>'
 '<rect x="132" y="90" width="58" height="36" rx="6" fill="#1F2937" stroke="#3B2A20" stroke-width="1.6"></rect><path d="M190 100 l18 -8 v32 l-18 -8z" fill="#334155" stroke="#3B2A20" stroke-width="1.4"></path><circle cx="161" cy="108" r="10" fill="#475569" stroke="#94A3B8" stroke-width="2"></circle>'
 '<circle cx="142" cy="98" r="3.5" fill="#EF4444"><animate attributeName="opacity" values="1;0;1" dur="1s" repeatCount="indefinite"></animate></circle><text x="148" y="86" font-family="Inter,sans-serif" font-size="9" font-weight="700" fill="#EF4444">REC</text>'
 '<g transform="translate(206 40)"><path d="M0 -16 l4 0 l2 5 l5 -2 l3 3 l-2 5 l5 2 v4 l-5 2 l2 5 l-3 3 l-5 -2 l-2 5 h-4 l-2 -5 l-5 2 l-3 -3 l2 -5 l-5 -2 v-4 l5 -2 l-2 -5 l3 -3 l5 2z" fill="#FBBF24" stroke="#3B2A20" stroke-width="1.2" transform="translate(-2 0)"><animateTransform attributeName="transform" type="rotate" values="0;360" dur="6s" repeatCount="indefinite" additive="sum"></animateTransform></path><circle r="4" fill="#3B2A20"></circle></g>'
 '<g transform="translate(36 30)"><rect x="-22" y="-12" width="44" height="24" rx="3" fill="#fff" stroke="#3B2A20" stroke-width="1.3"></rect><path d="M-4 -6 l10 6 l-10 6z" fill="#E5531F"></path><animateTransform attributeName="transform" type="translate" values="0 0;0 -5;0 0" dur="2.6s" repeatCount="indefinite" additive="sum"></animateTransform></g>'))
# 8 break 2: loss, care, heal
LOSS=('<rect x="14" y="14" width="212" height="120" rx="18" fill="#E0E7FF" opacity=".75"></rect>'
 + girl(34,62,0.95,shirt='#A78BFA',eyes='down',mouth='sad') + boy(108,62,0.95,shirt='#64748B',eyes='down',mouth='sad') +
 '<path d="M136 150 Q120 140 104 150" fill="none" stroke="#3B2A20" stroke-width="7" stroke-linecap="round"></path><path d="M136 150 Q120 140 104 150" fill="none" stroke="#E3A97C" stroke-width="4.5" stroke-linecap="round"></path>'
 '<path d="M80 116 q-2 5 0 7 q2 -2 0 -7z" fill="#60A5FA"><animateTransform attributeName="transform" type="translate" values="0 0;0 12" dur="2.2s" repeatCount="indefinite"></animateTransform><animate attributeName="opacity" values="0;1;0" dur="2.2s" repeatCount="indefinite"></animate></path>'
 '<g><circle cx="120" cy="104" r="5" fill="#FDE68A"></circle><circle cx="120" cy="104" r="11" fill="#FDE68A" opacity=".35"><animate attributeName="r" values="8;14;8" dur="1.6s" repeatCount="indefinite"></animate></circle>'
 '<animateTransform attributeName="transform" type="translate" values="0 0;24 -78" dur="4s" fill="freeze"></animateTransform><animate attributeName="opacity" values="1;1;0" keyTimes="0;.75;1" dur="4.6s" fill="freeze"></animate></g>'
 + star(160,24,2,1.5) + star(196,44,2.4,2.2))
CARE=('<path d="M10 176 q0 -30 30 -30 h70 q24 0 24 24 v12 h-124z" fill="#C4B5FD" stroke="#3B2A20" stroke-width="1.6"></path>'
 + girl(14,58,0.95,shirt='#A78BFA',eyes='happy',mouth='small') +
 '<path d="M24 160 q40 -18 98 -6 l4 26 h-104z" fill="#FDE68A" stroke="#3B2A20" stroke-width="1.5"></path><path d="M40 166 h70 M44 174 h60" stroke="#F59E0B" stroke-width="1.5"></path>'
 + boy(116,54,1.0,shirt='#2563EB',eyes='open',mouth='smile') +
 '<g><rect x="122" y="124" width="16" height="16" rx="3" fill="#fff" stroke="#3B2A20" stroke-width="1.4"></rect><path d="M138 128 q6 2 0 8" fill="none" stroke="#3B2A20" stroke-width="1.4"></path><circle cx="126" cy="136" r="5" fill="#E3A97C" stroke="#3B2A20" stroke-width="1.2"></circle>'
 '<path d="M126 120 q-3 -5 0 -10 M132 120 q-3 -5 0 -10" fill="none" stroke="#94A3B8" stroke-width="1.5" stroke-linecap="round"><animate attributeName="opacity" values=".2;1;.2" dur="1.8s" repeatCount="indefinite"></animate></path></g>'
 '<path d="M96 60 c-3-4-9-1-6 4 l6 6 l6-6 c3-5-3-8-6-4z" fill="#F43F5E"><animateTransform attributeName="transform" type="translate" values="0 0;4 -24" dur="2.4s" repeatCount="indefinite"></animateTransform><animate attributeName="opacity" values="0;1;0" dur="2.4s" repeatCount="indefinite"></animate></path>')
HEAL=( '<rect x="20" y="40" width="70" height="60" rx="6" fill="#BAE6FD" stroke="#3B2A20" stroke-width="1.5"></rect><path d="M55 40 v60 M20 70 h70" stroke="#3B2A20" stroke-width="1.5"></path>'
 '<circle cx="40" cy="84" r="10" fill="#FBBF24"><animateTransform attributeName="transform" type="translate" values="0 14;0 -8;0 -8" keyTimes="0;.6;1" dur="6s" repeatCount="indefinite"></animateTransform></circle>'
 + boy(70,58,1.1,shirt='#EC4899',eyes='happy',mouth='small') +
 '<g transform="translate(196 70)"><path d="M0 -6 c-6 -12 -24 -6 -18 8 l18 18 l18 -18 c6 -14 -12 -20 -18 -8z" fill="#F43F5E" stroke="#3B2A20" stroke-width="1.4"><animateTransform attributeName="transform" type="scale" values="1;1.12;1;1.08;1" dur="1.6s" repeatCount="indefinite"></animateTransform></path></g>'
 '<g transform="translate(206 170)"><rect x="-12" y="-4" width="24" height="16" rx="3" fill="#C2410C" stroke="#3B2A20" stroke-width="1.4"></rect><path d="M0 -4 V-30" stroke="#16A34A" stroke-width="3"></path><ellipse cx="-8" cy="-20" rx="8" ry="4" fill="#22C55E" transform="rotate(-30 -8 -20)"></ellipse><ellipse cx="8" cy="-28" rx="8" ry="4" fill="#22C55E" transform="rotate(30 8 -28)"></ellipse><circle cx="0" cy="-36" r="6" fill="#F9A8D4"><animate attributeName="r" values="2;6;6" keyTimes="0;.5;1" dur="4s" repeatCount="indefinite"></animate></circle></g>')
S.append(svg('A couple grieves a pregnancy loss, the man cares for his wife, and then they heal as the sun rises',
 phase(LOSS,'1;1;0;0','0;.3;.34;1',13)+phase(CARE,'0;0;1;1;0;0','0;.31;.36;.63;.67;1',13)+phase(HEAL,'0;0;1;1','0;.64;.7;1',13)))
# 9 PossibleNOW
S.append(svg('A cartoon boy in a graduation cap presenting a growing learning-path board',
 boy(0,56,1.1,shirt='#E5531F',eyes='open') +
 '<g transform="translate(0 40)"><path d="M38 44 L66 32 L94 44 L66 56 Z" fill="#0F172A" stroke="#3B2A20" stroke-width="1.2"></path><path d="M88 46 v14" stroke="#FBBF24" stroke-width="2"></path><circle cx="88" cy="62" r="3" fill="#FBBF24"></circle></g>'
 '<rect x="112" y="40" width="112" height="100" rx="8" fill="#fff" stroke="#3B2A20" stroke-width="1.6"></rect><path d="M168 140 v34 M150 180 h36" stroke="#3B2A20" stroke-width="3" stroke-linecap="round"></path>'
 + ''.join(f'<rect x="{126+i*32}" y="128" width="20" height="{h}" rx="3" fill="{c}" transform="translate(0 {-h})"><animate attributeName="height" values="0;{h};{h}" keyTimes="0;.5;1" dur="3s" begin="{i*0.3}s" fill="freeze"></animate><animate attributeName="y" values="128;{128-h};{128-h}" keyTimes="0;.5;1" dur="3s" begin="{i*0.3}s" fill="freeze"></animate></rect>' for i,(h,c) in enumerate([(30,'#60A5FA'),(56,'#A78BFA'),(46,'#E5531F')])).replace(' transform="translate(0 -30)"','').replace(' transform="translate(0 -56)"','').replace(' transform="translate(0 -46)"','') +
 '<g font-family="Inter,sans-serif" font-size="7" font-weight="700" fill="#475569" text-anchor="middle"><text x="136" y="56">AGENTS</text><text x="168" y="56">ADMINS</text><text x="200" y="56">MGRS</text></g>'
 '<path d="M100 104 L118 98" stroke="#3B2A20" stroke-width="3" stroke-linecap="round"></path><circle cx="98" cy="106" r="5" fill="#E3A97C" stroke="#3B2A20" stroke-width="1.2"></circle>'
 + star(214,30,2,0) + star(110,24,2.6,1)))
# 10 finale
conf=''.join(f'<rect x="{x}" y="-10" width="6" height="10" rx="1" fill="{c}"><animateTransform attributeName="transform" type="translate" values="0 0;{dx} 220" dur="{d}s" begin="{b}s" repeatCount="indefinite"></animateTransform><animateTransform attributeName="transform" type="rotate" values="0 {x} 0;360 {x} 0" dur="1.2s" repeatCount="indefinite" additive="sum"></animateTransform></rect>' for x,c,dx,d,b in [(20,'#E5531F',10,3.2,0),(50,'#FBBF24',-8,2.8,.6),(84,'#60A5FA',12,3.6,1.2),(120,'#A78BFA',-6,3,.3),(156,'#22C55E',8,3.4,.9),(190,'#F43F5E',-10,2.9,1.5),(222,'#FBBF24',6,3.3,.2),(36,'#22C55E',4,3.8,1.8),(140,'#E5531F',-4,3.1,2.1),(206,'#60A5FA',8,3.5,2.4)])
S.append(svg('A happy cartoon boy waving goodbye under falling confetti',
 conf + bob(boy(60,40,1.25,shirt='#E5531F',eyes='happy') +
 '<path d="M150 150 q24 -6 28 -42" fill="none" stroke="#3B2A20" stroke-width="9" stroke-linecap="round"></path><path d="M150 150 q24 -6 28 -42" fill="none" stroke="#E3A97C" stroke-width="6" stroke-linecap="round"><animateTransform attributeName="transform" type="rotate" values="0 150 150;-20 150 150;0 150 150" dur=".8s" repeatCount="indefinite"></animateTransform></path>'
 '<path d="M40 70 c-3-4-9-1-6 4 l6 6 l6-6 c3-5-3-8-6-4z" fill="#F43F5E"><animateTransform attributeName="transform" type="translate" values="0 0;4 -26" dur="2.4s" repeatCount="indefinite"></animateTransform><animate attributeName="opacity" values="0;1;0" dur="2.4s" repeatCount="indefinite"></animate></path>')))
T=[
 dict(y='KNOW MY JOURNEY',o='From IT support to developer education',r='',L=['Ten years in eleven chapters.','Press play and sit back, or jump to any year on the timeline.'],D=['2016','2019','2020','2023','2025','Now'],K='',kind='intro'),
 dict(y='OCT 2016 – JUL 2018',o='Tata Consultancy Services',r='Assistant Systems Engineer',L=['Identified requirements, then designed, tested, maintained and enhanced service-management software.','Managed the ServiceNow platform: configuration, knowledge base and libraries, reporting, interfaces, licences and platform health.','Scripted business rules, UI policies, client scripts, ACLs and workflow activities in JavaScript.','Supported ServiceNow deployments and tracked administrative changes.','Planned and implemented backup and recovery procedures; ran NetBackup installs and upgrades.'],D=['Requirements','Build &amp; test','Deploy','Back up'],K='First lesson: well-run systems need clear documentation.'),
 dict(y='JUL 2018 – MAY 2019',o='Career break',r='MBA prep and self-study',L=['Prepared for MBA entrance exams.','Taught myself AWS and DevOps basics.','I didn’t get in then, but the goal stayed with me.'],D=['Study','Mock tests','Cloud basics'],K='The MBA came later: IIT Patna, 2026.'),
 dict(y='MAY – SEP 2019',o='Concentrix',r='Senior Representative, Operations (Chat Support)',L=['Answered customers in live chat, on tight SLAs.','Saw first-hand where products confuse people.'],D=['Question','Live chat','Resolved in SLA'],K='Confusion is a design problem.'),
 dict(y='SEP 2019 – JUL 2020',o='Career break',r='Health recovery',L=['A back injury kept me at home for months.','As I recovered, I started coding and writing about Python again.'],D=['Rest','Recover','Start writing'],K='A setback became a new career.'),
 dict(y='JUL 2020 – JAN 2023',o='Finxter (freelance via Upwork)',r='Technical Author',L=['Published ~290 Python tutorials, from fundamentals to build-along automation and scraping projects.','Designed and wrote Python courses on web scraping and coding best practices.','Created The Complete Guide to PyCharm, a beginner-to-expert video course on Leanpub (~90 min).','Answered learners\u2019 coding questions and mentored community members.','Top Rated Plus on Upwork (2022–23), 100% Job Success Score.'],D=['~290 tutorials','Courses','100% success'],K='Teaching developers became my thing.',stats=True),
 dict(y='MAR – AUG 2023',o='MoneyView',r='Content Writer',L=['Wrote customer messages for a fintech app.','One message, many channels: email, SMS, WhatsApp, blog.','Automated delivery with Jarvis.'],D=['One message','Email','SMS','WhatsApp','Blog'],K='Same idea, the right format for each reader.',fan=True),
 dict(y='SEP 2023 – MAR 2024',o='SocialVoice (contract via Web DataWorks)',r='Operations Engineer',L=['Worked with the CEO on knowledge and content strategy.','Wrote technical articles and walkthroughs, and produced video courses that explained technical products to non-technical customers.','Built Python automation and scraping scripts to speed up research and operations.','Supported DevOps and process-automation work.'],D=['Research','Script','Video','Customers'],K='Video became my favourite format.'),
 dict(y='MAR 2024 – FEB 2025',o='Career break',r='Family and health',L=['My wife and I lost our baby, and I went through surgery the same year.','I stepped away from work to care for her and to heal.','We came through it together, with clearer priorities.'],D=['Loss','Care','Heal','Restart'],K='Some chapters are about people, not work.'),
 dict(y='MAR 2025 – NOW',o='PossibleNOW (via Sapphirus Systems)',r='Senior Technical Writer',L=['Architected and own DNCSolution Academy: 10 modules, 3 role-based paths, ~18 video lessons (~4 hrs) and end-of-module quizzes, used by Sales and Customer Success.','Produced 40+ training and release videos end to end, including DNCSolution for Salesforce launch videos; AI tools cut production from 3–4 days to 1–2.','Led requirements for a platform redesign: an AI-built interactive prototype that design used as the spec, plus 50+ user stories.','Designed an automated certification flow and led the vendor evaluation.','Own the complete product guide in Theneo, and present product updates company-wide.','Started my MBA in Product Management and Gen AI at IIT Patna (2026).'],D=['Agents','Admins','Managers','Adoption'],K='Everything came together: teaching, product and AI.',paths=True),
 dict(y='THE END · FOR NOW',o='Thank you for being a part of my journey!',r='',L=['The next chapter: developer education at scale. Maybe with you.'],D=[],K='',kind='end'),
]
YEARS=['Start','2016','2018','2019','2019','2020','2023','2023','2024','2025','Thanks']
LOCAL='--surface:#fff;--ink:#0F172A;--on-ink:#fff;--muted:#475569;--muted2:#64748B;--body:#334155;--chip:#F1F5F9;--chip2:#F8FAFC;--line:#E2E8F0;--line2:#CBD5E1;--tint:#FFF1EB;--acc:#B93D12'
def diagram(t):
    D=t['D']
    if not D: return ''
    if t.get('fan'):
        first=f'<span class="up" style="animation-delay:.9s;background:#E5531F;color:#fff;border-radius:10px;padding:9px 12px;font-weight:600;font-size:14px">{D[0]}</span>'
        rest=''.join(f'<span class="up" style="animation-delay:{1.2+i*0.2:.1f}s;background:var(--schip);color:var(--schiptext);border:1px solid var(--schipline);border-radius:10px;padding:7px 11px;font-size:13px">{d}</span>' for i,d in enumerate(D[1:]))
        return f'<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:18px">{first}<svg aria-hidden="true" width="34" height="14" viewBox="0 0 34 14"><path class="draw" d="M2 7h24M20 2l6 5-6 5" fill="none" stroke="#FF8A5C" stroke-width="2.2" stroke-linecap="round"></path></svg><div style="display:flex;flex-direction:column;gap:6px">{rest}</div></div>'
    if t.get('stats'):
        return '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:18px">'+''.join(f'<span class="up" style="animation-delay:{0.9+i*0.2:.1f}s;background:var(--schip);border:1px solid var(--schipline);border-radius:12px;padding:10px 14px"><b style="display:block;font-family:Fraunces,serif;font-size:22px;color:var(--skick)">{d.split(" ")[0]}</b><span style="font-size:12px;color:var(--smuted)">{" ".join(d.split(" ")[1:])}</span></span>' for i,d in enumerate(D))+'</div>'
    if t.get('kind')=='intro':
        return '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:18px">'+'<span style="color:var(--smuted)">—</span>'.join(f'<span class="up" style="animation-delay:{0.8+i*0.15:.2f}s;font-family:\'JetBrains Mono\',monospace;font-size:13px;color:{"var(--skick)" if d=="Now" else "var(--sbody)"};border:1px solid var(--schipline);border-radius:999px;padding:5px 10px">{d}</span>' for i,d in enumerate(D))+'</div>'
    out='<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:18px">'
    for i,d in enumerate(D):
        last=i==len(D)-1
        st='background:#E5531F;color:#fff;border:1px solid #E5531F' if last else 'background:var(--schip);color:var(--schiptext);border:1px solid var(--schipline)'
        out+=f'<span class="up" style="animation-delay:{0.9+i*0.3:.1f}s;{st};border-radius:10px;padding:8px 12px;font-size:14px;font-weight:600">{d}</span>'
        if not last: out+=f'<svg aria-hidden="true" width="26" height="14" viewBox="0 0 26 14"><path class="draw" style="animation-delay:{1.05+i*0.3:.2f}s" d="M2 7h16M13 2l6 5-6 5" fill="none" stroke="#FF8A5C" stroke-width="2.2" stroke-linecap="round"></path></svg>'
    return out+'</div>'
scenes=''
for i,(t,ill) in enumerate(zip(T,S)):
    lines=''.join(f'<li class="up" style="animation-delay:{0.45+j*0.15:.2f}s">{l}</li>' for j,l in enumerate(t['L']))
    if t.get('kind')=='end':
        text=(f'<div class="up" style="font-family:\'JetBrains Mono\',monospace;font-size:13px;letter-spacing:.14em;color:var(--skick)">{t["y"]}</div>'
              f'<h2 class="up" style="animation-delay:.15s;font-family:Fraunces,serif;font-weight:600;font-size:40px;line-height:1.12;margin:12px 0 0">{t["o"]}</h2>'
              f'<p class="up" style="animation-delay:.4s;color:var(--sbody);font-size:17px;line-height:1.6;margin:14px 0 0">{t["L"][0]}</p>'
              '<div class="up" style="animation-delay:.7s;display:flex;gap:10px;flex-wrap:wrap;margin-top:22px"><a href="mailto:shubhamsayon@gmail.com" style="background:#E5531F;color:#fff;text-decoration:none;font-weight:600;padding:12px 18px;border-radius:999px">Say hello</a><a href="#resume" style="border:1.5px solid var(--sink);color:var(--sink);text-decoration:none;font-weight:600;padding:11px 16px;border-radius:999px">Download resume</a><a href="Main.dc.html" style="color:var(--sbody);text-decoration:none;font-weight:600;padding:12px 6px">Back to home</a></div>')
    else:
        role=f'<div class="up" style="animation-delay:.3s;color:var(--skey);font-weight:600;margin-top:6px">{t["r"]}</div>' if t['r'] else ''
        key=f'<div class="up" style="animation-delay:1.8s;margin-top:18px;font-family:Caveat,cursive;font-size:24px;color:var(--skey)">{t["K"]}</div>' if t['K'] else ''
        text=(f'<div class="up" style="font-family:\'JetBrains Mono\',monospace;font-size:13px;letter-spacing:.14em;color:var(--skick)">CHAPTER {i:02d} · {t["y"]}</div>' if i else f'<div class="up" style="font-family:\'JetBrains Mono\',monospace;font-size:13px;letter-spacing:.14em;color:var(--skick)">{t["y"]}</div>')
        text+=(f'<h2 class="up" style="animation-delay:.15s;font-family:Fraunces,serif;font-weight:600;font-size:34px;line-height:1.15;margin:10px 0 0">{t["o"]}</h2>'+role+
               f'<ul style="margin:14px 0 0;padding-left:18px;color:var(--sbody);font-size:15px;line-height:1.6">{lines}</ul>'+diagram(t)+key)
    scenes+=(f'<sc-if value="{{{{ s{i} }}}}" hint-placeholder-val="{{{{ {"true" if i==0 else "false"} }}}}">\n'
             f'<div id="scene-{i}" style="display:flex;flex-wrap:wrap;gap:28px;align-items:center;min-height:440px">'
             f'<div class="zoom" style="flex:1 1 300px;min-width:0;display:flex;justify-content:center">{ill}</div>'
             f'<div style="flex:1 1 340px;min-width:0">{text}</div></div>\n</sc-if>\n')
about=open(P+'About.dc.html').read()
aside=about[about.index('<aside'):about.index('</aside>')+8]
aside=aside.replace('<a class="on" href="About.dc.html">','<a href="About.dc.html">')
aside=aside.replace('<a href="Journey.dc.html">','<a class="on" href="Journey.dc.html">')
aside=re.sub(r'<div style="background:#1E293B;border-radius:14px;padding:16px">.*?</div>\n</div>\n','',aside,flags=re.S)
helmet_head=about[about.index('<helmet>'):about.index('<style>')+7]
head_css=re.search(r'<style>\n(body\{.*?\.nav a\.on svg\{color:#FF8A5C\})',about,re.S).group(1)
css=head_css+'''
@keyframes up{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
.up{animation:up .7s ease both}
@keyframes draw{from{stroke-dashoffset:40}to{stroke-dashoffset:0}}
.draw{stroke-dasharray:40;animation:draw .5s ease both}
@keyframes zoom{from{opacity:0;transform:scale(.92)}to{opacity:1;transform:none}}
.zoom{animation:zoom .8s cubic-bezier(.3,1.2,.6,1) both}
@media (prefers-reduced-motion:reduce){*{animation:none !important}}
</style>'''
JSM=re.search(r'(\n  getTheme\(\).*?\n  themeVals\(\).*?\}; \}\n?)',about,re.S).group(1)
html=f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Know my Journey · Shubham Sayon</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
{helmet_head}
{css}
</helmet>
<div style="{{{{ themeVars }}}}"><div style="display:flex;flex-wrap:wrap;min-height:100vh;font-family:Inter,system-ui,sans-serif;color:var(--ink);background:var(--bg);transition:background .3s,color .3s">

{aside}

<main style="flex:999 1 560px;min-width:0;padding:28px 40px 64px;box-sizing:border-box">
<div style="font-family:'JetBrains Mono',monospace;font-size:13px;letter-spacing:.12em;color:var(--muted2)"><a href="Main.dc.html" style="color:var(--muted2);text-decoration:none">HOME</a> · KNOW MY JOURNEY</div>
<h1 style="font-family:Fraunces,serif;font-weight:600;font-size:44px;line-height:1.08;margin:18px 0 0">Know my journey</h1>
<p style="font-size:17px;line-height:1.6;color:var(--muted);margin:10px 0 0;max-width:620px">My resume, told as a story. It plays on its own; pause any chapter, or jump to a year.</p>

<div style="{{{{ stageVars }}}}"><section aria-label="Journey story player" style="{LOCAL};margin-top:24px;background:var(--sbg);color:var(--sink);border-radius:24px;overflow:hidden;border:1px solid var(--sline);transition:background .3s">
<div style="position:relative;padding:34px 40px 26px;background-image:radial-gradient(var(--sgrid) 1.2px,transparent 1.2px);background-size:24px 24px">
<div style="position:absolute;right:20px;top:16px;font-family:'JetBrains Mono',monospace;font-size:12px;color:var(--smuted)">{{{{ counter }}}}</div>
{scenes}
</div>
<div style="background:var(--sctrl);border-top:1px solid var(--sline);padding:16px 22px">
<div style="display:flex;gap:4px" role="group" aria-label="Chapters">
<sc-for list="{{{{ segs }}}}" as="g" hint-placeholder-count="11"><button onClick="{{{{ g.pick }}}}" aria-label="{{{{ g.aria }}}}" title="{{{{ g.aria }}}}" style="flex:1;min-width:0;background:none;border:none;padding:8px 0;cursor:pointer;display:flex;flex-direction:column;gap:6px;align-items:stretch"><span style="display:block;height:5px;border-radius:5px;background:var(--sseg);overflow:hidden"><span style="{{{{ g.fill }}}}"></span></span><span style="{{{{ g.lab }}}}">{{{{ g.year }}}}</span></button></sc-for>
</div>
<div style="display:flex;align-items:center;gap:10px;margin-top:10px;flex-wrap:wrap">
<button onClick="{{{{ prev }}}}" aria-label="Previous chapter" style="width:40px;height:40px;border-radius:50%;border:1px solid var(--schipline);background:transparent;color:var(--sbtn);cursor:pointer;display:flex;align-items:center;justify-content:center"><svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M6 5h2v14H6zM20 5v14L9 12z"></path></svg></button>
<button onClick="{{{{ toggle }}}}" aria-label="{{{{ playAria }}}}" style="width:52px;height:52px;border-radius:50%;border:none;background:#E5531F;color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center">
<sc-if value="{{{{ playing }}}}" hint-placeholder-val="{{{{ false }}}}"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M6 4h4v16H6zM14 4h4v16h-4z"></path></svg></sc-if>
<sc-if value="{{{{ paused }}}}" hint-placeholder-val="{{{{ true }}}}"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4l13 8-13 8z"></path></svg></sc-if>
</button>
<button onClick="{{{{ next }}}}" aria-label="Next chapter" style="width:40px;height:40px;border-radius:50%;border:1px solid var(--schipline);background:transparent;color:var(--sbtn);cursor:pointer;display:flex;align-items:center;justify-content:center"><svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M16 5h2v14h-2zM4 5v14l11-7z"></path></svg></button>
<span style="margin-left:6px;font-size:14px;color:var(--sbody)">{{{{ status }}}}</span>
<button onClick="{{{{ restart }}}}" style="margin-left:auto;background:transparent;border:1px solid var(--schipline);color:var(--sbody);border-radius:999px;padding:8px 14px;font:500 13px Inter,sans-serif;cursor:pointer">Restart</button>
</div>
</div>
</section></div>
<footer id="resume" style="margin-top:32px;color:var(--muted2);font-size:14px">© 2026 Shubham Sayon · Built by me, with AI as my pair programmer.</footer>
<dc-import name="Guide" page="journey" hint-size="1px,1px"></dc-import>
</main>
</div>
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":1440,"height":1150}}}}'>
class Component extends DCLogic {{{JSM}
  constructor(p){{ super(p); this.state = {{ i: 0, p: 0, playing: false }}; }}
  componentDidMount() {{
    this.dur = 9000; this.last = Date.now();
    this.tick = setInterval(() => {{
      const now = Date.now(); const dt = now - this.last; this.last = now;
      const s = this.state; if (!s.playing) return;
      const D = [6, 13, 9, 9, 11, 13, 9, 12, 13, 15, 7]; const d = D[s.i] * 1000;
      let p = s.p + dt / d;
      if (p >= 1) {{ if (s.i < 10) this.setState({{ i: s.i + 1, p: 0 }}); else this.setState({{ p: 1, playing: false }}); }}
      else this.setState({{ p }});
    }}, 80);
  }}
  componentWillUnmount() {{ clearInterval(this.tick); }}
  renderVals() {{
    const Y = {json.dumps(YEARS)};
    const s = this.state; const n = Y.length;
    const flags = {{}}; for (let k = 0; k < n; k++) flags['s' + k] = s.i === k;
    const dk = this.getTheme() === 'dark';
    return {{ ...this.themeVals(), ...flags,
      stageVars: dk ? '--sbg:#0B1220;--sgrid:rgba(255,255,255,.06);--sink:#F8FAFC;--sbody:#CBD5E1;--skick:#FF8A5C;--skey:#FFB497;--schip:#1F2937;--schipline:#475569;--schiptext:#F8FAFC;--sctrl:#111827;--sline:#1E293B;--smuted:#94A3B8;--sseg:#334155;--sbtn:#F8FAFC' : '--sbg:#FFFFFF;--sgrid:rgba(15,23,42,.07);--sink:#0F172A;--sbody:#334155;--skick:#B93D12;--skey:#B93D12;--schip:#F1F5F9;--schipline:#CBD5E1;--schiptext:#0F172A;--sctrl:#F8FAFC;--sline:#E2E8F0;--smuted:#64748B;--sseg:#E2E8F0;--sbtn:#0F172A',
      counter: String(s.i).padStart(2, '0') + ' / ' + String(n - 1).padStart(2, '0'),
      segs: Y.map((y, k) => ({{ year: y, aria: 'Go to chapter ' + k + ', ' + y, pick: () => this.setState({{ i: k, p: 0 }}),
        fill: 'display:block;height:5px;border-radius:5px;background:#E5531F;width:' + (k < s.i ? 100 : (k === s.i ? Math.round(s.p * 100) : 0)) + '%',
        lab: 'font:500 11px JetBrains Mono,monospace;text-align:center;white-space:nowrap;overflow:hidden;color:' + (k === s.i ? '#FF8A5C' : '#64748B') }})),
      playing: s.playing, paused: !s.playing, playAria: s.playing ? 'Pause story' : 'Play story',
      status: s.playing ? 'Playing · chapter ' + s.i + ' of ' + (n - 1) : (s.i === n - 1 && s.p >= 1 ? 'The end. Thanks for watching!' : 'Paused · press play'),
      toggle: () => {{ this.last = Date.now(); if (s.i === n - 1 && s.p >= 1) this.setState({{ i: 0, p: 0, playing: true }}); else this.setState({{ playing: !s.playing }}); }},
      prev: () => this.setState({{ i: Math.max(0, s.i - 1), p: 0 }}),
      next: () => this.setState({{ i: Math.min(n - 1, s.i + 1), p: 0 }}),
      restart: () => {{ this.last = Date.now(); this.setState({{ i: 0, p: 0, playing: true }}); }}
    }};
  }}
}}
</script>
</body>
</html>
'''
open(P+'Journey.dc.html','w').write(html)
print(len(html))
