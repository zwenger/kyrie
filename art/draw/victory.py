"""The end of the final boss: the layers of his death, and the altarpiece of the hero who takes the Blood.
The frame is the one of the scenes, 2000x1125 from x -200. `web/src/death.js` moves the first ones, and `web/src/altar.js` lights the others."""
import math, random, re
import bosses, heroes, monsters
from shapes import *
from bosses import cage, crown, drip, fur, gem, king_skull, GO, GD, HO, N1, N2, N3, T1, T2
from scenes import FH, FW, X0, candle, flask, full, hero, hexc, lin, picture, poly

# ---- his death
K,DY=1.55,-5
def layer(o,defs='',style='',box=(X0,0,FW,FH)):
    "a drawing with nothing behind it"
    x,y,w,h=box
    return f'''<svg xmlns="http://www.w3.org/2000/svg" data-clear="" viewBox="{x} {y} {w} {h}" width="{w*.96:.0f}" height="{h*.96:.0f}">{style}<defs>
<clipPath id="lh"><rect x="-1200" y="-900" width="1450" height="2700"/></clipPath><clipPath id="rh"><rect x="250" y="-900" width="1200" height="2700"/></clipPath>{defs}</defs>{o}</svg>'''
def hall(near,far,edge,side=0):
    o=''
    for k,z in enumerate((2.6,2.0,1.55,1.2,.95)):
        t=k/4; l,d=hexc(far,near,t),hexc(far,near,min(1,t+.35))
        for f in(-1,1):
            X=lambda x:800+f*x/z; Y=lambda y:380+y/z
            o+=P(f"M{X(690)} {Y(400)}C{X(960)} {Y(120)} {X(900)} {Y(-520)} {X(0)} {Y(-860)}L{X(0)} {Y(-800)}C{X(800)} {Y(-460)} {X(850)} {Y(90)} {X(610)} {Y(400)}Z",l if f<0 else d)+L(f"M{X(620)} {Y(396)}C{X(856)} {Y(86)} {X(806)} {Y(-458)} {X(0)} {Y(-798)}",edge,3.2/z)
        o+=P(f"M{800-60/z:.0f} {380-860/z:.0f}L800 {380-740/z:.0f}L{800+60/z:.0f} {380-860/z:.0f}Z",l)
    o+=P(f"M{X0} 1125V860L420 540H1180L1800 860V1125Z",'url(#floor)')
    m=''
    if side: m=f'<linearGradient id="m" x1="{0 if side<0 else 1}" x2="{1 if side<0 else 0}" y1="0" y2="0"><stop offset="0" stop-color="#fff"/><stop offset=".72" stop-color="#000"/></linearGradient><mask id="k"><rect x="{X0}" width="{FW}" height="{FH}" fill="url(#m)"/></mask>'
    d=lin('floor',((0,far,1),(1,near,1)))+m
    return layer(full('#000')+(f'<g mask="url(#k)">{o}</g>' if side else o),d).replace(' data-clear=""','')
