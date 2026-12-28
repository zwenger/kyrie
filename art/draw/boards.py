"""The two sides of the dungeon board, the hero board and the campaign sheet.
Symbols such as #i-hp and #s-monster come from web/src/icons.js; scripts/art.mjs adds them to the page."""
import random
from shapes import *
from rooms import glows, stone_arch, hole
import emblems
INK,PAPER,PAPER2='#2a2023','#efe5cc','#e0d0a8'
FONT="font-family:Georgia,'Times New Roman',serif"

# ---- the two scenes
def hexc(a,b,t): return '#%02x%02x%02x'%tuple(round(int(a[i:i+2],16)+(int(b[i:i+2],16)-int(a[i:i+2],16))*t) for i in (1,3,5))
def torch(x,y,s=1):
    return E(x,y-14*s,46*s,52*s,'url(#green)')+P(f"M{x-5*s} {y}H{x+5*s}L{x+2*s} {y+34*s}H{x-2*s}Z",'#1c1518')+R(x-8*s,y-4*s,16*s,7*s,'#3d3036',2)+flame(x,y-4*s,s*1.05,'#5fae8e','#d9f2dc')
def niche(x,y,s=1,rot=0):
    return hole(x,y+26*s,20*s,y-14*s,'#140f13')+skull(x,y+6*s,.27*s,'#cfc3ab','#857a6c','#140f13',rot,False)
def terrace(xa,ya,xb,yb,n,far,l,d):
    "a rock shelf at (xa,ya) with stairs down to (xb,yb); far is the edge where the lower shelf ends"
    step=(xb-xa)/n; rise=(yb-ya)/n; start=0 if xa<xb else 500
    o=P(f"M{start} {ya}H{xa}"+''.join(f"V{ya+rise*(k+1):.1f}H{xa+step*(k+1):.1f}" for k in range(n))+f"H{far}V700H{start}Z",f'url(#{l})')
    o+=R(min(start,xa),ya,abs(xa-start),5,d)
    for k in range(n):
        x=xa+step*k; o+=R(min(x,x+step),ya+rise*(k+1),abs(step),5,d)
    return o+R(min(xb,far),yb,abs(far-xb),5,d)
def dungeon():
    defs=glows(green=('#7fd0ac',.42),pit=('#000000',.9))+''.join(f'<linearGradient id="{i}" x1="0" y1="0" x2="1" y2=".5"><stop offset="0" stop-color="{a}"/><stop offset="1" stop-color="{b}"/></linearGradient>' for i,a,b in (('r1','#6d6069','#3a3038'),('r2','#857682','#54464f'),('r3','#a8988f','#5f5254')))
    # a round vault, its ribs, and two rows of columns
    o=E(250,330,300,330,'#372e39')+E(250,350,236,270,'#2a222c')
    for x,l,r in ((232,'#6a5d67','#453a44'),(330,'#5a4e58','#3a3039')):
        o+=R(x-15,120,15,400,l)+R(x,120,15,400,r)+''.join(R(x+k,140,2.5,380,'#2a222c') for k in(-9,-2,6))+R(x-24,128,48,12,l)+R(x-19,118,38,10,r)
    for x,h in ((20,120),(58,88),(92,60),(150,46),(196,82),(280,58),(372,76),(414,132),(446,92),(484,150)): o+=P(f"M{x-17} 0L{x} {h+70}L{x+17} 0Z",'#171116')
    o+=terrace(150,246,390,372,7,500,'r1','#8d7f88')
    o+=stone_arch(80,246,30,186,11,('#857682','#75676f'),('#5c4f59','#4e434c'),7)+hole(80,246,30,186,'#100b0f')+torch(24,190,.8)+torch(136,190,.8)
    o+=niche(206,344)+niche(56,330)+niche(118,372,.9,14)
    o+=terrace(340,402,120,520,7,0,'r2','#a99aa4')
    o+=stone_arch(436,402,27,346,10,('#a99aa4','#978792'),('#6d5f69','#5d505a'),7)+hole(436,402,27,346,'#100b0f')
    o+=niche(236,520,1.05)+niche(372,440,.9,-12)
    o+=terrace(112,552,300,664,6,500,'r3','#d5c6b2')
    o+=stone_arch(392,664,52,540,17,('#c6b6a2','#b1a08d'),('#87766c','#75655d'),11)+hole(392,664,52,540,'#0a070a')+torch(312,560,1.15)+torch(474,560,1.15)
    o+=niche(40,626,1.1)
    # somebody took their shoes off before the door
    for x in (243,257): o+=P(f"M{x-6} 632H{x+1}V639Q{x+10} 641 {x+10} 646H{x-6}Z",'#6b1f22')+R(x-6,631,7,3,'#1a1014')
    return card(o,'#4a3f4b','#140f14',defs,.3,foot=False)