def body(alive):
    o=''
    # the cloak falls to the ground, wider than any man
    o+=sym([("M0 290C-110 290 -210 330 -262 420C-300 500 -318 620 -352 740H0Z",'#5d2247','#2b1024'),
            ("M0 330L-150 392L-196 740H0Z",'#2c1022','#180914'),
            ("M-262 420C-210 330 -110 290 0 290L-150 392L-196 740H-352C-318 620 -300 500 -262 420Z",'#7a2f5c','#38152e'),
            ("M-150 392L-196 740",GO,GD,6),("M-236 470C-262 560 -268 650 -290 740M-196 430C-216 540 -222 640 -240 740",'#5d2247','#230d1e',7)])
    o+=fur(250,356,1.32)
    if alive: o+=E(250,482,210,170,'url(#r)')
    c=cage(250,410,1.12,4); g=gem(250,410+64*1.12,1.12*1.02)
    assert c.endswith(g); o+=c[:-len(g)]
    o+=king_skull(250,248,1.5,jaw=12 if alive else 20,under=alive)
    for f in(1,-1):
        l,d=(B,T1) if f==1 else (BD,T2); g=''
        g+=L("M-262 612L-176 520",l,26)+L("M-252 624L-176 536",d,10)+P("M-300 560C-262 548 -236 566 -222 588L-236 640L-262 690H-330Z",'#8f3c6d' if f==1 else '#451b39')+L("M-222 588L-236 640L-262 690",GO if f==1 else GD,6)
        g+=P("M-196 512L-158 474L-128 500L-146 540L-182 548Z",l)
        for (a,b),(c1,e),(p,q) in (((-160,478),(-122,452),(-84,470)),((-146,492),(-104,474),(-66,494)),((-140,510),(-98,500),(-62,518)),((-146,530),(-108,526),(-76,542))):
            g+=L(f"M{a} {b}L{c1} {e}",d,13)+L(f"M{c1} {e}L{p} {q}",l,11)+E(c1,e,7.5,7.5,l)
            if alive: g+=L(f"M{p-6} {q+2}L{p+3} {q+4}",'#ff8a68' if f==1 else '#c43a38',5)
        o+=f'<g transform="translate(250 0) scale({f} 1)">{g}</g>'
    if alive:
        for f in(1,-1):
            a,b=(N1,N3) if f==1 else (N2,N1)
            o+=f'<g transform="translate(250 0) scale({f} 1)">'+P("M-76 262Q-60 256 -46 263Q-32 270 -20 262C-24 282 -34 293 -48 291C-64 289 -74 276 -76 262Z",a)+P("M-76 262Q-60 256 -46 263Q-32 270 -20 262L-21 267Q-33 275 -46 268Q-60 261 -75 267Z",b)+drip(-56,286,46,6,a)+drip(-34,288,24,4.5,a)
            for x,y,h,w in((-43,344,56,6),(-24,347,30,5),(-8,350,44,5.5)): o+=drip(x,y,h,w,a)
            o+='</g>'
    return layer(f'<g transform="translate({800-250*K} {DY}) scale({K})">{o}</g>',glow('r','#ff3a30',.95))
def arms_up():
    "the hero from behind, with both hands up"
    hx,hy=0,200; o=''
    for f in(-1,1): o+=P(f"M{hx+f*6} {hy-150}C{hx+f*50} {hy-190} {hx+f*52} {hy-260} {hx+f*34} {hy-330}L{hx+f*14} {hy-326}C{hx+f*26} {hy-260} {hx+f*20} {hy-210} {hx-f*8} {hy-180}Z",'#33405c' if f<0 else '#161a2b')+L(f"M{hx+f*25} {hy-332}L{hx+f*30} {hy-362}",'#ead6b8' if f<0 else '#b58d74',15)+L(f"M{hx+f*31} {hy-362}L{hx+f*26} {hy-384}",'#ead6b8' if f<0 else '#b58d74',12)
    return o+hero(hx,hy,1.28,'#ff8a68','#c43a38','#ffc8a8',False)
def piece(o,w,h,defs=''): return layer(o,defs,box=(-w/2,-h/2,w,h))
def death_violet(): return hall('#1c1030','#5b3f8f','#b79cf0',-1)
def death_green(): return hall('#0e1c12','#3f7038','#a6e27c',1)
def death_red(): return hall('#22070c','#8a1f22','#ff8a68')
def death_alive(): return body(True)
def death_dead(): return body(False)
def death_crown(): return piece(crown(0,105,1.5*K),480,560)
def death_gem(): return piece(gem(0,0,1.12*1.02*K),260,260)
def death_blood(): return piece(flask(0,0,1.75),300,340,glow('beatin','#ffb070',.7))
def death_hero(): return piece(hero(0,200,1.28,'#c9a6ff','#7fc062','#e7dcff',True),320,440)
def death_raised(): return piece(arms_up(),320,440)

# ---- the altarpiece
LEAD='#0b0810'
def lancet(cx,y0,w,y1,k=.95):
    "a pointed window"
    h=w/2; s=y0+w*k; return f"M{cx-h} {y1}V{s:.0f}C{cx-h} {y0+w*k*.45:.0f} {cx-h*.45:.0f} {y0+w*.16:.0f} {cx} {y0}C{cx+h*.45:.0f} {y0+w*.16:.0f} {cx+h} {y0+w*k*.45:.0f} {cx+h} {s:.0f}V{y1}Z"
def quarry(rnd,x0,y0,x1,y1,s,cols):
    "small diamonds of glass"
    o=''; ny=int((y1-y0)/s)+2; nx=int((x1-x0)/s*1.4)+2
    for j in range(-1,ny*2):
        for i in range(-1,nx):
            x=x0+i*s*.72+(j%2)*s*.36; y=y0+j*s*.5; o+=P(f"M{x:.1f} {y-s*.5:.1f}L{x+s*.36:.1f} {y:.1f}L{x:.1f} {y+s*.5:.1f}L{x-s*.36:.1f} {y:.1f}Z",rnd.choice(cols))
    return o
def rays(rnd,cx,cy,R0,n,a,b):
    "wedges of glass around the Blood, in rings"
    o=''; rs=[0,95,190,300,430,580,R0]
    for k in range(len(rs)-1,0,-1):
        for i in range(n):
            t0,t1=2*math.pi*(i+(k%2)*.0)/n,2*math.pi*(i+1)/n; r=rs[k]
            c=a[i%2] if k<4 else b[i%2]; c=hexc(c,b[1] if k<4 else '#000000',(0,0,.12,.3,0,.12,.25)[k]); c=hexc(c,'#ffffff' if rnd.random()<.5 else '#000000',rnd.uniform(0,.13))
            o+=poly([(cx,cy),(cx+math.cos(t0)*r,cy+math.sin(t0)*r),(cx+math.cos((t0+t1)/2)*r*1.02,cy+math.sin((t0+t1)/2)*r*1.02),(cx+math.cos(t1)*r,cy+math.sin(t1)*r)],c)
    return o
# Each piece of glass has its line of lead.
STYLE=f'''<style>.lead [fill]:not([fill=none]):not([fill^=url]){{stroke:{LEAD};stroke-width:4.5;paint-order:stroke;stroke-linejoin:round}}
.fine [fill]:not([fill=none]):not([fill^=url]){{stroke:{LEAD};stroke-width:6;paint-order:stroke;stroke-linejoin:round}}</style>'''
GLASS='''<filter id="glass" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".012 .03" numOctaves="3" seed="8"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 .96  0 0 0 0 .86  1.5 0 0 0 -.62"/></filter>
<filter id="shade" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".02 .012" numOctaves="3" seed="3"/><feColorMatrix values="0 0 0 0 .02  0 0 0 0 .01  0 0 0 0 .05  0 1.7 0 0 -.7"/></filter>'''
def figure(mod,name):
    "the drawing of a card without its background, and its gradients with names of their own"
    got={}; old=mod.card
    mod.card=lambda body,mid,edge,defs='',*a,**k: got.update(b=body,d=defs) or ''
    try: getattr(mod,name)()
    finally: mod.card=old
    fix=lambda t:re.sub(r'(url\(#|id=")(?!lh|rh)',lambda m:m[1]+name+'-',t)
    return fix(got['b'][got['b'].index('/>')+2:]),fix(got['d'])   # the first shape is the glow behind
# centre, top, width and bottom of each window. `web/src/altar.js` has them too
WIN=[(800,26,404,850),(454,120,222,800),(196,196,222,770),(1146,120,222,800),(1404,196,222,770)]
def window(i,inside,defs=''):
    cx,y0,w,y1=WIN[i]; d=lancet(cx,y0,w,y1)
    body=f'<g clip-path="url(#w)">{inside}<rect x="{cx-w}" y="0" width="{2*w}" height="{y1}" filter="url(#glass)" opacity=".13"/><rect x="{cx-w}" y="0" width="{2*w}" height="{y1}" filter="url(#shade)" opacity=".34"/></g>'
    # iron bars, and a border of small panes
    bars=''.join(L(f"M{cx-w/2} {y}H{cx+w/2}",LEAD,5) for y in range(int(y0+w*1.0),y1-40,150)) if i else ''
    return layer(body+L(d,LEAD,30)+f'<path d="{d}" fill="none" stroke="#c8963a" stroke-width="18" stroke-dasharray="44 4"/><path d="{d}" fill="none" stroke="#f0cd7c" stroke-width="18" stroke-dasharray="20 76"/><path d="{d}" fill="none" stroke="#8f6326" stroke-width="18" stroke-dasharray="20 76" stroke-dashoffset="-52"/>'+L(d,LEAD,4),f'<clipPath id="w"><path d="{d}"/></clipPath>{GLASS}{defs}',STYLE,(cx-w/2-16,y0-24,w+32,y1-y0+40))