def tower():
    rnd=random.Random(7); o=''
    for _ in range(64):
        x,y,s=rnd.uniform(6,494),rnd.uniform(6,560),rnd.choice((1.5,2,2.5,4,6))
        o+=P(f"M{x:.0f} {y-s:.1f}L{x+s*.3:.1f} {y-s*.3:.1f}L{x+s:.1f} {y:.0f}L{x+s*.3:.1f} {y+s*.3:.1f}L{x:.0f} {y+s:.1f}L{x-s*.3:.1f} {y+s*.3:.1f}L{x-s:.1f} {y:.0f}L{x-s*.3:.1f} {y-s*.3:.1f}Z",'#d8d2c0',f'opacity="{rnd.uniform(.35,.9):.2f}"')
    # hills, then a tower of five faces that narrows as it climbs
    o+=P("M0 590C90 540 150 610 250 590S420 540 500 580V700H0Z",'#1b2029')+E(250,330,240,360,'url(#haze)')
    half=lambda y:86+72*(max(y,0)/660)**1.3
    cuts=(-1,-.72,-.26,.3,.76,1); cols=('#a7a596','#c9c3ac','#aaa394','#79746f','#514d51')
    face=lambda u0,u1,y0,y1,c:P(f"M{250+u0*half(y0):.1f} {y0}L{250+u1*half(y0):.1f} {y0}L{250+u1*half(y1):.1f} {y1}L{250+u0*half(y1):.1f} {y1}Z",c)
    for k in range(5):
        for y in range(0,660,60): o+=face(cuts[k],cuts[k+1],y,y+60,cols[k])
        for y in range(18,660,44):
            if rnd.random()<.62:
                u=rnd.uniform(cuts[k]+.02,cuts[k+1]-.14); o+=R(250+u*half(y),y,rnd.uniform(12,20),7,hexc(cols[k],'#2a262a',.18),1)
    def window(u,y,s=1,sk=False):
        x=250+u*half(y); g=hole(x,y+24*s,12*s,y-10*s,'#120f14')+R(x-16*s,y+24*s,32*s,5*s,'#e0d8c0' if u<.3 else '#8f8982')
        return g+(skull(x,y+9*s,.17*s,'#cfc3ab','#857a6c','#120f14',0,False) if sk else '')
    # between the turns of the stair, so that none is hidden
    for w in ((-.49,116),(.02,126),(.53,98),(-.86,308,1,True),(-.49,290),(.02,262,1.1,True),(.53,232),(.88,222),(-.49,470,1.1),(.02,442,1.1),(.53,436),(.88,396)): o+=window(*w)
    # the stair climbs around the outside
    for y0,y1 in ((600,462),(398,276),(222,116),(66,-30)):
        n=15; pts=[]
        for k in range(n+1):
            t=k/n; y=y0+(y1-y0)*t; pts.append((250+(-1.13+2.26*t)*half(y),y))
        for k in range(n):
            (xa,ya),(xb,yb)=pts[k],pts[k+1]; t=k/(n-1); c=hexc('#ded5ba','#655e60',t)
            o+=P(f"M{xa:.1f} {ya:.1f}H{xb:.1f}V{yb+27:.1f}L{xa:.1f} {ya+27:.1f}Z",hexc(c,'#1b171c',.42))+R(round(xa,1),round(ya,1),round(xb-xa,1)+.6,8,c)+P(f"M{xa:.1f} {ya+27:.1f}L{xb:.1f} {yb+27:.1f}V{yb+38:.1f}L{xa:.1f} {ya+38:.1f}Z",'#120f14','opacity=".4"')
    # the way in, between two columns
    o+=stone_arch(250,664,32,592,12,('#ded5ba','#c9c0a6'),('#8b847c','#77706b'),9)+hole(250,664,32,592,'#0c090c')
    for x in (190,310): o+=R(x-9,560,9,104,'#e6dec6')+R(x,560,9,104,'#a39b8c')+R(x-14,550,28,11,'#efe7d0')+R(x-14,656,28,9,'#cfc6ae')
    o+=P("M40 700C70 668 150 660 250 662S440 668 470 700Z",'#2c2c2d')+P("M212 700L226 664H274L288 700Z",'#6a645d')
    # green climbs the walls, as in the story
    for d,leaves in (("M118 668C104 610 134 580 124 530S150 470 136 430",((112,636),(124,600),(128,566),(121,536),(136,500),(146,470),(134,440))),("M384 668C398 620 366 592 378 548S362 500 368 480",((394,640),(384,606),(370,580),(380,552),(368,520),(368,490)))):
        o+=L(d,'#2f5d49',5)
        for i,(x,y) in enumerate(leaves): o+=at(x,y,-40 if i%2 else 215,P("M0 0C8 -10 22 -8 27 0C20 8 8 9 0 0Z",'#4f9270' if i%2 else '#397357'))
    # somebody left by the window; the sheets were not long enough
    x=250+.53*half(232)
    o+=L(f"M{x:.0f} 256C{x+5:.0f} 285 {x-4:.0f} 315 {x+2:.0f} 345S{x-3:.0f} 375 {x+1:.0f} 388",'#efe6d0',7)
    for y in (284,312,340,368): o+=E(round(x+1),y,7,5,'#c9b999')
    o+=P(f"M{x-3:.0f} 384L{x-9:.0f} 406L{x+1:.0f} 400L{x+9:.0f} 408L{x+4:.0f} 384Z",'#efe6d0')
    return card(o,'#34405a','#0b0d16',glows(haze=('#8fa0b8',.3)),.45,foot=False)