# ---- the saints
HERO={
 'priestess':dict(m=('#c0322a','#6b161c'),t=('#f3ead6','#b3a48c'),i=('#e0574a','#8a1f22'),sk=('#ead6b8','#b58d74'),bg=(('#ffd873','#e79b34'),('#1c4f86','#123a6c')),cuff=(GO,GD)),
 'rogue':dict(m=('#5a60b8','#2a2c66'),t=('#96603a','#54331f'),i=('#777ed6','#3a3d86'),sk=('#6d4326','#3a2117'),bg=(('#ffd873','#e9793a'),('#7b1f2c','#551420')),cuff=('#c0392b','#7a1c1f')),
 'mage':dict(m=('#b5532b','#66291c'),t=('#d9793a','#86411f'),i=('#d9793a','#86411f'),sk=('#d8a982','#96664f'),bg=(('#ffe08a','#d9a63c'),('#1d6a62','#124a48')),cuff=(GO,GD)),
 'crusader':dict(m=('#b52a26','#66161a'),t=('#3a62a0','#203c66'),i=('#d5dad8','#717e86'),sk=('#c9d0d0','#717e86'),bg=(('#ffd873','#e08a3a'),('#3a2f78','#281f58')),cuff=(GO,GD))}
def saint(name,free=0):
    "with the Blood in both hands. With `free`, the arm of that side goes up instead, and the other hand rests on the chest"
    c=HERO[name]; o=''
    o+=sym([("M0 292C-70 292 -122 316 -142 372C-164 450 -176 660 -192 872C-150 896 -60 888 0 888Z",*c['m']),
            ("M0 300C-34 304 -58 330 -62 380C-70 560 -78 730 -90 862C-60 874 -30 872 0 872Z",*c['t']),
            ("M-62 340C-90 420 -96 620 -114 874L-90 862C-78 730 -70 560 -62 380Z",GO,GD),
            ("M-124 470C-140 640 -146 760 -160 878",LEAD,LEAD,3.5),("M-148 480C-166 660 -172 760 -182 874",LEAD,LEAD,3.5),("M-34 560C-38 700 -44 780 -52 868",LEAD,LEAD,3.5),("M-14 560C-16 700 -18 780 -20 870",LEAD,LEAD,3.5)])
    if name=='rogue': o+=''.join(L(f"M234 {y}L266 {y+18}M266 {y}L234 {y+18}",'#e8d3a6',3.5) for y in(600,650,700,750))
    if name=='crusader':
        for k,(l,r) in enumerate((('#8d989d','#434f59'),('#aab4b8','#59666f'),('#d5dad8','#7d8990'))):
            y=30*(2-k)+4; o+=sym([(f"M-62 {300+y}C-110 {282+y} -152 {304+y} -166 {366+y}C-138 {350+y} -100 {350+y} -70 {362+y}Z",l,r)])
    # sleeves: down from the shoulders, and in to the Blood
    lower=(("M-128 350C-172 400 -186 480 -170 540C-140 580 -84 566 -40 540L-46 486C-80 500 -104 496 -108 480C-104 440 -92 400 -80 372Z",c['i']),("M-40 540L-46 486L-26 480L-20 532Z",c['cuff']))
    for f in(-1,1):
        if f!=free: o+=f'<g transform="translate(250 0) scale({-f} 1)">'+''.join(P(d,k[f>0]) for d,k in lower)+'</g>'
    # head
    o+={'priestess':lambda:heroes.priestess_hair()+heroes.priestess_face(),'rogue':heroes.rogue_head,'mage':heroes.mage_head,'crusader':heroes.crusader_head}[name]()
    skin=lambda f:c['sk'][f>0]
    hand=lambda f:f'<g transform="translate(250 0) scale({-f} 1)">'+''.join(P(f"M-22 {520-k*13}L-52 {508-k*13}Q-60 {500-k*13} -52 {497-k*13}L-18 {509-k*13}Z",skin(f)) for k in range(4))+P("M-26 534C-40 530 -52 522 -56 512L-20 522L-6 532Z",skin(f))+'</g>'
    if free:
        up=P("M52 352C40 300 44 220 66 150L112 158C122 230 132 300 128 372C104 400 70 392 52 352Z",c['i'][free>0])+P("M62 152L116 160L120 134L66 124Z",c['cuff'][free>0])
        up+=P("M70 126C66 104 70 84 84 72L112 82C122 100 120 118 114 134Z",skin(free))+''.join(P(f"M{74+k*11} {84-k*2}L{78+k*12} {46-k*3}Q{84+k*12} {40-k*3} {88+k*12} {48-k*3}L{86+k*11} {86-k*2}Z",skin(free)) for k in range(3))
        return o+hand(-free)+f'<g transform="translate(250 0) scale({free} 1) translate(24 0)">{up}</g>'
    # no lead inside the Blood: it is the light
    return o+E(250,470,150,150,'url(#blood)')+plain(flask(250,468,1.02))+hand(-1)+hand(1)
def plain(o): return re.sub(r'(fill="(?!none)[^"]*")',r'\1 style="stroke:none"',o)
def halo():
    "a die, seen from a corner, behind the head"
    r=150; pt=lambda k,q:(250+math.cos(math.pi/6+k*math.pi/3)*q,208+math.sin(math.pi/6+k*math.pi/3)*q)
    o=poly([pt(k,r) for k in range(6)],GO)
    for k in range(6): o+=poly([pt(k,r-12),pt(k+1,r-12),(250,208)],('#fff0bf','#f0c860')[k%2])
    for k in range(6):
        x,y=pt(k,r-34); o+=E(x,y,10,10,'#b3202a')
    return o
LIGHTS=glow('blood','#ffdca0',.95)+glow('beatin','#ffb070',.7)+glow('fl','#ffd070',.9)
def fallen(x,y,k):
    "his cloak, his skull and his crown"
    return P("M-160 930C40 900 460 900 660 930V1200H-160Z",'#4a1c38')+P("M250 908C360 908 520 912 660 930V1200H250Z",'#2b1024')+king_skull(x,y,.92*k,-7,8)+at(x+148*k,y+28*k,24,crown(0,0,.82*k))
def altar(name):
    "one hero on the skull of the final boss, with the Blood"
    rnd=random.Random(3); cx,*_=WIN[0]; T=f'translate({cx-250*.77} 44) scale(.77)'
    return window(0,f'<g transform="{T}"><g class="fine">{rays(rnd,250,468,900,24,*HERO[name]["bg"])}</g><g class="lead">{halo()}{fallen(250,944,1)}{saint(name)}</g></g>',LIGHTS)
def altar_two(a,b):
    "two heroes hold it up together"
    rnd=random.Random(3); cx,*_=WIN[0]; T=f'translate({cx-250*.77} 44) scale(.77)'; k=.68
    two=''.join(f'<g transform="translate({250+f*118-250*k} {892-888*k}) scale({k})">{halo()}{saint(n,-f)}</g>' for f,n in((-1,a),(1,b)))
    return window(0,f'<g transform="{T}"><g class="fine">{rays(rnd,250,262,1000,24,HERO[a]["bg"][0],HERO[b]["bg"][1])}</g><g class="lead">{fallen(250,944,1)}{two}</g>{E(250,262,170,170,"url(#blood)")}<g class="lead">{plain(flask(250,256,1.12))}</g></g>',LIGHTS)
def side(i,boss,small,cols):
    rnd=random.Random(i); cx,y0,w,y1=WIN[i]; bb,bd=figure(bosses,boss); mb,md=figure(monsters,small)
    k=.52; k2=.40; cut=y1-228
    o=f'<g class="fine">{quarry(rnd,cx-w/2,y0,cx+w/2,y1,44,cols)}</g>'
    o+=f'<g class="lead"><g transform="translate({cx-250*k} {cut-606*k}) scale({k})">{bb}</g></g>'
    o+=R(cx-w/2,cut,w,240,hexc(cols[0],'#000000',.35))+f'<g class="fine">{quarry(rnd,cx-w/2,cut+10,cx+w/2,y1,30,[hexc(c,"#c02a2a",.45) for c in cols])}</g>'
    o+=f'<g class="lead"><g transform="translate({cx-250*k2} {y1-606*k2}) scale({k2})">{mb}</g></g>'+R(cx-w/2,cut-9,w,18,'#c89a3c')+L(f"M{cx-w/2} {cut-9}H{cx+w/2}M{cx-w/2} {cut+9}H{cx+w/2}",LEAD,5)
    return window(i,o,bd+md)