# ---- printed parts
def use(kind,name,x,y,s): return f'<use href="#{kind}-{name}" x="{x}" y="{y}" width="{s}" height="{s}"/>'
def icon(name,x,y,s): return use('i',name,x,y,s)
def text(x,y,s,t,c=INK,anchor='start',more=''): return f'<text x="{x}" y="{y}" font-size="{s}" fill="{c}" text-anchor="{anchor}" style="{FONT};{more}">{t}</text>'
CAPS='font-variant:small-caps;font-weight:700;letter-spacing:.04em'
def banner(x,y,w,h,label,name=''):
    "a torn strip with a swallow tail"
    t=f"M{x} {y}H{x+w*.31}L{x+w*.33} {y+6}L{x+w*.345} {y}H{x+w*.7}L{x+w*.715} {y+5}L{x+w*.73} {y}H{x+w}L{x+w-24} {y+h/2}L{x+w} {y+h}H{x+w*.62}L{x+w*.61} {y+h-7}L{x+w*.595} {y+h}H{x+w*.24}L{x+w*.23} {y+h-5}L{x+w*.215} {y+h}H{x}Z"
    inner=f'<tspan style="{CAPS}">{label}</tspan>'+(f'<tspan> {name}</tspan>' if name else '')
    return P(t,'#000','opacity=".35" transform="translate(0 6)"')+P(t,'#f1e6c6')+P(f"M{x} {y+h*.72}H{x+w*.97}L{x+w} {y+h}H{x}Z",'#dcc894','opacity=".45"')+text(x+34,y+h*.68,28 if name else 36,inner)
def slab(x,y,s,n,seed,boss=False):
    "one area: a worn stone with cracks"
    r=random.Random(seed); j=lambda v:v+r.uniform(-3.5,3.5)
    edge=[(0,0),(.35,.01),(.7,-.01),(1,0),(1.01,.4),(.99,.75),(1,1),(.6,1.01),(.3,.99),(0,1),(-.01,.6),(.01,.3)]
    shape='M'+'L'.join(f"{j(x+a*s):.1f} {j(y+b*s):.1f}" for a,b in edge)+'Z'
    side=r.randrange(4); a,b=r.uniform(.25,.45),r.uniform(.55,.8)
    turn=[lambda u,v:(u,v),lambda u,v:(1-u,v),lambda u,v:(u,1-v),lambda u,v:(1-u,1-v)][side]
    q=lambda u,v:"%.1f %.1f"%(x+turn(u,v)[0]*s,y+turn(u,v)[1]*s)
    crack=L(f"M{q(0,b)}L{q(.18,b-.12)}L{q(.3,.2)}L{q(a+.1,0)}M{q(.18,b-.12)}L{q(.1,.2)}L{q(0,.16)}",'#4b4358',2.6)
    o=P(shape,'#000','opacity=".4" transform="translate(3 6)"')+P(shape,'#8d85a0')+P(f"M{x+s*.5} {y+3}H{x+s-3}V{y+s-3}H{x+s*.5}Z",'#756d89')+crack
    o+=text(x+s/2,y+s*.66,46,n,'#fbf5e6','middle','font-weight:700;font-variant-numeric:lining-nums;paint-order:stroke;stroke:#5c5470;stroke-width:5px')
    return o+(use('s','boss',x+s-34,y-28,62) if boss else '')
def cell(x,y,s,label,l,d,ink=INK,notched=False,size=.44):
    shape=NOTCH(x,y,s) if notched else f"M{x} {y}H{x+s}V{y+s}H{x}Z"
    return P(shape,l)+P(f"M{x} {y+s-5}H{x+s}V{y+s}H{x}Z" if not notched else '',d)+(text(x+s/2,y+s*.64,s*size,label,ink,'middle') if label!='' else '')
def NOTCH(x,y,s):
    r=s*.1
    return f"M{x+r} {y}H{x+s-r}A{r} {r} 0 0 0 {x+s} {y+r}V{y+s-r}A{r} {r} 0 0 0 {x+s-r} {y+s}H{x+r}A{r} {r} 0 0 0 {x} {y+s-r}V{y+r}A{r} {r} 0 0 0 {x+r} {y}Z"