def wall():
    rnd=random.Random(11); o=full('#0f0b15')
    y=0; j=0
    while y<900:
        h=rnd.choice((44,52,60)); x=X0-rnd.uniform(0,90)
        while x<X0+FW:
            w=rnd.uniform(90,170); t=max(0,1-math.hypot((x+w/2-800)/950,(y-420)/620)); o+=R(round(x),y,round(w-4),h-4,hexc('#14101c','#332b42',t*.8+rnd.uniform(0,.12)),3); x+=w
        y+=h; j+=1
    for i,(cx,y0,w,y1) in enumerate(WIN):
        for g,c in ((118,'#0c0911'),(100,'#3a3249'),(74,'#5b5170'),(58,'#241d30'),(44,'#776b8c')):
            d=lancet(cx,y0,w,y1); o+=L(d,c,g)
        # light from the left on the stone
        o+=P(lancet(cx,y0,w,y1),'#07050a')
        o+=R(cx-w/2-62,y1+6,w+124,26,'#6b5f80',3)+R(cx,y1+6,w/2+62,26,'#3b3349',3)+R(cx-w/2-50,y1+32,w+100,14,'#1d1726')
    # piers with thorns of stone between the windows
    for x,t in((645,150),(955,150),(345,250),(1255,250),(78,300),(1522,300)):
        o+=poly([(x-14,t),(x,t-86),(x+14,t),(x+14,900),(x-14,900)],'#4d4460')+poly([(x,t-86),(x+14,t),(x+14,900),(x,900)],'#2a2338')
        for y in range(int(t)+40,860,120): o+=poly([(x-24,y),(x,y-14),(x+24,y),(x,y+16)],'#746889')+poly([(x,y-14),(x+24,y),(x,y+16)],'#3d354d')
    # the altar, with the candles of whoever came before
    o+=P(f"M{X0} 900H{X0+FW}V1125H{X0}Z",'#0c0911')+R(X0,898,FW,10,'#4d4460')
    xs=[x for x in range(-170,1790,30)]
    for x in xs:
        x+=rnd.uniform(-9,9); h=rnd.uniform(16,62)*(1.1-.3*math.cos((x-800)/300)); o+=candle(round(x),round(912+rnd.uniform(0,10)),.62,round(h))
    o+=P(f"M{X0} 925H{X0+FW}V1125H{X0}Z",'url(#dark)')
    return picture(o,lin('dark',((0,'#0a060c',0),(.25,'#0a060c',.9),(1,'#0a060c',1))),.72)
V=['#4b2f7d','#5a3a92','#3a2466','#6b4aa8','#432a74']; N=['#2f6a35','#3c8040','#245428','#4c9450','#2a5f45']
A=['#8a5a1e','#a8742c','#6d4416','#bd8a3c','#7d4f28']; S=['#234f86','#2f64a0','#1b3f6d','#3d78b5','#28486f']
def altar_wall(): return wall()
def altar_ghoul(): return side(1,'ghoul','goblin_warrior',A)
def altar_spider_queen(): return side(2,'spider_queen','giant_rat',N)
def altar_cursed_dragon(): return side(3,'cursed_dragon','skeleton_soldier',V)
def altar_kings_guard(): return side(4,'kings_guard','wraith',S)
def altar_priestess(): return altar('priestess')
def altar_rogue(): return altar('rogue')
def altar_mage(): return altar('mage')
def altar_crusader(): return altar('crusader')
# The names are in the order of the alphabet, so each couple has one.
def altar_mage_priestess(): return altar_two('mage','priestess')
def altar_mage_rogue(): return altar_two('mage','rogue')
def altar_priestess_rogue(): return altar_two('priestess','rogue')
def altar_crusader_mage(): return altar_two('crusader','mage')
def altar_crusader_priestess(): return altar_two('crusader','priestess')
def altar_crusader_rogue(): return altar_two('crusader','rogue')