def death(x,y,s): return P(NOTCH(x,y,s),'#7d161d')+skull(x+s/2,y+s*.5,s*.0056,'#f4ead3','#cdbb98','#7d161d')
def sheet(w,h,body,defs=''):
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}"><defs>
<radialGradient id="paper" cx=".5" cy=".45" r=".75"><stop offset="0" stop-color="#f6eed9"/><stop offset=".7" stop-color="{PAPER}"/><stop offset="1" stop-color="#d3bf92"/></radialGradient>
<filter id="fibre" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="2" seed="9"/><feColorMatrix values="0 0 0 0 .35  0 0 0 0 .25  0 0 0 0 .12  0 0 0 .8 -.42"/></filter>{defs}</defs>
<rect width="{w}" height="{h}" fill="url(#paper)"/>{body}<rect width="{w}" height="{h}" filter="url(#fibre)" opacity=".22"/></svg>'''
def nested(svg,x,y,w,h,prefix):
    "a whole drawing inside another; its ids get a prefix so that they do not clash"
    import re
    svg=re.sub(r'id="([\w-]+)"',lambda m:f'id="{prefix}{m[1]}"',svg)
    svg=re.sub(r'url\(#([\w-]+)\)',lambda m:f'url(#{prefix}{m[1]})',svg)
    return re.sub(r' width="\d+" height="\d+">',f' x="{x}" y="{y}" width="{w}" height="{h}">',svg,count=1)
def dungeon_side(title,scene,floors,no_falls=False):
    "floors: (label, name, [(area, place across, place down, boss)]) from top to bottom"
    H2=1740
    o=R(0,0,520,H2,'#241a22')+nested(scene,0,0,520,728,'z')+R(0,722,520,H2-722,'#2b2029')
    o+=banner(0,44,484,64,title)+(icon('no-fall',392,52,46) if no_falls else '')
    for k,(label,name,areas) in enumerate(floors):
        y=716+k*256
        o+=banner(0,y,492,58,label,name)
        for n,across,down,boss in areas: o+=slab(46+across*140,y+88+down*24,104,n,n*13+len(title),boss)
    o+=R(520,0,6,H2,'#120c10')
    o+=icon('hp',578,54,42)+text(630,87,34,'PV del Monstruo',more=CAPS)
    for v in range(1,51):
        i=50-v; o+=cell(555+(i//13)*110,132+(i%13)*121,86,v,'#b92d2c','#8a1c23','#240c0e')
    return sheet(1000,H2,o+death(555+330,132+11*121,86))
def dungeon_board():
    return dungeon_side('La Mazmorra',dungeon(),[('Piso 1:','Las Cloacas',[(1,0,0,0),(2,1,1,1)]),('Piso 2:','El Calabozo',[(3,0,0,0),(4,1,1,1)]),
        ('Piso 3:','Las Catacumbas',[(5,0,0,0),(6,1,1,0),(7,2,2,1)]),('Piso 4:','La Fortaleza Hundida',[(8,0,0,0),(9,1,1,0),(10,2,2,1)])])
def tower_board():
    return dungeon_side('La Torre',tower(),[('Piso 4:','Alturas Vertiginosas',[(9,1,1,0),(10,2,0,1)]),('Piso 3:','Ascenso Escarpado',[(7,0,1,0),(8,1,0,1)]),
        ('Piso 2:','Peldaños Resbaladizos',[(6,0,0,0),(5,1,1,1),(4,2,2,0)]),('Piso 1:','El Pórtico',[(1,0,2,0),(2,1,1,0),(3,2,0,1)])],True)
def frame(w,h):
    return L(f"M46 26H{w-46}Q{w-46} 46 {w-26} 46V{h-46}Q{w-46} {h-46} {w-46} {h-26}H46Q46 {h-46} 26 {h-46}V46Q46 46 46 26Z",'#7a5a2a',2.5)+L(f"M52 34H{w-52}Q{w-50} 50 {w-34} 52V{h-52}Q{w-50} {h-50} {w-52} {h-34}H52Q50 {h-50} 34 {h-52}V52Q50 50 52 34Z",'#7a5a2a',1.2)
def hero_board():
    w,h=1640,1040; s,p=84,106
    o=frame(w,h)+text(w/2,104,76,'KYRIE','#7d161d','middle','font-weight:700;letter-spacing:.22em')+P(f"M{w/2-150} 126L{w/2} 122L{w/2+150} 126L{w/2} 130Z",'#7a5a2a')
    def title(x,y,ic,t,note=''): return icon(ic,x,y-36,42)+text(x+54,y,38,t,more=CAPS)+(L(f"M{x+note[0]} {y-28}V{y+4}",'#7a5a2a',2)+text(x+note[0]+16,y-4,23,note[1],'#5b4a42') if note else '')
    x0=78; teal,olive,red,orange,gold,purple=('#4d8a86','#33686a'),('#a9a67c','#85825b'),('#b92d2c','#8a1c23'),('#c9763c','#9c5426'),('#d3a63a','#a87f22'),('#64397f','#472660')
    white='#fbf5e6'
    o+=title(x0,156,'xp','PX',(136,'Proezas: −1 PX'))
    for v in range(24):
        x,y=(x0+v*p,176) if v<14 else (x0+(v-13)*p,292)
        mark=v in (0,6,18); o+=cell(x,y,s,v,*teal,white if mark else INK,mark)
        note={0:'NVL 1',6:'NVL 2',18:'NVL 3',23:'PX → PV'}.get(v)
        if note: o+=text(x+s/2,y+s+21,20,note,'#5b4a42','middle','font-weight:700')
    y=470; o+=title(x0,y,'armor','Armadura')
    for v,(a,b) in enumerate(((0,0),(1,0),(2,0),(1,1),(2,1))): o+=cell(x0+a*p,y+20+b*p,s,v,*olive,white if v==0 else INK,v==0)
    xr=x0+3*p+10; o+=title(xr,y,'hp','PV',(136,'Proezas: −2 PV'))+death(xr,y+20,s)
    for v in range(1,21): o+=cell(xr+((v-1)%10+1)*p,y+20+((v-1)//10)*p,s,v,*red,'#240c0e')
    y=758; o+=title(x0,y,'food','Comida')
    for v,(a,b) in enumerate(((0,0),(1,0),(2,0),(1,1),(2,1))): o+=cell(x0+a*p,y+20+b*p,s,v,*orange,white if v==0 else INK,v==0)
    o+=text(x0+s/2,y+20+s+22,20,'−3 PV','#5b4a42','middle','font-weight:700')
    o+=title(xr,y,'gold','Oro')+cell(xr,y+20,s,0,*gold,white,True)
    for v in range(1,11): o+=cell(xr+((v-1)%5+1)*p,y+20+((v-1)//5)*p,s,v,*gold)
    xp=xr+6*p+26; o+=title(xp,y,'Any','Pociones')
    for r,row in enumerate(((('Fire','Fuego'),('Frost','Hielo'),('Poison','Veneno')),(('Healing','Curación'),('Holy','Sagrada'),('Perception','Percepción')))):
        yy=y+16+r*118; o+=cell(xp,yy,s,'',*purple,white,True)+L(el(xp+s/2,yy+s/2,11,11),white,4)
        for k,(ic,name) in enumerate(row):
            x=xp+(k+1)*(p+16); o+=P(NOTCH(x,yy,s),'#e4d7b3')+L(NOTCH(x,yy,s),'#a08a58',2)+icon(ic,x+15,yy+15,s-30)+text(x+s/2,yy+s+21,19,name,'#5b4a42','middle','font-weight:700')
    return sheet(w,h,o)
def html(x,y,w,h,body,style=''): return f'<foreignObject x="{x}" y="{y}" width="{w}" height="{h}"><div xmlns="http://www.w3.org/1999/xhtml" style="{FONT};color:{INK};font-size:25px;line-height:1.28;text-align:center;{style}">{body}</div></foreignObject>'
def inline(t):
    "[hp] is a symbol, <4> a face of a hero die and {6} one of the dungeon die"
    import re
    box=lambda c,b,f:f'<b style="display:inline-block;width:1.1em;height:1.1em;line-height:1.1em;font-size:.92em;border-radius:4px;border:2px solid {INK};background:{b};color:{f};font-variant-numeric:lining-nums">{c}</b>'
    t=re.sub(r'<(\d|✕)>',lambda m:box(m[1],'none',INK),t); t=re.sub(r'\{(\w)\}',lambda m:box(m[1],INK,'#f6eed9'),t)
    t=re.sub(r'\[([\w-]+)\]',lambda m:f'<svg style="width:1.15em;height:1.15em;vertical-align:-.22em"><use href="#i-{m[1]}"/></svg>',t)
    # a symbol stays on the line of its number and of its full stop
    mark=r'(?:<svg.*?</svg>|<b style.*?</b>)'
    return re.sub(rf'(?:[\d+]+ )?{mark}[.,)]*',lambda m:f'<span style="white-space:nowrap">{m[0]}</span>',t)
TREES=(('Exploración','#2b625f',
        (('intuition','Intuición','Una vez por Zona,|intercambia 2 [room] adyacentes.'),('charisma','Carisma','Paga 2 [gold] menos al|comprar una [Any] o [armor].')),
        (('agile_2','Ágil 2','Una vez por Zona,|puedes revelar 2 [room].'),('perfect_sight','Vista Perfecta','Puedes encontrar un Tesoro|con un <4>, <5> o <6>.')),
        ('agile_1','Ágil 1','Una vez por Zona,|puedes revelar 1 [room].')),
       ('Supervivencia','#94481c',
        (('good_health','Buena Salud','Al Descansar,|recupera 4 [hp].'),('morale','Moral','Puedes realizar una [feat]|al resolver una Sala con [check].')),
        (('hunting','Caza','Al buscar [food],|obtienes 2 [food].'),('insight','Perspicacia','En las Salas con [check] ±1,|aplica [check] ±2.')),
        ('endurance','Resistencia','Si no te queda Comida en|la Fase de Avance,|pierdes solamente 1 [hp].')),
       ('Combate','#841c25',
        (('sword_mastery','Maestría con la Espada','En Combate, trata todos|los <✕> como si fueran <3>.'),('sturdy_2','Robusto 2','En Combate, un {6} no|ignora tu Armadura.')),
        (('resolve_2','Decisión 2','Dos veces por Combate,|realiza 1 [feat] pagando 1 [hp].'),('sturdy_1','Robusto 1','En Combate, un {6}|solo ignora 2 [armor].')),
        ('resolve_1','Decisión 1','Una vez por Combate,|realiza 1 [feat] pagando 1 [hp].')))
def campaign_sheet():
    w,h=2000,1400; o=frame(w,h); col=590; left=196; T=112
    def talent(x,y,t):
        name,title,rule=t; title=title.replace('con la ','con<br/>la '); rule=inline(rule).replace('|','<br/>')
        return nested(getattr(emblems,name)(),x-T/2,y,T,T,'')+html(x-147,y+T+4,294,160,f'<b style="{CAPS};font-size:28px;line-height:1.1">{title}</b><br/>{rule}','font-size:22.5px;white-space:nowrap')
    def arrow(x1,y1,x2,y2,c):
        a=math.atan2(y2-y1,x2-x1); e=lambda k:f"{x2-15*math.cos(a+k):.1f} {y2-15*math.sin(a+k):.1f}"
        return L(f"M{x1} {y1}L{x2} {y2}M{e(.5)}L{x2} {y2}L{e(-.5)}",c,3.5)
    rows=(118,428,738)
    for k,(level,cost) in enumerate(((3,4),(2,2),(1,1))):
        o+=text(66,rows[k]+36,29,f'Nivel {level}',more=CAPS)+text(66,rows[k]+68,25,'coste',more=CAPS)+text(66,rows[k]+108,34,cost,more='font-weight:700;font-variant-numeric:lining-nums')+icon('progress',88,rows[k]+76,38)
    for k,(name,c,top,mid,low) in enumerate(TREES):
        x=left+k*col+col/2; a,b=x-148,x+148
        o+=text(x,92,42,name,c,'middle',CAPS)
        for X,t3,t2 in ((a,top[0],mid[0]),(b,top[1],mid[1])): o+=talent(X,rows[0],t3)+talent(X,rows[1],t2)+arrow(X,rows[1]-6,X,rows[1]-40,c)
        o+=talent(x,rows[2],low)+arrow(x-74,rows[2]+30,x-116,rows[2]-8,c)+arrow(x+74,rows[2]+30,x+116,rows[2]-8,c)
        if k: o+=L(f"M{left+k*col} 130V960",'#b89a5c',1.5,'stroke-dasharray="2 9"')
    o+=html(200,1006,1600,46,inline('<b>Gana Puntos de Progreso [progress] cada vez que mueras o completes un Capítulo.</b>'),'font-size:27px')
    o+=html(250,1052,740,90,inline('1 [progress] por cada Piso completado (<i>p. ej.</i> [floor] 3 → 2 [progress])<br/>1 [progress] por cada Nivel obtenido (<i>p. ej.</i> NVL 2 → 1 [progress])'),'text-align:left')
    o+=html(1040,1052,800,90,'· No puedes avanzar en más de 2 Árboles de Habilidad.<br/>· Solo puedes avanzar por una rama de cada Árbol de Habilidad.','text-align:left')
    o+=L(f"M66 1154H{w/2-20}M{w/2+20} 1154H{w-66}",'#7a5a2a',2)+L(f"M{w/2} 1142L{w/2+12} 1154L{w/2} 1166L{w/2-12} 1154Z",'#7a5a2a',2)
    o+=text(66,1206,38,'Reliquias',more=CAPS)+L("M262 1178V1210",'#7a5a2a',2)+text(276,1204,24,'máx. 2','#5b4a42')
    for x,t in ((66,('ernazar_bone','Hueso de Ernazar','+1 [xp] al matar cualquier Monstruo.')),(530,('pilgrim_flesh','Carne del Peregrino','Ignora el primer punto de daño de las Trampas.')),(1010,('constantine_eye','Ojo de Constantino','Puedes volver a lanzar un [dungeon] una vez al resolver una Sala con [check].'))):
        o+=nested(getattr(emblems,t[0])(),x,1226,T,T,'')+html(x+T+16,1222,330,130,f'<b style="{CAPS};font-size:27px">{t[1]}</b><br/>{inline(t[2])}','text-align:left')
    o+=nested(emblems.progress(),1506,1194,148,148,'')+html(1672,1212,270,130,inline('Utiliza un dado para llevar la cuenta de tus [progress] sin usar.'),'text-align:left')
    return sheet(w,h,o)
