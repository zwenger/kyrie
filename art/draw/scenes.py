"""The scenes of the campaign, one for each page of the story. They are 2000x1125, with x from -200 to 1800,
so 800 is the centre. The subject stays in the upper two thirds, because the words go over the rest."""
import math, random
from shapes import *
from bosses import crown, wisp

GO,GD,GH='#e0b04a','#8a6124','#f8dc8c'
X0,FW,FH=-200,2000,1125
def hexc(a,b,t): return '#%02x%02x%02x'%tuple(round(int(a[i:i+2],16)+(int(b[i:i+2],16)-int(a[i:i+2],16))*t) for i in (1,3,5))
def poly(pts,c,x=''): return P('M'+'L'.join(f'{a:.1f} {b:.1f}' for a,b in pts)+'Z',c,x)
def lin(i,stops,x1=0,y1=0,x2=0,y2=1): return f'<linearGradient id="{i}" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}">'+''.join(f'<stop offset="{o}" stop-color="{c}" stop-opacity="{a}"/>' for o,c,a in stops)+'</linearGradient>'
def full(c): return R(X0,0,FW,FH,c)
def picture(o,defs='',vig=.8):
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="{X0} 0 {FW} {FH}" width="1920" height="1080"><defs>
<radialGradient id="vig" cx=".5" cy=".5" r=".72"><stop offset=".5" stop-color="#08050a" stop-opacity="0"/><stop offset="1" stop-color="#08050a" stop-opacity="{vig}"/></radialGradient>
<filter id="grain" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .9  0 0 0 0 .8  0 0 0 0 .7  0 0 0 .9 -.42"/></filter>
{glow('warm','#f2a640',.17)}{glow('pool','#f2a640',.4)}{defs}</defs>{o}
{full('url(#vig)')}<rect x="{X0}" width="{FW}" height="{FH}" filter="url(#grain)" opacity=".14"/></svg>'''
def hero(x,y,s=1,rl='#ffcf7d',rr='#d98f47',top='#cfe0ee',sword=True,rot=0):
    "from behind, standing; y is the ground"
    it=[("M0 -132C-34 -130 -44 -108 -48 -66L-62 0C-40 8 -20 4 0 6Z",'#33405c','#161a2b'),("M0 -176C-24 -174 -30 -150 -27 -132Q-14 -116 0 -114Z",'#46567a','#222941'),
        ("M-30 -100C-34 -60 -36 -30 -40 0",'#232c44','#0c0e19',4),("M-12 -96C-12 -60 -14 -30 -16 2",'#46567a','#10131f',4),
        ("M-28 -132C-42 -122 -46 -96 -48 -66L-62 0",rl,rr,3),("M-26 -138C-30 -160 -18 -176 0 -176",top,top,3)]
    sw=P("M50 -78L60 -74L112 34L110 46L100 38Z",'#75838b')+P("M50 -78L56 -76L110 46L100 38Z",'#dfe5e2')+L("M40 -72L70 -86",GD,6)+L("M53 -82L44 -100",'#3a2117',7) if sword else ''
    return at(x,y,rot,(at(0,0,0,sw) if sword else '')+sym(it,0,0),s)
def hood(x,b,h,l,d,rim='',f=1,hole='#07050a',wide=.2):
    "a hooded figure, b is the ground; f is the side of the rim"
    w=h*wide; o=''
    for k,c in((-1,l),(1,d)):
        o+=P(f"M{x} {b-h:.1f}C{x+k*w*.6:.1f} {b-h*.97:.1f} {x+k*w*.5:.1f} {b-h*.8:.1f} {x+k*w*.95:.1f} {b-h*.72:.1f}L{x+k*w*1.25:.1f} {b:.1f}H{x}Z",c)
    if rim: o+=L(f"M{x} {b-h:.1f}C{x+f*w*.6:.1f} {b-h*.97:.1f} {x+f*w*.5:.1f} {b-h*.8:.1f} {x+f*w*.95:.1f} {b-h*.72:.1f}L{x+f*w*1.25:.1f} {b:.1f}",rim,max(1.5,h*.009))
    return o+(E(x,b-h*.865,w*.32,h*.065,hole) if hole else '')
def candle(x,y,s,h):
    w=8*s; g=E(x,y,w*2.3,w*.75,'#8a6650')+E(x-w*.3,y-w*.12,w*1.7,w*.5,'#d9bd92')+R(x-w,y-h,w,h,'#f0dcb4')+R(x,y-h,w,h,'#a87f63')+E(x,y-h,w,w*.36,'#fbe9c0')
    return E(x,y-h-14*s,60*s,60*s,'url(#warm)')+g+flame(x,y-h-s,s*.72)
def jag(rnd,side,y0,y1,x0,x1,n,j,c,x=''):
    "a rock wall from the edge of the picture to a rough line"
    e=X0 if side<0 else X0+FW
    pts=[(e,y0)]+[(x0+(x1-x0)*k/n+rnd.uniform(-j,j),y0+(y1-y0)*k/n+(rnd.uniform(-9,9) if 0<k<n else 0)) for k in range(n+1)]+[(e,y1)]
    return poly(pts,c,x)

# ---- chapter 1
def scene_1():
    "the king blesses, and every flame leans towards the stone he hides"
    CX,VY=800,380
    rnd=random.Random(5)
    def px(x,z): return CX+x/z
    def py(y,z): return VY+y/z
    o=''
    # ---- back wall and the great window, an eye of cold light
    o+=R(-200,0,2000,1125,'#1a1424')
    o+=E(CX,235,760,560,'url(#cold)')
    def rose(cx,cy,r):
        g=E(cx,cy,r+20,r+20,'#0f0b17')+E(cx,cy,r+13,r+13,'#3a3350')+E(cx,cy,r+5,r+5,'#0f0b17')+E(cx,cy,r,r,'url(#pane)')
        n=16
        for i in range(n):
            a=360*i/n
            # each petal: two panes, one lighter
            g+=at(cx,cy,a,P(f"M0 {-r*.46}C{-r*.12} {-r*.62} {-r*.13} {-r*.8} 0 {-r*.95}Z",'#dbe9f2','opacity=".55"')+P(f"M0 {-r*.46}C{r*.12} {-r*.62} {r*.13} {-r*.8} 0 {-r*.95}Z",'#7fa3c4','opacity=".55"')+L(f"M0 {-r*.44}C{-r*.13} {-r*.62} {-r*.14} {-r*.82} 0 {-r*.97}C{r*.14} {-r*.82} {r*.13} {-r*.62} 0 {-r*.44}",'#15101f',4))
            g+=at(cx,cy,a+360/n/2,E(0,-r*.9,r*.055,r*.055,'#f3f6ee')+L(f"M0 {-r*.42}V{-r*.8}",'#15101f',4))
        return g+E(cx,cy,r*.44,r*.44,'#15101f')+E(cx,cy,r*.4,r*.4,'#f4f1df')+E(cx,cy,r*.4,r*.4,'url(#white)')
    o+=rose(CX,222,178)
    # ---- the nave: ribs and clustered columns, from the far end to us
    Z=[3,2.25,1.68,1.24,.92]
    for k,z in enumerate(Z):
        t=k/(len(Z)-1)
        stone=hexc('#4b4663','#17111c',t); lit=hexc('#8d93b0','#4a3540',t); dark=hexc('#2b2539','#0b080e',t)
        X=760; w=62
        sp,ap=-560,-1010
        # vault: a pointed arch over the nave, as a thick band
        for f in (-1,1):
            band=lambda a,b,c:P(f"M{px(f*(X+a),z):.1f} {py(sp,z):.1f}C{px(f*(X+a),z):.1f} {py(sp-250,z):.1f} {px(f*X*.55,z):.1f} {py(ap+70-a,z):.1f} {CX} {py(ap-a,z):.1f}V{py(ap-b,z):.1f}C{px(f*X*.55,z):.1f} {py(ap+70-b,z):.1f} {px(f*(X+b),z):.1f} {py(sp-250,z):.1f} {px(f*(X+b),z):.1f} {py(sp,z):.1f}Z",c)
            # the dark wall over the side aisle
            o+=P(f"M{px(f*(X-20),z):.1f} -10V{py(sp,z):.1f}C{px(f*(X-20),z):.1f} {py(sp-250,z):.1f} {px(f*X*.55,z):.1f} {py(ap+70,z):.1f} {CX} {py(ap,z):.1f}V-400H{px(f*2600,z):.1f}V-10Z",dark)
            o+=band(-34,46,stone)+band(-34,-18,lit)
            # column of five shafts; the inner side takes the light of the window
            base,top=py(330,z),py(sp-6,z)
            o+=poly([(px(f*(X+w*1.0),z),top),(px(f*(X+900),z),top),(px(f*(X+900),z),base),(px(f*(X+w),z),base)],dark)
            for a,b,c in ((-w,-w*.55,lit),(-w*.55,-w*.2,stone),(-w*.2,w*.2,hexc(stone,lit,.3)),(w*.2,w*.6,hexc(stone,dark,.4)),(w*.6,w*1.1,dark)):
                x0,x1=sorted((px(f*(X+a),z),px(f*(X+b),z))); o+=R(round(x0,1),round(top,1),round(x1-x0+.5,1),round(base-top,1),c)
            for y,h,e in ((sp-30,34,26),(sp+16,12,10),(270,24,12),(294,40,28)):
                x0,x1=sorted((px(f*(X-w-e),z),px(f*(X+w*1.1+e),z))); o+=R(round(x0,1),round(py(y,z),1),round(x1-x0,1),round(h/z,1),stone)+R(round(x0 if f>0 else x1-(w*.6)/z,1),round(py(y,z),1),round(w*.6/z,1),round(h/z,1),lit)
        # those who watch: hooded, faceless, a row between the columns
        if k<4:
            zz=(z+Z[k+1])/2*.97
            for f in (-1,1):
                for j in (0,):
                    x=px(f*(X-66),zz); b=py(330,zz); h=430/zz; w2=h*.2
                    body=P(f"M{x:.1f} {b-h:.1f}C{x-w2*.6:.1f} {b-h*.97:.1f} {x-w2*.5:.1f} {b-h*.8:.1f} {x-w2*.95:.1f} {b-h*.72:.1f}L{x-w2*1.25:.1f} {b:.1f}H{x+w2*1.25:.1f}L{x+w2*.95:.1f} {b-h*.72:.1f}C{x+w2*.5:.1f} {b-h*.8:.1f} {x+w2*.6:.1f} {b-h*.97:.1f} {x:.1f} {b-h:.1f}Z",hexc('#565273','#3a2630',t))+P(f"M{x:.1f} {b-h:.1f}C{x+w2*.6:.1f} {b-h*.97:.1f} {x+w2*.5:.1f} {b-h*.8:.1f} {x+w2*.95:.1f} {b-h*.72:.1f}L{x+w2*1.25:.1f} {b:.1f}H{x:.1f}Z" if f>0 else f"M{x:.1f} {b-h:.1f}C{x-w2*.6:.1f} {b-h*.97:.1f} {x-w2*.5:.1f} {b-h*.8:.1f} {x-w2*.95:.1f} {b-h*.72:.1f}L{x-w2*1.25:.1f} {b:.1f}H{x:.1f}Z",hexc('#37324c','#21151d',t))
                    rim=L(f"M{x-f*w2*.05:.1f} {b-h:.1f}C{x-f*w2*.6:.1f} {b-h*.97:.1f} {x-f*w2*.5:.1f} {b-h*.8:.1f} {x-f*w2*.95:.1f} {b-h*.72:.1f}L{x-f*w2*1.25:.1f} {b:.1f}",hexc('#a9b2d0','#c98a4e',t),2.6/zz)
                    o+=body+rim+E(round(x-f*w2*.06,1),round(b-h*.865,1),round(w2*.3,1),round(h*.065,1),'#07050a')
    # floor
    o+=P(f"M-200 1125V{py(330,.62):.0f}L{px(-760,3):.0f} {py(330,3):.0f}H{px(760,3):.0f}L1800 {py(330,.62):.0f}V1125Z",'url(#floor)')
    # light falls from the window on the hall
    for a,b,op in ((-330,-190,.10),(-120,-40,.10),(50,130,.10),(210,360,.10)):
        o+=poly([(CX+a*.35,250),(CX+b*.35,250),(CX+b*2.1,760),(CX+a*2.1,760)],'url(#shaft)')
    # ---- steps, and the robe that comes down over them
    n=9; ys=[470+ (662-470)*(i/n)**1.12 for i in range(n+1)]; hw=lambda y:190+(y-470)*1.55
    for i in range(n):
        a,b=ys[i],ys[i+1]; w=hw(b); t=i/(n-1)
        o+=poly([(CX-hw(a)-6,a),(CX+hw(a)+6,a),(CX+w,a+(b-a)*.42),(CX-w,a+(b-a)*.42)],hexc('#6d6a86','#7a5648',t))
        o+=R(CX-w,a+(b-a)*.42,w,(b-a)*.6,hexc('#3b344b','#3d2830',t))+R(CX,a+(b-a)*.42,w,(b-a)*.6,hexc('#2a2438','#291a24',t))
    # ---- the throne, too large even for him
    TH,TL,TD='#2a2233','#5d5672','#17111e'
    for f in (-1,1):
        X=lambda x:CX+f*x
        l=TL if f<0 else '#3f3950'
        o+=poly([(X(92),486),(X(128),486),(X(120),70),(X(100),70)],l)+poly([(X(110),486),(X(128),486),(X(120),70),(X(110),70)],TD)
        o+=poly([(X(92),74),(X(110),-26),(X(128),74)],GO if f<0 else GD)+poly([(X(110),-26),(X(128),74),(X(110),74)],GD if f<0 else '#5f4320')
        for y in (74,150,300): o+=poly([(X(86),y),(X(134),y),(X(130),y+13),(X(90),y+13)],GO if f<0 else GD)
        # thorns of the frame
        for y,s in ((120,1),(196,1.1),(250,1.2)): o+=poly([(X(122),y-12*s),(X(122+44*s),y-26*s),(X(123),y+10*s)],l)
        # arms of the throne: a skull at each end
        o+=poly([(X(92),386),(X(168),398),(X(172),418),(X(92),410)],l)+poly([(X(146),414),(X(170),414),(X(178),486),(X(142),486)],TD)
    o+=poly([(CX-100,486),(CX-100,330),(CX,298),(CX+100,330),(CX+100,486)],TD)
    o+=skull(CX-160,398,.36,'#cbc2ad','#8f8573')+skull(CX+160,398,.36,'#9b907c','#5f564c')
    # ---- the king. He is almost only an outline against the light
    R1,R2,R3,R4='#8f1f2b','#5a121e','#b83238','#3a0b15'
    def robe(f,c):
        X=lambda x:CX+f*x
        return P(f"M{X(0)} 290H{X(70)}C{X(128)} 330 {X(134)} 420 {X(126)} 486C{X(136)} 530 {X(196)} 548 {X(214)} 590C{X(226)} 622 {X(296)} 628 {X(306)} 660C{X(312)} 684 {X(262)} 690 {X(236)} 682C{X(206)} 672 {X(196)} 700 {X(168)} 700C{X(140)} 700 {X(140)} 684 {X(116)} 692C{X(92)} 702 {X(96)} 742 {X(64)} 752H{X(0)}Z",c)
    def hem(f,c):
        X=lambda x:CX+f*x
        return L(f"M{X(306)} 660C{X(312)} 684 {X(262)} 690 {X(236)} 682C{X(206)} 672 {X(196)} 700 {X(168)} 700C{X(140)} 700 {X(140)} 684 {X(116)} 692C{X(92)} 702 {X(96)} 742 {X(64)} 752",c,7)
    o+=at(0,9,0,robe(-1,'#1a0a10')+robe(1,'#1a0a10'))+robe(-1,R1)+robe(1,R2)
    for pts,c,w in (((-92,-96,-150,-246),R3,9),((-60,-62,-92,-140),R2,12),((-26,-28,-40,-58),R3,8),((28,30,44,60),R4,12),((62,66,98,148),R4,10),((94,100,152,250),'#7a1a26',8)):
        a,b,c2,d=pts; o+=L(f"M{CX+a} 440C{CX+b} 510 {CX+c2} 560 {CX+d} 664",c,w)
    # where it bends over each step
    for y in ys[2:-1]:
        k=(y-470)/192; w=int(96+120*k); o+=L(f"M{CX-w} {y+6:.0f}Q{CX-w//2} {y+13:.0f} {CX-8} {y+8:.0f}",'#6d1420',3,'opacity=".7"')+L(f"M{CX+8} {y+8:.0f}Q{CX+w//2} {y+13:.0f} {CX+w} {y+6:.0f}",'#2c0810',3,'opacity=".7"')
    o+=hem(-1,GO)+hem(1,GD)
    # white fur over the shoulders
    for f,c,d in ((-1,'#cfc6bb','#9a90a0'),(1,'#847b8c','#5a5267')):
        X=lambda x:CX+f*x
        o+=P(f"M{X(0)} 276C{X(50)} 274 {X(92)} 288 {X(120)} 330L{X(130)} 372L{X(112)} 360L{X(104)} 382L{X(88)} 362L{X(74)} 380L{X(62)} 356L{X(44)} 372L{X(32)} 348L{X(14)} 356L{X(0)} 340Z",c)
        for x,y in ((46,310),(78,326),(100,346),(58,338),(24,318)): o+=L(f"M{X(x)} {y}L{X(x+3)} {y+9}",'#1a141e',3.5)
    # head: a hollow face
    o+=P(f"M{CX} 196C{CX-34} 196 {CX-37} 226 {CX-32} 250C{CX-28} 276 {CX-14} 300 {CX} 304Z",'#8d8088')+P(f"M{CX} 196C{CX+34} 196 {CX+37} 226 {CX+32} 250C{CX+28} 276 {CX+14} 300 {CX} 304Z",'#453b48')
    for f in(-1,1): 
        X=lambda x:CX+f*x
        o+=P(f"M{X(6)} 240Q{X(16)} 230 {X(28)} 238Q{X(24)} 254 {X(12)} 252Z",'#0c080f')+P(f"M{X(30)} 254L{X(12)} 272L{X(16)} 290Z",'#2b2430' if f>0 else '#5d525e')
        o+=E(X(16),244,2.2,2.2,'#ffe2a0')
    o+=P(f"M{CX} 238L{CX-6} 264L{CX} 267Z",'#b5a5a4')+P(f"M{CX} 238L{CX+6} 264L{CX} 267Z",'#1d1721')
    # a long white beard, in points of wax
    o+=P(f"M{CX-28} 262C{CX-20} 272 {CX-10} 270 {CX} 272V384L{CX-10} 350L{CX-16} 366L{CX-20} 326L{CX-28} 334C{CX-32} 300 {CX-34} 280 {CX-28} 262Z",'#dcd4ca')+P(f"M{CX+28} 262C{CX+20} 272 {CX+10} 270 {CX} 272V384L{CX+10} 350L{CX+16} 366L{CX+20} 326L{CX+28} 334C{CX+32} 300 {CX+34} 280 {CX+28} 262Z",'#7d7480')
    o+=L(f"M{CX-10} 279Q{CX} 275 {CX+10} 279",'#1d1721',3.5)
    # crown: too tall
    for f,c,d in((-1,GO,GH),(1,GD,GO)):
        X=lambda x:CX+f*x
        o+=P(f"M{X(0)} 214C{X(18)} 214 {X(32)} 210 {X(40)} 202L{X(50)} 118L{X(36)} 160L{X(29)} 96L{X(17)} 156L{X(0)} 74Z",c)+P(f"M{X(0)} 74L{X(17)} 156L{X(0)} 168Z",d)+P(f"M{X(29)} 96L{X(17)} 156L{X(27)} 170Z",d)
        o+=P(f"M{X(0)} 214C{X(18)} 214 {X(32)} 210 {X(40)} 202L{X(41)} 190C{X(30)} 198 {X(16)} 201 {X(0)} 201Z",'#a87a32' if f<0 else '#5f4320')+E(X(24),203,4,4,'#c0392b' if f<0 else '#7a1c1f')
    o+=P(f"M{CX} 178L{CX-8} 192L{CX} 208L{CX+8} 192Z",'#d8433d')
    # the hand that blesses, and trembles: its two ghosts
    SKN,SKD='#cbb9ab','#6f6068'
    def arm(dx,dy,op,ghost=False):
        g=P("M-92 336C-150 344 -176 320 -196 268L-232 280C-226 350 -176 408 -96 404Z",'#a5262f')+P("M-196 268L-232 280L-238 262L-200 250Z",GO)+P("M-112 372C-160 372 -200 340 -214 276L-232 280C-226 350 -176 408 -96 404Z",'#6d1621') if not ghost else ''
        g+=P("M-203 262L-206 238C-196 226 -198 212 -204 200L-232 204C-238 222 -236 236 -226 246L-224 266Z",SKN)
        # two fingers and the thumb up, two folded
        for d,w in (("M-208 206L-203 166L-206 136",9),("M-218 204L-219 160L-216 126",9),("M-201 216L-186 196L-184 180",8)): g+=L(d,SKN,w)
        g+=L("M-227 208L-231 196L-223 204",SKD,9)+L("M-230 216L-236 206L-228 214",SKD,8)+L("M-224 214Q-214 220 -204 214",SKD,3)
        return f'<g transform="translate({CX+dx} {dy})" opacity="{op}">{g}</g>'
    o+=arm(-15,3,.28,True)+arm(13,-3,.28,True)+arm(0,0,1)
    # the other hand hides the stone, badly
    sx,sy=CX+30,424
    o+=E(sx,sy,150,150,'url(#hole)')
    # a torn opening in the tunic
    o+=P(f"M{sx-4} {sy-66}C{sx+34} {sy-46} {sx+50} {sy-18} {sx+44} {sy+12}C{sx+38} {sy+42} {sx+14} {sy+58} {sx-6} {sy+66}C{sx-30} {sy+46} {sx-48} {sy+20} {sx-44} {sy-10}C{sx-40} {sy-34} {sx-22} {sy-52} {sx-4} {sy-66}Z",'#0a0308')
    o+=L(f"M{sx-6} {sy+66}C{sx-30} {sy+46} {sx-48} {sy+20} {sx-44} {sy-10}C{sx-40} {sy-34} {sx-22} {sy-52} {sx-4} {sy-66}",'#c5444a',3)+L(f"M{sx-4} {sy-66}C{sx+34} {sy-46} {sx+50} {sy-18} {sx+44} {sy+12}",'#6d1621',3)
    st=lambda pts:poly([(sx+a*1.12,sy+b*1.12) for a,b in pts],'#000')
    o+=st([(-27,-4),(-14,-29),(12,-31),(28,-7),(20,23),(-8,30)])
    for pts,c in (([(-14,-29),(12,-31),(-2,-9)],'#3b3558'),([(-27,-4),(-14,-29),(-2,-9)],'#262040'),([(12,-31),(28,-7),(-2,-9)],'#110d1f')): o+=poly([(sx+a*1.12,sy+b*1.12) for a,b in pts],c)
    o+=L(f"M{sx-30} {sy-4}L{sx-16} {sy-32}L{sx+13} {sy-35}L{sx+31} {sy-8}",'#8f8ac0',2)
    o+=P(f"M{CX+104} 342C{CX+178} 380 {CX+172} 470 {CX+104} 472L{CX+84} 466L{CX+92} 424Z",'#7a1a26')+P(f"M{CX+82} 468L{CX+90} 424L{CX+104} 424L{CX+98} 471Z",GO)
    o+=P(f"M{CX+88} 430L{CX+66} 432L{CX+62} 456L{CX+82} 464Z",'#a89790')
    for a,b,c,d in ((60,434,38,448),(60,443,30,456),(62,452,36,464),(66,460,46,470)): o+=L(f"M{CX+72} {b+4}L{CX+a} {b}L{CX+c} {d-4}",'#c9b7ab',7.5)
    # light bends and falls into it
    for i in range(15):
        a=2*math.pi*i/15+rnd.uniform(-.1,.1); r=rnd.uniform(110,215); q=lambda t,k:(sx+math.cos(a+t)*r*k,sy+math.sin(a+t)*r*k*.92)
        (a1,b1),(a2,b2),(a3,b3)=q(0,1),q(.42,.68),q(1.0,.32)
        o+=P(f"M{a1:.0f} {b1:.0f}Q{a2:.0f} {b2:.0f} {a3:.0f} {b3:.0f}Q{a2+5:.0f} {b2+5:.0f} {a1:.0f} {b1:.0f}Z",'#dfeaf2' if i%2 else '#f6cf86',f'opacity="{rnd.uniform(.35,.7):.2f}"')
    # ---- a thousand candles
    WAX,WXD='#f0dcb4','#a87f63'
    def leaning(x,y,s,h):
        w=8*s; lean=max(-38,min(38,(sx-x)*.055))*max(.35,min(1,1.5-s*.35))
        g=E(x,y,w*2.3,w*.75,'#8a6650')+E(x-w*.3,y-w*.12,w*1.7,w*.5,'#d9bd92')
        g+=R(round(x-w,1),round(y-h,1),round(w,1),round(h,1),WAX)+R(round(x,1),round(y-h,1),round(w,1),round(h,1),WXD)+E(x,y-h,w,w*.36,'#fbe9c0')
        for dx,l,c in ((-.75,.45,'#fff0cc'),(.55,.3,'#c79c78')): g+=L(f"M{x+dx*w:.1f} {y-h:.1f}V{y-h+h*l:.1f}",c,round(w*.45,1))
        return E(x,y-h-14*s,46*s,46*s,'url(#warm)')+g+at(round(x,1),round(y-h-1*s,1),round(lean,1),flame(0,0,round(s*.72,2)))
    spots=[]
    for i in range(9000):
        y=598+540*rnd.random(); x=rnd.uniform(-220,1820); s=(y-VY)/300
        edge=abs(x-CX)
        if edge<250+ (y-662)*.55 or (y<668 and edge<hw(min(y,662))+18): continue
        if any(abs(x-a)<25*s and abs(y-b)<9*s for a,b in spots): continue
        if len(spots)>480: break
        spots.append((x,y))
    # and on the ends of every step
    stairs=[(CX+f*(hw(ys[i+1])-14-j*24*(.6+i*.05)),ys[i]+(ys[i+1]-ys[i])*.42,.42+i*.05) for i in range(1,n) for f in(-1,1) for j in range(3)]
    allc=[(x,y,(y-VY)/300) for x,y in spots]+stairs
    hero_y=742
    def kneeling():
        x,y=CX,hero_y; g=E(x,y+4,150,20,'#d9bd92')+E(x+20,y+7,120,13,'#a87f63')+E(x,y,300,80,'url(#pool)')+E(x,y+5,64,11,'#2a1614')
        # from behind, on one knee: cloak, hood, a sword laid on the wax
        g+=P(f"M{x} {y-112}C{x-20} {y-110} {x-24} {y-92} {x-22} {y-82}C{x-46} {y-72} {x-50} {y-34} {x-66} {y+6}C{x-40} {y+14} {x-20} {y+10} {x} {y+12}Z",'#33405c')
        g+=P(f"M{x} {y-112}C{x+20} {y-110} {x+24} {y-92} {x+22} {y-82}C{x+46} {y-72} {x+48} {y-38} {x+78} {y+4}C{x+44} {y+14} {x+20} {y+10} {x} {y+12}Z",'#161a2b')
        g+=P(f"M{x} {y-112}C{x-20} {y-110} {x-24} {y-92} {x-22} {y-80}Q{x-10} {y-72} {x} {y-72}Z",'#46567a')+P(f"M{x} {y-112}C{x+20} {y-110} {x+24} {y-92} {x+22} {y-80}Q{x+10} {y-72} {x} {y-72}Z",'#222941')
        for d,c in ((f"M{x-24} {y-62}C{x-30} {y-40} {x-34} {y-20} {x-40} {y+2}",'#232c44'),(f"M{x-8} {y-60}C{x-10} {y-36} {x-12} {y-16} {x-14} {y+6}",'#46567a'),(f"M{x+16} {y-60}C{x+20} {y-36} {x+26} {y-16} {x+34} {y+4}",'#0c0e19')): g+=L(d,c,4)
        g+=L(f"M{x-23} {y-84}C{x-46} {y-72} {x-50} {y-34} {x-66} {y+4}",'#ffcf7d',3)+L(f"M{x+23} {y-84}C{x+46} {y-72} {x+48} {y-38} {x+77} {y+2}",'#d98f47',3)+L(f"M{x-21} {y-92}C{x-18} {y-108} {x-8} {y-112} {x} {y-112}C{x+8} {y-112} {x+18} {y-108} {x+21} {y-92}",'#cfe0ee',3)
        g+=P(f"M{x+88} {y+9}L{x+232} {y+16}L{x+250} {y+21}L{x+230} {y+23}L{x+88} {y+16}Z",'#dfe5e2')+P(f"M{x+88} {y+13}L{x+250} {y+21}L{x+230} {y+23}L{x+88} {y+17}Z",'#75838b')+L(f"M{x+88} {y}L{x+86} {y+25}",GO,6)+L(f"M{x+84} {y+12}L{x+62} {y+11}",'#3a2117',6)
        return g
    # the reflection of all that fire on the floor
    o+=E(220,830,680,290,'url(#pool)')+E(1380,830,680,290,'url(#pool)')
    done=False
    for x,y,s in sorted(allc,key=lambda c:c[1]):
        if y>hero_y and not done: o+=kneeling(); done=True
        o+=leaning(round(x,1),round(y,1),s,round(s*rnd.uniform(16,62),1))
    if not done: o+=kneeling()
    defs=lin('floor',[(0,'#4a3444',1),(.5,'#3c2226',1),(1,'#1c0f12',1)])+'<linearGradient id="shaft" gradientUnits="userSpaceOnUse" x1="0" y1="250" x2="0" y2="740"><stop offset="0" stop-color="#a9c3dd" stop-opacity=".16"/><stop offset="1" stop-color="#a9c3dd" stop-opacity="0"/></linearGradient>'
    defs+='<radialGradient id="pane"><stop offset="0" stop-color="#eef3ee"/><stop offset=".6" stop-color="#a9c6de"/><stop offset="1" stop-color="#5579a3"/></radialGradient><radialGradient id="hole"><stop offset=".1" stop-color="#000" stop-opacity=".95"/><stop offset=".5" stop-color="#020106" stop-opacity=".5"/><stop offset="1" stop-color="#020106" stop-opacity="0"/></radialGradient>'
    return picture(o,defs+glow('cold','#7ea3cc',.6)+glow('white','#ffffff',.9))

# ---- chapters 2 to 6
def scene_2_1():
    "what they took from him goes down to what breathes"
    rnd=random.Random(3); W0=395
    o=full('#0b1a20')+E(800,60,620,520,'url(#sky)')
    # the slit, and the two who did it
    o+=poly([(690,-5),(715,34),(738,58),(770,96),(812,118),(846,92),(872,60),(902,30),(915,-5)],'#d9eadf')
    for x in(764,842): o+=hood(x,112,92,'#1d2a2f','#0b1216','#f4fff4',1 if x<800 else -1,'#000')
    o+=poly([(770,96),(812,118),(846,92),(990,W0+10),(610,W0+10)],'url(#beam)')
    for k,(a,b,c) in enumerate(((560,640,'#1c3a41'),(430,560,'#142b32'),(250,470,'#0d1e24'),(40,330,'#081318'))):
        for f in(-1,1): o+=jag(rnd,f,-10,W0+14,800+f*(800-a-40),800+f*(800-b+170*(k<1)),11,24,c)
    # drains that pour into the dark
    for x,y,r in((110,190,62),(330,262,38),(1490,170,66),(1262,256,40)):
        o+=E(x,y,r*1.22,r*1.22,'#2a4a50')+E(x,y,r,r,'#03080a')+P(f"M{x-r*.55} {y+r*.7}Q{x} {y+r*1.05} {x+r*.55} {y+r*.7}L{x+r*.42} {W0+4}H{x-r*.42}Z",'#1f4a50')+L(f"M{x-r*.2} {y+r}V{W0}M{x+r*.15} {y+r}V{W0}",'#5b9493',3,'opacity=".6"')
        o+=L(f"M{x-r*1.1} {y-r*.5}A{r*1.22} {r*1.22} 0 0 1 {x+r*.3} {y-r*1.18}",'#6f9c9c',3)
    # the water, seen from the side
    o+=R(X0,W0,FW,FH-W0,'url(#deep)')+poly([(610,W0),(990,W0),(1140,800),(460,800)],'url(#beam2)')
    # what breathes below
    for f,l,d in((-1,'#1d4a4b','#0f2c30'),(1,'#133539','#0a1f23')):
        X=lambda x:800+f*x
        o+=P(f"M{X(0)} 500C{X(170)} 470 {X(300)} 520 {X(430)} 500C{X(640)} 520 {X(760)} 700 {X(790)} 1125H{X(0)}Z",l)
        o+=P(f"M{X(120)} 560C{X(230)} 520 {X(390)} 530 {X(470)} 600C{X(420)} 590 {X(240)} 575 {X(120)} 612Z",d)
        for a,b,h in((250,500,70),(340,506,96),(430,512,120),(520,540,110),(600,590,90)): o+=P(f"M{X(a-34)} {b+16}L{X(a+26)} {b-h}L{X(a+36)} {b+22}Z",d)
        # eyes that slope down to the middle
        o+=P(f"M{X(130)} 662C{X(190)} 600 {X(330)} 556 {X(440)} 566C{X(400)} 640 {X(250)} 694 {X(130)} 662Z",'#04090a')
        o+=P(f"M{X(156)} 658C{X(214)} 626 {X(330)} 590 {X(420)} 582C{X(376)} 636 {X(250)} 678 {X(156)} 658Z",'#d6e27c' if f<0 else '#93a24e')+P(f"M{X(292)} 604C{X(310)} 618 {X(304)} 640 {X(286)} 656C{X(272)} 640 {X(274)} 620 {X(292)} 604Z",'#0b1204')
        o+=P(f"M{X(96)} 660C{X(170)} 580 {X(330)} 520 {X(480)} 540L{X(446)} 578C{X(330)} 566 {X(200)} 612 {X(130)} 668Z",d)
        o+=E(X(288),628,240,120,'url(#eye)')
        o+=P(f"M{X(20)} 716Q{X(48)} 690 {X(74)} 722Q{X(46)} 732 {X(20)} 716Z",'#04090a')
        o+=P(f"M{X(0)} 752C{X(180)} 752 {X(380)} 790 {X(500)} 900C{X(540)} 960 {X(520)} 1040 {X(480)} 1125H{X(0)}Z",'#020506')
        for i,(a,y,h,w) in enumerate(((16,752,92,20),(58,753,58,17),(98,757,120,24),(146,764,66,18),(190,773,104,22),(240,786,58,18),(286,801,96,21),(334,820,54,16),(378,842,80,18),(420,868,48,14))): o+=P(f"M{X(a-w)} {y-4}Q{X(a-w*.3)} {y+h*.5} {X(a+6)} {y+h}Q{X(a+w*.8)} {y+h*.4} {X(a+w)} {y+4}Z",'#a9c2a4' if f<0 else '#5e7f72')
    for x,y,r in((752,664,9),(768,628,6),(744,596,11),(761,560,5),(846,672,7),(858,632,10),(842,590,6),(866,548,8),(850,512,5),(748,520,7)): o+=E(x,y,r,r,'none',f'stroke="#9fd0c4" stroke-width="2.5" opacity=".7"')
    # the hero on the water; what they took from him goes down to it
    o+=E(800,W0+8,330,16,'#8fc2b6','opacity=".35"')+E(800,W0+6,210,9,'#d9eadf','opacity=".5"')
    # the cloak floats open under him
    o+=P("M596 404C640 388 700 402 760 398S900 392 960 398S1040 400 1050 412C1010 432 990 424 960 440S880 446 840 452S740 456 700 440S610 430 596 404Z",'#26314c')+P("M620 416C680 440 760 430 840 440S980 424 1044 414C1010 432 990 424 960 440S880 446 840 452S740 456 700 440S630 432 620 416Z",'#10162a')
    o+=P("M706 382C740 366 800 362 850 374L858 404H706Z",'#7d8790')+P("M706 396H858V408H706Z",'#3c4750')+P("M846 376C880 368 930 374 962 380L966 402H846Z",'#5d4636')+L("M850 392H962",'#33251e',4)+P("M956 374C972 352 990 356 988 376L986 402H956Z",'#3a2117')+L("M766 366V406",'#3a2117',7)+R(760,378,13,12,GO)
    o+=P("M640 392C640 360 684 352 704 374L712 398C690 410 646 410 640 392Z",'#46567a')+P("M650 394C650 370 682 362 698 380L700 398C684 404 656 404 650 394Z",'#ead6b8')+P("M664 366L672 354L678 368Z",'#ead6b8')+L("M660 378L668 376M676 374L684 376",'#4a2a26',3)
    o+=L("M640 388C642 358 684 350 706 374C740 360 800 356 850 370C880 364 930 370 958 374C972 350 990 352 990 376",'#e9fff2',3)
    for x,k in((742,-1),(866,1)):
        o+=L(f"M{x} 410Q{x+k*8} 436 {x+k*4} 462",'#d9c3a6',10)+L(f"M{x+k*4} 456L{x+k*5} 476",'#ead6b8',8)
        o+=L(f"M{x+k*2} 452C{x+k*34} 510 {x-k*22} 560 {x+k*10} 620S{x-k*20} 700 {x-k*18} 756",'#c22a30',6,'opacity=".9"')+L(f"M{x+k*4} 456C{x+k*60} 520 {x+k*2} 580 {x+k*42} 640S{x+k*6} 720 {x} 756",'#8c1a26',4,'opacity=".8"')
    return picture(o,glow('sky','#7fb0a8',.55)+glow('eye','#d6e27c',.28)+lin('beam',[(0,'#e9fff2',.5),(1,'#e9fff2',.12)])+lin('beam2',[(0,'#bfe9da',.28),(1,'#bfe9da',0)])+lin('deep',[(0,'#1c5055',1),(.25,'#0f3136',1),(1,'#020607',1)]),.75)
def scene_2_2():
    "the vines beat like veins, and the door has teeth"
    rnd=random.Random(9)
    o=full('url(#sky)')+E(800,330,760,420,'url(#haze)')
    # far trees in the fog
    def tree(x,b,h,c,k=1,seed=0):
        r=random.Random(seed); g=P(f"M{x-h*.05} {b}C{x-h*.02} {b-h*.4} {x-h*.03} {b-h*.7} {x} {b-h}C{x+h*.015} {b-h*.7} {x+h*.03} {b-h*.4} {x+h*.06} {b}Z",c)
        for i in range(9):
            y=b-h*(.35+.065*i); f=1 if i%2 else -1; l=h*r.uniform(.16,.34)*(1-i*.05); ex,ey=x+f*l,y-l*r.uniform(.3,.8)
            g+=L(f"M{x} {y:.0f}Q{x+f*l*.5:.0f} {y+4:.0f} {ex:.0f} {ey:.0f}M{x+f*l*.55:.0f} {y-l*.1:.0f}L{x+f*l*.7:.0f} {y-l*.62:.0f}M{x+f*l*.75:.0f} {y-l*.25:.0f}L{x+f*l*1.15:.0f} {y-l*.2:.0f}",c,round(h*.016,1))
        return g
    for i,(x,h) in enumerate(((250,330),(420,250),(1190,270),(1370,350),(60,300),(1560,300))): o+=tree(x,620,h,'#7f8d7c',seed=i)
    # the tower
    hw=lambda y:138+70*(max(y,0)/640)**1.6
    cuts=(-1,-.7,-.25,.3,.75,1); cols=('#59645c','#6d776a','#525c55','#39423f','#262d2d')
    for k in range(5): o+=P(f"M{800+cuts[k]*hw(0):.0f} -5L{800+cuts[k+1]*hw(0):.0f} -5"+''.join(f"L{800+cuts[k+1]*hw(y):.0f} {y}" for y in range(80,641,80))+''.join(f"L{800+cuts[k]*hw(y):.0f} {y}" for y in range(640,-1,-80))+"Z",cols[k])
    for y in range(20,640,38):
        for _ in range(4):
            u=rnd.uniform(-.95,.8); o+=R(round(800+u*hw(y)),y,rnd.randint(18,34),8,'#1f2626',2,'opacity=".3"')
    for y in(96,330): o+=P(f"M{800-hw(y)-14:.0f} {y}H{800+hw(y)+14:.0f}V{y+16}H{800-hw(y)-14:.0f}Z",'#7d8878')+P(f"M800 {y}H{800+hw(y)+14:.0f}V{y+16}H800Z",'#333c3a')
    def win(x,y,w,h,c): return P(f"M{x-w-7} {y+h}V{y}Q{x-w-7} {y-w*1.7} {x} {y-w*2.1}Q{x+w+7} {y-w*1.7} {x+w+7} {y}V{y+h}Z",'#87917f')+P(f"M{x-w} {y+h}V{y}Q{x-w} {y-w*1.2} {x} {y-w*1.6}Q{x+w} {y-w*1.2} {x+w} {y}V{y+h}Z",c)
    for x,y in((700,210),(905,205),(690,420),(912,428)): o+=win(x,y,13,38,'#0c1111')
    o+=E(800,262,260,230,'url(#lamp)')+win(800,262,22,56,'#ffd98a')+L("M800 230V316M779 284H821",'#6b4a20',4)
    # the door: a mouth
    o+=P("M716 652V500Q716 430 800 404Q884 430 884 500V652Z",'#8b9583')+P("M800 404Q884 430 884 500V652H800Z",'#444d49')+P("M732 652V504Q732 448 800 424Q868 448 868 504V652Z",'#140a10')+E(800,600,120,130,'url(#sweet)')
    for x in(746,772,800,828,854): o+=P(f"M{x-12} {446-abs(x-800)*-.28:.0f}L{x} {498-abs(x-800)*.1:.0f}L{x+12} {446-abs(x-800)*-.28:.0f}Z",'#cfd4bd' if x<800 else '#8b9583')
    for f,c,d in((-1,'#5a3c2c','#3d271d'),(1,'#38231b','#22140f')):
        X=lambda x:800+f*x
        o+=P(f"M{X(68)} 508L{X(128)} 492V668L{X(68)} 652Z",c)+L(f"M{X(88)} 504V656M{X(108)} 498V662",d,4)+L(f"M{X(68)} 552L{X(128)} 540M{X(68)} 616L{X(128)} 622",'#8a7a5a' if f<0 else '#4c4434',6)
    # vines that beat like veins
    vines=("M560 668C600 590 700 600 690 520S620 420 720 380S980 360 960 280S780 220 700 170S640 70 700 -10","M1060 668C1010 600 930 610 930 540S1010 440 930 400S640 330 640 270S800 160 900 130S960 40 920 -10","M640 670C620 620 600 560 640 500S600 400 640 340","M985 670C1000 610 990 560 960 510S1010 380 970 330")
    for i,d in enumerate(vines):
        w=26 if i<2 else 16
        o+=L(d,'#141c18',w+7)+L(d,'#3d5a3c' if i%2==0 else '#2d4631',w)+L(d,'#7d2734',w*.42)+L(d,'#e8606a',w*.14)
    for x,y,a in((690,520,20),(640,430,200),(720,380,-30),(850,362,10),(960,280,60),(700,170,-60),(930,540,150),(968,460,0),(930,400,200),(640,270,180),(760,180,-20),(900,130,20),(612,620,190),(1012,610,-10),(655,560,20),(985,520,10)):
        o+=at(x,y,a,P("M4 0C20 -30 56 -26 70 0C50 20 22 20 4 0Z",'#56784d')+P("M4 0C22 6 48 6 70 0C50 20 22 20 4 0Z",'#2d4631')+L("M8 0H56",'#a83a48',2.5))+at(x,y,a+110,P("M-7 0L0 -26L7 0Z",'#1f2d22'))
    # swamp
    o+=R(X0,640,FW,FH-640,'url(#mud)')
    for i in range(46):
        y=660+i*10+rnd.uniform(-4,4); x=rnd.uniform(-200,1700); w=rnd.uniform(60,260)*(.5+(y-640)/300); o+=E(x,y,w,3+(y-640)*.02,'#a9b59a' if i%3 else '#39463e',f'opacity="{.22 if i%3 else .5}"')
    for y,x,w in((668,800,58),(690,790,70),(716,812,82),(748,796,100),(790,806,124),(842,798,150)): o+=E(x,y,w,w*.13,'#8c967f')+E(x+w*.15,y+w*.03,w*.85,w*.1,'#59645a')
    o+=E(800,690,420,60,'url(#sweet)')
    for x,y,w,op in((300,620,620,.6),(1330,640,640,.6),(800,655,500,.28),(500,560,420,.3),(1150,540,430,.3)): o+=E(x,y,w,64,'url(#fog)',f'opacity="{op}"')
    o+=hero(800,782,.92,'#ffe3a0','#c7a06a')
    for i in range(70):
        f=1 if i%2 else -1; x=800+f*rnd.uniform(330,1000); y=rnd.uniform(760,900); h=rnd.uniform(60,170); o+=L(f"M{x:.0f} {y:.0f}Q{x+rnd.uniform(-8,8):.0f} {y-h*.6:.0f} {x+rnd.uniform(-30,30):.0f} {y-h:.0f}",'#141b18' if i%3 else '#2b362e',rnd.choice((3,4,6)))
    for x in(-40,1650): o+=P(f"M{x-46} 860C{x-60} 900 {x-130} 906 {x-170} 930C{x-60} 924 {x+60} 926 {x+190} 934C{x+130} 908 {x+70} 900 {x+56} 860Z",'#0f1413')
    o+=tree(-40,900,900,'#111715',seed=21)+tree(1650,900,960,'#0d1211',seed=22)
    return picture(o,lin('sky',[(0,'#3b4a48',1),(.35,'#74857a',1),(.6,'#a9b49b',1),(1,'#a9b49b',1)])+lin('mud',[(0,'#7e8b78',1),(.3,'#3d4a42',1),(1,'#0f1513',1)])+glow('haze','#dfe5c8',.6)+glow('fog','#cfd8c0',.95)+glow('lamp','#ffd98a',.6)+glow('sweet','#e8909a',.5),.7)
def scene_3_1():
    "the tower that was not there yesterday"
    rnd=random.Random(12)
    o=full('#1c100d')+R(330,60,940,640,'url(#sky)')
    o+=E(960,560,420,300,'url(#sun)')+E(1010,560,74,74,'#ffe2a0')
    for x,y,w in((560,250,190),(700,300,120),(1140,220,170),(1080,340,130),(470,370,120)): o+=P(f"M{x-w} {y}C{x-w*.5} {y-22} {x+w*.4} {y-26} {x+w} {y}C{x+w*.4} {y+9} {x-w*.4} {y+10} {x-w} {y}Z",'#b65a55','opacity=".7"')
    o+=P("M330 590C480 540 600 570 760 560S1080 530 1270 590V720H330Z",'#6e3a44')
    # the tower that was not there yesterday
    tw=lambda y:62+34*(y/600)**1.5
    o+=''.join(P(f"M{800+a*tw(60):.0f} 60L{800+b*tw(60):.0f} 60L{800+b*tw(600):.0f} 606L{800+a*tw(600):.0f} 606Z",c) for a,b,c in((-1,-.3,'#4a3556'),(-.3,.45,'#382845'),(.45,1,'#e07a4c')))
    for y in(150,280,420): o+=P(f"M{800-tw(y)-9:.0f} {y}H{800+tw(y)+9:.0f}V{y+13}H{800-tw(y)-9:.0f}Z",'#5d4468')+R(800+.45*tw(y),y,.55*tw(y)+9,13,'#ffb06a')
    for x,y in((775,200),(812,232),(782,336),(818,364),(776,478),(816,500)): o+=P(f"M{x-7} {y+26}V{y}Q{x} {y-14} {x+7} {y}V{y+26}Z",'#120a18')
    o+=P("M776 606V564Q800 540 824 564V606Z",'#120a18')
    o+=''.join(L(f"M{x-s} {y-s*.5}Q{x-s*.4} {y-s*.7} {x} {y}Q{x+s*.4} {y-s*.7} {x+s} {y-s*.5}",'#1d101c',3.5) for x,y,s in((660,170,18),(694,138,13),(912,190,17),(940,152,12),(640,220,11),(956,246,14)))
    o+=P("M330 640C520 590 700 620 800 604S1100 600 1270 640V720H330Z",'#3f2230')+P("M786 606H816C830 640 760 650 790 700H700C690 660 800 640 786 606Z",'#d98a56')
    # the hut around the door
    o+=P("M-200 0H1800V1125H-200ZM392 712V250Q400 110 560 92Q800 66 1040 92Q1200 110 1208 250V712Z",'#2a1812','fill-rule="evenodd"')
    for x in range(-190,1800,58):
        if 372<x<1215: continue
        o+=R(x,0,30,730,'#3a231a' if x<800 else '#22130f')+L(f"M{x+rnd.randint(6,24)} 60V700",'#1a0d0a',3)
    for f,c,d in((-1,'#7a4a2e','#4a2a1c'),(1,'#4a2a1c','#ffb06a')):
        X=lambda x:800+f*x
        o+=P(f"M{X(402)} 720V250Q{X(396)} 112 {X(240)} 94L{X(236)} 64Q{X(434)} 80 {X(446)} 250V720Z",c)+L(f"M{X(402)} 712V250Q{X(396)} 112 {X(240)} 94",'#ffb06a' if f<0 else '#7a3f2c',5)
    o+=P("M560 92Q800 66 1040 92L1036 62Q800 34 564 62Z",'#5d3724')+L("M560 93Q800 67 1040 93",'#e08a50',4)
    # straw hangs from the roof
    for i in range(330):
        x=rnd.uniform(-200,1800); h=rnd.uniform(30,120)+abs(x-800)*.07; o+=L(f"M{x:.0f} -5Q{x+rnd.uniform(-9,9):.0f} {h*.6:.0f} {x+rnd.uniform(-20,20):.0f} {h:.0f}",rnd.choice(('#8a5a32','#6b4226','#b07a42','#4a2c1b')),rnd.choice((3,4,5)))
    # floor, and the light that comes in
    o+=P("M-200 700H1800V1125H-200Z",'#28160f')+poly([(392,704),(1208,704),(1500,960),(100,960)],'url(#fall)')
    for y in(730,772,830): o+=L(f"M-200 {y}H1800",'#170b08',3,'opacity=".6"')
    # broken flasks
    for x,y,c in((640,770,'#5fb58e'),(716,796,'#c9564a'),(930,784,'#7a9fd0')):
        o+=E(x,y+9,44,8,c,'opacity=".75"')+poly([(x-20,y+6),(x-12,y-18),(x-2,y-6),(x+6,y-22),(x+18,y+4)],'#d6e8e4','opacity=".85"')+poly([(x+26,y+7),(x+34,y-7),(x+42,y+8)],'#8fb0ac')
    # the old man points
    x,b=508,742
    o+=E(x+20,b+6,150,16,'#0f0705','opacity=".7"')
    o+=P(f"M{x-20} {b-330}C{x-86} {b-300} {x-90} {b-160} {x-104} {b}H{x+78}C{x+76} {b-120} {x+72} {b-250} {x+24} {b-322}Z",'#4a2d2b')+P(f"M{x+6} {b-320}C{x+72} {b-260} {x+76} {b-120} {x+78} {b}H{x+20}C{x+30} {b-120} {x+20} {b-240} {x+6} {b-320}Z",'#6e4238')
    o+=L(f"M{x+22} {b-322}C{x+70} {b-256} {x+76} {b-120} {x+78} {b}",'#ffb872',5)+L(f"M{x-40} {b-270}C{x-56} {b-180} {x-58} {b-90} {x-66} {b-6}M{x-6} {b-250}C{x-10} {b-160} {x-14} {b-90} {x-18} {b-6}",'#2e1a1a',5)
    o+=P(f"M{x+8} {b-292}C{x+70} {b-306} {x+120} {b-322} {x+168} {b-336}L{x+178} {b-296}C{x+130} {b-272} {x+70} {b-252} {x+20} {b-240}Z",'#6e4238')+L(f"M{x+20} {b-294}C{x+70} {b-308} {x+120} {b-324} {x+168} {b-338}",'#ffb872',4)
    o+=P(f"M{x+166} {b-332}L{x+196} {b-342}L{x+206} {b-318}L{x+176} {b-304}Z",'#d8a988')+L(f"M{x+198} {b-338}L{x+246} {b-352}",'#e8bd98',9)+L(f"M{x+200} {b-322}L{x+214} {b-316}",'#a87560',8)
    o+=P(f"M{x-34} {b-372}C{x-36} {b-420} {x+26} {b-424} {x+34} {b-384}L{x+46} {b-364}L{x+34} {b-356}C{x+30} {b-332} {x-26} {b-330} {x-34} {b-372}Z",'#a8705a')+P(f"M{x+32} {b-392}L{x+48} {b-366}L{x+30} {b-362}Z",'#ffc890')
    o+=P(f"M{x-38} {b-366}C{x-46} {b-420} {x-6} {b-436} {x+22} {b-416}C{x-4} {b-408} {x-8} {b-388} {x-10} {b-360}L{x-30} {b-336}Z",'#d8cbbb')+P(f"M{x-6} {b-352}L{x+34} {b-354}C{x+44} {b-320} {x+36} {b-280} {x+22} {b-240}C{x-2} {b-270} {x-16} {b-310} {x-6} {b-352}Z",'#efe2cd')+L(f"M{x+6} {b-376}L{x+18} {b-374}",'#4a2420',4)
    # and holds a strip of dry flesh
    o+=L(f"M{x-50} {b-250}C{x-96} {b-220} {x-92} {b-180} {x-70} {b-160}",'#3a2222',34)+E(x-64,b-152,13,13,'#a8705a')
    o+=L(f"M{x-64} {b-148}C{x-84} {b-120} {x-44} {b-120} {x-64} {b-148}",'#d8b98c',3)+P(f"M{x-70} {b-126}C{x-80} {b-96} {x-58} {b-80} {x-72} {b-44}L{x-56} {b-40}C{x-46} {b-76} {x-62} {b-96} {x-54} {b-126}Z",'#b0503f')+L(f"M{x-66} {b-118}C{x-70} {b-92} {x-56} {b-78} {x-64} {b-50}",'#e59a78',3)
    # the boy behind him
    x2=358
    o+=P(f"M{x2-6} {b-150}C{x2-48} {b-130} {x2-46} {b-60} {x2-52} {b+6}H{x2+46}C{x2+44} {b-60} {x2+40} {b-126} {x2+8} {b-150}Z",'#5a4a34')+P(f"M{x2+8} {b-150}C{x2+40} {b-126} {x2+44} {b-60} {x2+46} {b+6}H{x2+6}Z",'#7a6242')+E(x2+2,b-176,30,33,'#b58063')+P(f"M{x2-32} {b-170}C{x2-36} {b-216} {x2+30} {b-222} {x2+34} {b-186}C{x2+10} {b-196} {x2-14} {b-188} {x2-18} {b-160}Z",'#2e1a14')+L(f"M{x2+30} {b-118}L{x2+62} {b-130}",'#b58063',11)+L(f"M{x2+42} {b-120}C{x2+44} {b-60} {x2+46} {b-30} {x2+46} {b+4}",'#ffb872',3)+L(f"M{x2+12} {b-176}V{b-170}",'#2e1a14',4)
    # the hero sits on the bed and looks out
    x,b=1086,770
    o+=R(x-150,b-58,330,30,'#6b4028')+R(x-150,b-30,18,44,'#4a2a1c')+R(x+160,b-30,18,44,'#33190f')+P(f"M{x-150} {b-76}Q{x} {b-92} {x+180} {b-76}V{b-48}Q{x} {b-34} {x-150} {b-48}Z",'#a88a68')+P(f"M{x+20} {b-86}Q{x+110} {b-86} {x+180} {b-76}V{b-48}Q{x+110} {b-40} {x+20} {b-40}Z",'#5d4634')
    for f,c,d,e in((-1,'#e6cfae','#fff3dc','#ffb872'),(1,'#8a604e','#b59f8a','')):
        X=lambda a:x+f*a
        o+=P(f"M{x} {b-268}C{X(40)} {b-262} {X(84)} {b-252} {X(92)} {b-214}L{X(108)} {b-128}L{X(84)} {b-80}L{X(62)} {b-88}L{X(76)} {b-130}L{X(64)} {b-176}L{X(56)} {b-70}H{x}Z",c)
        for k in range(5): o+=P(f"M{X(62-k)} {b-204+k*25}L{x} {b-194+k*25}V{b-177+k*25}L{X(61-k)} {b-187+k*25}Z",d)
        o+=P(f"M{X(94)} {b-206}L{X(66)} {b-196}L{X(68)} {b-176}L{X(98)} {b-186}Z",d)
        if e: o+=L(f"M{X(26)} {b-264}C{X(60)} {b-258} {X(86)} {b-248} {X(93)} {b-214}L{X(108)} {b-128}L{X(86)} {b-82}",e,4)
    o+=E(x-30,b-150,20,13,'#a3262c','opacity=".9"')+E(x-26,b-122,10,7,'#a3262c','opacity=".8"')
    o+=P(f"M{x} {b-346}C{x-34} {b-346} {x-40} {b-310} {x-32} {b-284}L{x-20} {b-256}H{x}Z",'#5b3a2a')+P(f"M{x} {b-346}C{x+34} {b-346} {x+40} {b-310} {x+32} {b-284}L{x+20} {b-256}H{x}Z",'#2c1a15')+P(f"M{x-38} {b-320}L{x} {b-312}L{x+38} {b-324}V{b-306}L{x} {b-294}L{x-37} {b-302}Z",'#fff3dc')
    o+=L(f"M{x-24} {b-254}Q{x} {b-240} {x+24} {b-254}",'#d8b98c',4)
    return picture(o,lin('sky',[(0,'#3a2f55',1),(.45,'#a8505a',1),(.85,'#f0a05a',1),(1,'#f8c878',1)])+glow('sun','#ffd98a',.9)+lin('fall',[(0,'#f09a55',.6),(1,'#f09a55',0)]),.8)
def scene_3_2():
    "the fire opens to listen"
    rnd=random.Random(8)
    o=full('#140609')+E(800,380,1000,620,'url(#fire)')
    cx,cy=800,365
    # the fire opens in two and leans back to listen
    layers=[(560,('#6d1218','#8f1a1c','#7a151a'),13,1.0),(400,('#c23c1b','#a82a1e','#d8531f'),12,.86),(270,('#e8752a','#f0922c','#d8531f'),11,.7),(170,('#f6b03c','#fbd06a','#f0922c'),9,.55)]
    for spread,cols,n,hk in layers:
        for f in(-1,1):
            for i in sorted(range(n),key=lambda i:-abs(i-n*.35)):
                t=i/(n-1); bx=70+t*spread*.62; w=(34+spread*.085)*(1-.25*t)
                tx=bx+spread*(.12+.55*t)+rnd.uniform(-12,12); h=(800-430*t**1.3)*hk*rnd.uniform(.86,1.1); by=716-t*8; ty=by-h
                sx=bx+spread*.28*(1-t)+40+90*(1-hk)   # it bows away from him
                X=lambda x:800+f*x
                d=f"M{X(bx-w):.0f} {by:.0f}C{X(sx-w+spread*.1):.0f} {by-h*.3:.0f} {X(sx+w*.1):.0f} {by-h*.62:.0f} {X(tx):.0f} {ty:.0f}C{X(sx+w*2.2):.0f} {by-h*.66:.0f} {X(sx+w*2.5+spread*.1):.0f} {by-h*.28:.0f} {X(bx+w):.0f} {by:.0f}Z"
                o+=P(d,cols[(i+(f>0))%3])+P(f"M{X(bx):.0f} {by:.0f}C{X(sx+spread*.1+w*.5):.0f} {by-h*.3:.0f} {X(sx+w*1.1):.0f} {by-h*.62:.0f} {X(tx):.0f} {ty:.0f}C{X(sx+w*2.2):.0f} {by-h*.66:.0f} {X(sx+w*2.5+spread*.1):.0f} {by-h*.28:.0f} {X(bx+w):.0f} {by:.0f}Z",'#3a0508','opacity=".2"')+L(d,'#1a0508',6)
    o+=E(cx,330,230,330,'url(#still)')
    # the stake and the one who prays
    o+=R(786,90,14,560,'#6b3a26')+R(800,90,14,560,'#3a1c16')
    sk,sd='#f0dabb','#b07a60'
    def body(f,c,d):
        X=lambda x:800+f*x
        g=L(f"M{X(34)} 322C{X(66)} 270 {X(48)} 210 {X(10)} 158",c,20)+P(f"M{X(0)} 300C{X(24)} 298 {X(44)} 306 {X(46)} 326C{X(44)} 370 {X(34)} 400 {X(36)} 452H{X(0)}Z",c)
        g+=P(f"M{X(0)} 440H{X(38)}C{X(46)} 480 {X(40)} 520 {X(54)} 560L{X(30)} 548L{X(22)} 566L{X(0)} 548Z",'#d8c4a0' if f<0 else '#7d5f50')+P(f"M{X(4)} 546H{X(28)}L{X(22)} 632H{X(6)}Z",c)+L(f"M{X(12)} 634L{X(18)} 646",c,12)
        return g+L(f"M{X(6)} 338Q{X(22)} 346 {X(38)} 336M{X(8)} 376H{X(30)}M{X(8)} 394H{X(28)}",d,3)
    o+=body(-1,sk,'#cfa98a')+body(1,sd,'#7d4c40')
    for y in(166,182,198): o+=L(f"M784 {y}Q800 {y+9} 816 {y}",'#f6e3b8',9)+L(f"M800 {y+4}Q808 {y+4} 816 {y}",'#b08a62',9)
    for x,h in((788,30),(803,44),(813,24)): o+=P(f"M{x-4} 200V{200+h}A4 4 0 0 0 {x+4} {200+h}V200Z",'#f6e3b8')
    for y in(420,436): o+=L(f"M764 {y}Q800 {y+12} 836 {y}",'#f6e3b8',8)
    # his mouth prays by itself, and light comes out
    o+=E(800,262,90,90,'url(#pray)')+P("M800 212C776 212 768 236 772 258C776 282 788 296 800 298Z",sk)+P("M800 212C824 212 832 236 828 258C824 282 812 296 800 298Z",sd)+L("M779 250Q786 254 793 250M807 250Q814 254 821 250",'#4a2018',3.5)+E(800,278,7,10,'#fffbe0')+P("M770 252C764 214 782 200 800 200C818 200 836 214 830 252C824 232 816 224 800 224C784 224 776 232 770 252Z",'#3a1c16')
    for i,(dx,dy) in enumerate(((-54,-42),(50,-52),(-34,-88),(38,-100),(-70,6),(72,-4))): o+=L(f"M{800+dx*.4:.0f} {278+dy*.35:.0f}Q{800+dx*.8:.0f} {278+dy*.3:.0f} {800+dx} {278+dy}",'#fff3c0',3,'opacity=".8"')
    # logs
    for i in range(34):
        x=800+rnd.uniform(-330,330); y=708-(330-abs(x-800))*.16+rnd.uniform(-10,26); a=rnd.uniform(-24,24); l=rnd.uniform(90,170)
        o+=at(round(x),round(y),round(a),R(-l/2,-13,l,14,'#6b2a1c',6)+R(-l/2,1,l,13,'#2a0f0e',6)+E(-l/2+4,0,8,13,'#e8853c')+E(-l/2+4,0,4,7,'#7a2a18')+L(f"M{-l/4:.0f} 4L{l/5:.0f} 6",'#f6b03c',3))
    for i in range(90):
        a=rnd.uniform(0,6.28); r=rnd.uniform(.5,1.2); s=rnd.uniform(1.5,5); o+=E(round(cx+math.cos(a)*760*r),round(cy+math.sin(a)*420*r-60),s,s,rnd.choice(('#fbd06a','#f6b03c','#fff0b0')))
    o+=R(X0,760,FW,FH-760,'url(#ground)')
    # those who sing
    for row,(b,h,n,l,d,rim) in enumerate(((800,190,15,'#3d1216','#22090d','#f0922c'),(870,250,12,'#26090d','#150508','#e8752a'),(980,330,9,'#150508','#0c0306','#c23c1b'))):
        for i in range(n):
            x=-220+(i+.5*(row%2))*2060/(n-1)+rnd.uniform(-20,20)
            if abs(x-800)<(150 if row==0 else 210 if row==1 else 300): continue
            f=1 if x<800 else -1; hh=h*rnd.uniform(.9,1.12); o+=hood(round(x),b,hh,l,d,rim,f,None,.24)
            if i%3==row%3: o+=L(f"M{x+f*hh*.2:.0f} {b-hh*.6:.0f}L{x+f*hh*.34:.0f} {b-hh*1.02:.0f}",l,hh*.07)+E(round(x+f*hh*.35),round(b-hh*1.06),hh*.045,hh*.055,'#d88a50')
    o+=R(X0,740,FW,FH-740,'url(#ground2)')
    return picture(o,glow('fire','#e8501f',.75)+glow('still','#ffe9a8',.34)+lin('ground2',[(0,'#0c0306',0),(.35,'#0c0306',.96),(1,'#0c0306',1)])+lin('ground',[(0,'#0c0306',0),(.12,'#0c0306',1),(1,'#0c0306',1)])+glow('pray','#fff6cc',.8),.7)
def feather(x,y,l,c,d,rot=0,q=True):
    return at(x,y,rot,P(f"M0 0C{-l*.2} {l*.25} {-l*.18} {l*.75} 0 {l}Z",c)+P(f"M0 0C{l*.2} {l*.25} {l*.18} {l*.75} 0 {l}Z",d)+(L(f"M0 {-l*.1}V{l*.96}",'#f1e8d2',2.5) if q else L(f"M0 0V{l*.9}",d,2.5))+P(f"M{-l*.17} {l*.5}L{-l*.03} {l*.56}L{-l*.16} {l*.6}ZM{l*.17} {l*.36}L{l*.03} {l*.42}L{l*.16} {l*.46}Z",'#0c1c22'))
def scene_3_3():
    "three fingers on each hand; the box on the shelf listens"
    rnd=random.Random(4)
    o=full('#0d2027')+E(800,300,760,520,'url(#room)')
    # crooked planks and a shelf where something creaks
    for x in range(-200,1800,92): o+=L(f"M{x} 0L{x+rnd.randint(-16,16)} 760",'#08161b',5)
    def shelf(x,y,w): return R(x,y,w,16,'#6b4a3a')+R(x,y+16,w,8,'#2e1c18')+P(f"M{x+20} {y+24}h16l-16 34ZM{x+w-20} {y+24}h-16l16 34Z",'#2e1c18')
    o+=shelf(1290,240,400)+shelf(1330,440,380)+shelf(-140,270,400)+shelf(-160,470,390)
    def jar(x,y,h,c): return R(x-h*.3,y-h,h*.6,h,'#4f7f80',8,'opacity=".75"')+R(x-h*.3+3,y-h*.62,h*.6-6,h*.6-2,c,6)+R(x-h*.24,y-h*1.1,h*.48,h*.14,'#8a6242',3)+L(f"M{x-h*.2} {y-h*.85}V{y-h*.2}",'#d6efe6',3,'opacity=".7"')
    for a in((1330,240,70,'#7a2f5c'),(1640,240,84,'#5a7a3a'),(1390,440,80,'#a8562f'),(-90,270,76,'#5a7a3a'),(210,270,64,'#a8562f'),(-110,470,72,'#7a2f5c'),(-30,470,90,'#3a5a7a')): o+=jar(*a)
    # the box of bones on the shelf listens
    o+=R(1420,158,170,82,'#7a5238',5)+R(1505,158,85,82,'#4a2d22',5)+P("M1414 158L1424 116H1586L1596 158Z",'#2a1612')+R(1410,126,190,14,'#8f6446',4,'transform="rotate(-5 1500 130)"')
    for x in(1470,1498,1536): o+=E(x,150,6,5,'#ffd98a')
    o+=skull(1450,404,.5)+skull(1560,408,.44,'#cfc3ab','#857a6c')+skull(110,440,.44,'#cfc3ab','#857a6c')
    # feathers from the roof
    for i in range(46):
        x=rnd.uniform(-190,1790); y=rnd.uniform(20,190)+abs(x-800)*.06
        if 560<x<1040: y=min(y,60)
        c,d=rnd.choice((('#e6dcc4','#9b8f80'),('#3f6d78','#234550'),('#8a3a5a','#52203a'),('#2a333c','#12181e'),('#d98a4a','#8a4a2a'))); l=rnd.uniform(70,130)
        o+=L(f"M{x:.0f} -5V{y:.0f}",'#c9b48a',2)+feather(round(x),round(y),l,c,d,rnd.uniform(-9,9))
    # the woman: hair, shawl of feathers
    for f,c,d,e in((-1,'#a9a6a8','#7b7680','#d6d2cf'),(1,'#5a5662','#3b3844','#7b7680')):
        X=lambda x:800+f*x
        o+=P(f"M{X(0)} 72C{X(130)} 66 {X(176)} 170 {X(170)} 280C{X(168)} 380 {X(236)} 440 {X(226)} 560H{X(0)}Z",c)
        for a,b in((60,96),(100,150),(136,196)): o+=L(f"M{X(a*.6)} 96C{X(a+30)} 150 {X(b-10)} 300 {X(b+26)} 540",d if a!=100 else e,7)
        o+=P(f"M{X(0)} 430C{X(120)} 430 {X(330)} 470 {X(400)} 756H{X(0)}Z",'#6d2b4e' if f<0 else '#3b1730')
    for row in range(5):
        for f in(-1,1):
            for k in range(6):
                w=70+row*70; x=40+k*(w/3.4)+row*8; 
                if x>110+row*76: continue
                y=440+row*56+k*(6+row*2); c,d=(('#9a4370','#6d2b4e') if (k+row)%2 else ('#7d3560','#54203e')) if f<0 else (('#54203e','#33122a') if (k+row)%2 else ('#451a35','#280d20'))
                o+=feather(800+f*x,y,104,c,d,f*(-10-k*4),False) if y<650 else ''
    # her face
    o+=head(800,262,2.35)
    for f,c in((-1,'#c9a98c'),(1,'#8e6654')):
        X=lambda x:800+f*x
        o+=L(f"M{X(84)} 268Q{X(74)} 292 {X(52)} 300M{X(66)} 226Q{X(46)} 214 {X(26)} 220M{X(34)} 318Q{X(46)} 344 {X(38)} 366",c,4)
    # her eye sees you; the other is under the patch
    o+=P("M728 252Q754 228 780 254Q754 276 728 252Z",'#fff8e4')+E(755,252,12,12,'#1f7f80')+E(755,252,5.5,5.5,'#06181a')+E(751,248,3,3,'#fff')+L("M724 250Q754 222 784 252",'#4a2a26',5)
    o+=L("M700 170L900 292",'#1a0d12',9)+L("M806 236L894 200",'#1a0d12',9)+P("M812 226Q850 212 884 232Q890 274 852 290Q816 280 812 226Z",'#1a0d12')+P("M822 234Q850 222 874 238Q876 262 852 276Q828 268 822 234Z",'#4a2233')+L("M834 246L862 262M862 244L838 264",'#c99a5a',3.5)
    o+=P("M800 72C700 72 680 150 690 240C704 170 740 140 800 132C860 140 896 170 910 240C920 150 900 72 800 72Z",'#a9a6a8')+P("M800 72C900 72 920 150 910 240C896 170 860 140 800 132Z",'#5a5662')+L("M800 76V132M760 84C730 104 712 140 704 184M840 84C870 104 888 140 896 184",'#d6d2cf',4)
    o+=R(X0,752,FW,FH-752,'#0a171c')+R(X0,752,FW,7,'#2a4a50')
    # the bed, and the hero who does not remember how he got out
    o+=R(330,744,940,30,'#7a5238')+R(330,774,24,70,'#4a2d22')+R(1246,774,24,70,'#33190f')+P("M330 640Q322 600 360 600H372V760H330Z",'#8f6446')
    o+=P("M366 706C370 660 470 650 500 690L510 746H362Z",'#efe5cc')+P("M480 690C640 636 1040 640 1250 700L1262 750H470Z",'#b8863f')
    cols=('#9a3a3a','#3f6d78','#d9b36a','#5a7a5a','#7a3f6a','#c9763c')
    for i in range(11):
        x=496+i*69; f=lambda t:698-46*math.sin(math.pi*min(1,max(0,(t-470)/790))); o+=poly([(x,f(x)),(x+66,f(x+66)),(x+68,748),(x+2,748)],cols[i%6])+poly([(x,f(x)+30),(x+66,f(x+66)+30),(x+68,748),(x+2,748)],'#000','opacity=".22"')+L(f"M{x+33} {f(x+33)+6:.0f}V744",'#efe5cc',2,'stroke-dasharray="6 7" opacity=".7"')
    o+=P("M396 692C400 652 452 640 480 662C500 680 492 708 470 716C440 722 400 718 396 692Z",'#5b3a2a')+P("M418 690C420 662 456 652 476 670C488 688 478 706 460 710C440 712 420 708 418 690Z",'#ead6b8')+L("M434 682L446 678M456 676L468 676",'#4a2a26',3.5)+L("M448 700Q456 698 464 696",'#8e4a40',3)+L("M480 700C540 670 620 664 680 672",'#ead6b8',20)
    # three fingers on the heart; three more hold the necklace
    def hand3(x,y,f,c,d):
        g=''
        for a,b,p,q in((-20,30,-26,62),(2,36,2,72),(24,28,32,58)): g+=L(f"M{x+f*a*.6:.0f} {y+8}L{x+f*a} {y+b}L{x+f*p} {y+q}",c,15)+L(f"M{x+f*p} {y+q-4}L{x+f*p} {y+q+3}",d,9)
        return P(f"M{x-28} {y-34}H{x+28}L{x+30} {y+16}Q{x} {y+34} {x-30} {y+16}Z",c)+g
    o+=hand3(1040,622,-1,'#b58d74','#7d5a4a')+hand3(560,532,1,'#ead6b8','#b58d74')
    # wide sleeves; the hands come out below
    o+=P("M740 436C650 424 560 432 494 512L508 548Q560 520 614 546C650 580 690 620 740 640Z",'#8f4070')+P("M740 520C690 520 640 520 600 500L614 546C650 580 690 620 740 640Z",'#6d2b4e')+L("M508 546Q560 520 614 544",GO,10)
    o+=P("M860 440C960 446 1070 500 1106 598L1094 638Q1040 608 986 636C950 650 900 660 860 660Z",'#451a35')+P("M860 560C910 570 960 590 1000 584L986 636C950 650 900 660 860 660Z",'#2a0f22')+L("M986 634Q1040 608 1094 636",GD,10)
    for d in("M660 450C610 452 560 470 528 512","M700 470C650 470 610 480 580 504"): o+=L(d,'#6d2b4e',5)
    for d in("M930 470C990 490 1040 530 1064 590","M900 490C960 510 1000 540 1022 592"): o+=L(d,'#2a0f22',5)
    o+=L("M534 586C470 640 500 742 592 744C680 742 676 640 594 580",'#d8b98c',3.5)
    for i in range(13):
        t=i/12; a=math.pi*(1.16-1.32*t)+math.pi; x=586+math.cos(math.pi*(1-t)+0)*86; y=640+math.sin(math.pi*t)*100-(16 if .1<t<.9 else 0)
        o+=at(round(x),round(y+10),round(60-120*t),P("M-6 -20C-13 -26 -13 -14 -5 -13L-4 12C-13 13 -11 26 0 20C11 26 13 13 4 12L5 -13C13 -14 13 -26 6 -20Q0 -14 -6 -20Z",'#f6eed9' if t<.5 else '#c9bba0'))
    o+=E(590,690,170,150,'url(#bone)')
    for x,y,s,h in((250,800,1.7,70),(296,812,1.4,44),(1330,806,1.6,60)): o+=candle(x,y,s,h)
    return picture(o,glow('room','#4f9aa0',.55)+glow('bone','#ffe9b8',.35),.78)
def iris(cx,cy,s,l='#e0a03a',d='#8f4a1c'):
    o=E(cx,cy,s*.52,s*.52,'#2a1010')+E(cx,cy,s*.49,s*.49,d)
    for i in range(36):
        a=2*math.pi*i/36; k=.47 if i%2 else .4; q=lambda t,k:f"{cx+math.cos(a+t)*s*k:.1f} {cy+math.sin(a+t)*s*k:.1f}"
        o+=P(f"M{q(-.07,.2)}L{q(0,k)}L{q(.07,.2)}Z",l if math.cos(a)<0 else hexc(l,d,.45))
    return o+E(cx,cy,s*.24,s*.24,'#0c0406')+E(cx-s*.17,cy-s*.19,s*.085,s*.085,'#fff8e4')
def eye(cx,cy,s):
    "the Eye of Constantine; s is the radius of the ball"
    r=random.Random(2); o=E(cx,cy,s,s,'#cdbfa8')+P(f"M{cx} {cy-s}A{s} {s} 0 0 1 {cx} {cy+s}Z",'#8d7a6c')+E(cx-s*.05,cy-s*.05,s*.86,s*.88,'#f3ead6')+P(f"M{cx} {cy-s*.92}A{s*.8} {s*.88} 0 0 1 {cx} {cy+s*.84}Z",'#cbb9a2')
    for i in range(22):
        a=2*math.pi*i/22+r.uniform(-.1,.1); q=lambda t,k:f"{cx+math.cos(a+t)*s*k:.0f} {cy+math.sin(a+t)*s*k:.0f}"
        o+=L(f"M{q(0,.86)}Q{q(.12,.74)} {q(-.03,.62)}M{q(.05,.75)}L{q(.14,.66)}",'#b3242c',max(1.5,s*.016))
    return o+iris(cx,cy,s)
def scene_4_1():
    "everything the hero had hidden is lit at once"
    rnd=random.Random(6)
    o=full('#1c0d12')+E(800,300,1000,560,'url(#sky)')
    # rays in two tones
    for i in range(40):
        a=2*math.pi*i/40; o+=poly([(800,290),(800+math.cos(a-.045)*1500,290+math.sin(a-.045)*1500),(800+math.cos(a+.045)*1500,290+math.sin(a+.045)*1500)],'#f0a040' if i%2 else '#c9462c','opacity=".13"')
    # lids torn open in the dark
    for f in(-1,1):
        X=lambda x:800+f*x
        o+=P(f"M{X(0)} -40C{X(260)} -40 {X(500)} 120 {X(700)} 320C{X(480)} 180 {X(260)} 44 {X(0)} 40Z",'#5a1a22' if f<0 else '#32101a')+P(f"M{X(0)} 624C{X(260)} 612 {X(500)} 480 {X(700)} 320C{X(480)} 420 {X(260)} 534 {X(0)} 546Z",'#7a2428' if f<0 else '#45141e')
        o+=P(f"M{X(0)} 40C{X(260)} 44 {X(480)} 180 {X(700)} 320C{X(480)} 420 {X(260)} 534 {X(0)} 546Z",'#d9cbb2' if f<0 else '#9b8a7a')
        for a,b,c,d in((60,-16,70,-110),(190,-2,220,-96),(320,50,372,-40),(440,120,516,40),(560,206,650,140)): o+=P(f"M{X(a-20)} {b+24}Q{X((a+c)/2-14)} {(b+d)/2} {X(c)} {d}Q{X((a+c)/2+18)} {(b+d)/2+12} {X(a+22)} {b+34}Z",'#32101a' if f<0 else '#1c0a10')
        for a,b,c,d,e,g in((680,320,560,300,470,336),(600,262,520,262,430,238),(590,380,500,356,420,392),(480,190,420,214,360,190)): o+=L(f"M{X(a)} {b}Q{X(c)} {d} {X(e)} {g}M{X(c)} {d+8}L{X(c-46)} {d+40}",'#b3242c',5)
        o+=P(f"M{X(560)} 250Q{X(700)} 306 {X(716)} 322Q{X(690)} 340 {X(570)} 384Q{X(640)} 322 {X(560)} 250Z",'#a83a3c' if f<0 else '#6d2028')
    o+=iris(800,290,258)
    o+=L("M100 320C320 180 540 44 800 40S1280 180 1500 320",'#f8dc8c',5)
    # light comes down on the hero, whose feet have left the ground
    o+=poly([(742,330),(858,330),(1010,830),(590,830)],'url(#beam)')
    # everything he had hidden is lit at once
    for i in range(120):
        f=1 if i%2 else -1; y=rnd.uniform(596,830); x=800+f*(120+rnd.random()**.8*880); s=.5+(y-590)/300
        o+=E(x,y-8*s,34*s,34*s,'url(#warm)')+R(round(x-3*s,1),round(y,1),round(6*s,1),round(rnd.uniform(6,24)*s,1),'#d9bd92')+flame(round(x,1),round(y,1),round(s*.72,2))
    # the ground, with what is left of the enemy
    o+=P("M-200 830C100 790 300 816 520 806S760 822 900 806S1400 800 1800 832V1125H-200Z",'#1a0a0e')+P("M-200 830C100 790 300 816 520 806S760 822 900 806S1400 800 1800 832",'none','stroke="#c9562c" stroke-width="4"')
    for a in((560,806,.62,-28),(1070,808,.5,34)): o+=skull(a[0],a[1],a[2],'#e6d3b3','#8a6a5a','#1a0a0e',a[3],False)
    for x,y,a,k in((640,820,14,1),(980,822,-10,1.1),(470,822,-30,.9),(1180,820,20,.9)): o+=at(x,y,a,L("M-44 0H44",'#c9b08f',11)+''.join(E(i,j,9,8,'#e6d3b3') for i in(-46,46) for j in(-6,6)),k)
    for i,x in enumerate((716,748,852,886)): o+=P(f"M{x-7} 818Q{x-20+i*6} 770 {x+(-26 if x<800 else 26)} 748Q{x+4} 776 {x+9} 818Z",'#e6d3b3' if x<800 else '#8a6a5a')
    # arms open, head back
    x,y=800,640
    for f,c,d in((-1,'#46567a','#ead6b8'),(1,'#1b2036','#b58d74')):
        X=lambda a:x+f*a
        o+=P(f"M{x} {y-64}C{X(26)} {y-66} {X(60)} {y-84} {X(112)} {y-112}L{X(122)} {y-92}C{X(90)} {y-50} {X(66)} {y-30} {X(40)} {y-10}C{X(48)} {y+40} {X(64)} {y+70} {X(86)} {y+110}C{X(60)} {y+96} {X(46)} {y+112} {X(28)} {y+92}C{X(18)} {y+102} {X(8)} {y+92} {x} {y+98}Z",c)
        o+=L(f"M{X(112)} {y-104}L{X(134)} {y-122}",d,13)+L(f"M{X(134)} {y-122}L{X(142)} {y-138}M{X(134)} {y-122}L{X(152)} {y-130}M{X(134)} {y-122}L{X(152)} {y-118}",d,5)
        o+=L(f"M{X(14)} {y+88}L{X(16)} {y+128}L{X(22)} {y+144}",'#3a2117' if f<0 else '#1c0f10',14)+L(f"M{X(22)} {y-50}C{X(30)} {y} {X(30)} {y+50} {X(42)} {y+90}",'#232c44' if f<0 else '#0c0e19',4)
    o+=P(f"M{x} {y-128}C{x-30} {y-126} {x-34} {y-92} {x-24} {y-70}H{x}Z",'#5b6d96')+P(f"M{x} {y-128}C{x+30} {y-126} {x+34} {y-92} {x+24} {y-70}H{x}Z",'#222941')+P(f"M{x-17} {y-104}C{x-14} {y-122} {x+14} {y-122} {x+17} {y-104}C{x+16} {y-84} {x-16} {y-84} {x-17} {y-104}Z",'#ffe6b0')+E(x-7,y-106,4,5,'#fff')+E(x+7,y-106,4,5,'#fff')+E(x,y-93,4,5,'#7a2a18')+E(x,y-104,60,60,'url(#lit)')
    o+=L(f"M{x-24} {y-72}C{x-34} {y-92} {x-30} {y-126} {x} {y-128}C{x+30} {y-126} {x+34} {y-92} {x+24} {y-72}M{x-26} {y-66}C{x-60} {y-84} {x-80} {y-96} {x-112} {y-114}M{x+26} {y-66}C{x+60} {y-84} {x+80} {y-96} {x+112} {y-114}",'#ffe2a0',4)
    # the light inside him, small fires behind the ribs
    for dx,dy,s in((0,-30,.7),(-15,-8,.5),(14,0,.5),(-3,26,.55),(-18,48,.42),(16,52,.42)): o+=E(x+dx,y+dy-8,24,24,'url(#lit)')+flame(x+dx,y+dy,s,'#ffb84a','#fff6cc')
    o+=E(800,846,120,13,'#000','opacity=".5"')
    return picture(o,glow('sky','#c9562c',.7)+glow('lit','#ffe6a0',.55)+lin('beam',[(0,'#fff0b8',.6),(1,'#fff0b8',.04)]),.7)
def scene_4_2():
    "the bundle smiles, and pulls to the north"
    rnd=random.Random(11)
    o=full('#15131d')
    # blocks of the hall
    for j,y in enumerate(range(0,760,76)):
        for i in range(-3,16):
            x=i*150+(75 if j%2 else 0)-60; o+=R(x,y,143,69,rnd.choice(('#221f2c','#26222f','#1e1b27','#2a2634')),5)
    # the open door: snow, the way north, and far away the mouth of the dungeon
    o+=P("M560 760V330Q560 120 800 40Q1040 120 1040 330V760Z",'#4a4458')+P("M800 40Q1040 120 1040 330V760H800Z",'#2b2636')
    door="M604 760V336Q604 160 800 92Q996 160 996 336V760Z"
    o+=f'<clipPath id="door"><path d="{door}"/></clipPath><g clip-path="url(#door)">'+R(590,60,420,710,'url(#sky)')+E(800,440,300,220,'url(#dawn)')
    o+=P("M590 470L650 400L700 440L770 330L840 430L890 380L950 450L1010 410V620H590Z",'#7f95b5')+P("M770 330L840 430L800 420L786 450L770 400L750 420L738 382Z",'#eaf2f7')+P("M590 540C680 500 760 530 830 500S960 500 1010 520V770H590Z",'#c3d3e2')
    # the dungeon, a dark tooth on the hill
    o+=P("M812 506L822 430L836 452L846 404L860 446L872 420L888 508Z",'#26263a')+P("M838 508V478Q850 460 862 478V508Z",'#ffb84a')+P("M590 620C700 560 860 600 1010 560V770H590Z",'#eaf2f7')+P("M842 512C826 560 900 570 850 620S740 680 760 770H850C850 700 930 660 916 610S870 560 858 512Z",'#a9bdd2')
    for i in range(70): o+=E(round(rnd.uniform(600,1000)),round(rnd.uniform(90,750)),*(lambda r:(r,r))(rnd.choice((2,2.5,3.5,5))),'#fff','opacity=".9"')
    o+='</g>'+L(door.replace('Z',''),'#8d86a0',7)
    for f,c,d in((-1,'#6b4a38','#3f2a22'),(1,'#3f2a22','#241714')):
        X=lambda x:800+f*x
        o+=P(f"M{X(196)} 760V300Q{X(230)} 210 {X(330)} 170V806Z",c)+L(f"M{X(240)} 240V772M{X(286)} 200V786",d,6)+L(f"M{X(198)} 420L{X(328)} 396M{X(198)} 640L{X(328)} 652",'#8d86a0' if f<0 else '#4a4458',11)
    # floor, with the light of the snow on it
    o+=R(X0,756,FW,FH-756,'#1b1824')+poly([(604,758),(996,758),(1240,1125),(360,1125)],'url(#fall)')
    for y in(800,860,950): o+=L(f"M-200 {y}H1800",'#0f0d16',4,'opacity=".7"')
    # the horse came back
    hx,hy=690,622
    h=P("M-70 -92C-40 -112 20 -108 46 -98C60 -124 70 -150 92 -166L96 -184L106 -170C124 -160 138 -138 148 -122C146 -108 132 -106 122 -114L108 -118C100 -96 92 -78 82 -60L78 0H62L58 -48C30 -38 -10 -38 -34 -46L-40 0H-56L-60 -44C-76 -56 -80 -78 -70 -92Z",'#3a2a2c')+P("M30 -40L36 0H24L16 -40ZM-24 -42L-20 0H-32L-44 -42Z",'#241a1e')+P("M94 -168C72 -156 58 -126 44 -98L58 -92C70 -112 84 -140 98 -160Z",'#17101a')+P("M-70 -92C-96 -84 -98 -40 -92 -14C-80 -36 -78 -60 -62 -78Z",'#17101a')+P("M-30 -108Q0 -96 26 -108L30 -72Q0 -62 -28 -72Z",'#8f1f2b')+L("M-68 -92C-40 -112 20 -108 46 -98C60 -124 70 -150 92 -166",'#eaf2f7',3.5)+E(120,-142,3,3,'#eaf2f7')
    o+=E(hx+4,hy+1,56,6,'#5d76a0','opacity=".6"')+at(hx,hy,0,h,.62)
    # the dead enemy speaks, with more than one voice
    x,b=96,520
    o+=E(x+40,560,420,330,'url(#voice)')
    o+=f'<g transform="translate({x} {b}) rotate(-14) scale(3.7)">'+sym([("M0 -62C-44 -62 -58 -28 -53 4C-51 20 -42 26 -34 30L-31 44H0Z",'#d6ccc0','#80788a'),("M-42 0C-42 -20 -12 -18 -10 0C-12 16 -36 18 -42 0Z",'#120d17','#120d17'),("M0 10L-8 25L0 23Z",'#120d17','#120d17'),("M-30 44H0V104H-20Z",'#120d17','#0b0810'),("M-44 28L-35 32L-31 74L-24 96H0V116H-26C-38 104 -44 64 -44 28Z",'#b9aea6','#655d70')],0,0)
    o+=sym([(f"M{a-4.4} 43L{a} {56}L{a+4.4} 43Z",'#efe6d6','#a49a9f') for a in(-26,-16,-6)]+[(f"M{a-4} 98L{a} 86L{a+4} 98Z",'#efe6d6','#a49a9f') for a in(-19,-9)],0,0)+L("M14 -56L6 -40L16 -30L10 -16",'#120d17',2.4)+E(-26,2,4,4,'#d6a8ff')+E(26,2,4,4,'#d6a8ff')+'</g>'
    for i,(r,op) in enumerate(((120,.8),(190,.6),(270,.42),(360,.28))): o+=L(f"M{310+r*.55:.0f} {700-r*.72:.0f}Q{310+r*1.12:.0f} {690+i*2} {310+r*.62:.0f} {700+r*.42:.0f}",'#c79af0',6-i,f'opacity="{op}"')
    o+=P("M-200 856C-60 800 160 826 300 858S420 880 440 892H-200Z",'#1b1824')+P("M-200 888H512L356 1125H-200Z",'#16141d')
    # his hand still scratches the floor
    B1,B2='#b9aea6','#6d6478'
    o+=E(1500,862,330,30,'#000','opacity=".45"')+L("M1830 700L1610 770",B2,64)+L("M1830 690L1610 760",B1,34)+P("M1640 716L1690 790L1640 846L1540 850L1500 800L1540 740Z",B2)+P("M1640 716L1660 760L1560 800L1500 800L1540 740Z",B1)
    for a,b,c,d,e,f in((1530,756,1420,700,1330,812),(1520,790,1390,750,1290,846),(1530,820,1420,800,1330,872),(1570,846,1480,850,1410,894)):
        o+=L(f"M{a} {b}L{c} {d}",B2,32)+L(f"M{a} {b-5}L{c} {d-5}",B1,18)+L(f"M{c} {d}L{e} {f}",B2,26)+L(f"M{c-3} {d-3}L{e-3} {f-3}",B1,13)+E(c,d,20,19,B1)+P(f"M{e-12} {f-8}L{e-34} {f+26}L{e+10} {f+8}Z",'#2a2433')
    for y in(0,1,2): o+=L(f"M{1290-y*34} {872+y*8}L{1190-y*30} {900+y*10}",'#070509',5)
    # the hero leaves; the bundle pulls towards the door, and smiles
    o+=hero(985,846,1.32,'#cfe0f2','#8ea6c8','#f4fbff',True)
    o+=L("M944 700C916 706 900 700 884 690",'#33405c',26)+E(878,686,12,12,'#d8b594')
    o+=E(838,668,140,120,'url(#warmeye)')
    o+=P("M880 688C868 672 872 640 846 622C812 604 772 626 766 660C762 696 794 722 830 714C856 708 868 700 880 688Z",'#9a2f3a')+P("M880 688C868 672 872 650 860 634C866 680 830 706 786 698C800 714 820 716 830 714C856 708 868 700 880 688Z",'#5a1420')+P("M768 652L722 626L740 654L712 664L766 678Z",'#9a2f3a')+L("M880 688C850 670 830 640 834 620M876 690C840 690 800 676 776 640",'#d8606a',3.5)
    o+=P("M786 664Q816 692 850 662Q820 706 786 664Z",'#3a0f10')+P("M790 667Q816 690 846 665Q820 697 790 667Z",'#ffb84a')+E(818,680,5,7,'#1a0608')+L("M780 658L788 666M856 656L848 664",'#3a0f10',4)
    return picture(o,lin('sky',[(0,'#5d76a0',1),(.6,'#b9cde0',1),(1,'#f4e6d0',1)])+glow('dawn','#fff2d6',.9)+lin('fall',[(0,'#b9cde0',.5),(1,'#b9cde0',0)])+glow('voice','#7a4fae',.45)+glow('warmeye','#ffb84a',.5),.78)
def flask(x,y,s):
    "the Blood: a round flask with something that beats"
    g=E(0,0,54,54,'#3a070d')+E(0,0,50,50,'#6d0f18')+P("M-49 -9C-34 -20 -18 -2 0 -10S34 -22 49 -11A50 50 0 0 1 -49 -9Z",'#d42a28')+P("M0 -10C16 -18 34 -22 49 -11A50 50 0 0 1 0 50Z",'#9a1620')
    # it is alive: a knot of light, with veins that reach the glass
    veins=("M0 12C-14 6 -20 -2 -34 0M-18 2L-26 -10M0 12C-10 22 -22 22 -30 32M-14 21L-16 34","M0 12C14 4 22 2 36 6M18 4L26 -8M0 12C8 24 20 24 26 34M12 23L10 38M0 12C-2 0 4 -4 2 -12")
    g+=L(veins[0]+veins[1],'#4a0810',9)+L(veins[0],'#ffa070',4)+L(veins[1],'#ff6a48',4)+E(0,12,34,30,'url(#beatin)')+E(0,12,12,14,'#ffd9a8')+E(-1,10,6,7,'#fffbe8')
    g+=L("M-34 -20Q-28 -36 -14 -41",'#fff0e0',6)+P("M-15 -78H15V-46Q0 -40 -15 -46Z",GO)+P("M0 -78H15V-46Q8 -43 0 -43Z",GD)+R(-20,-84,40,12,GH,3)+R(0,-84,20,12,GO,3)
    for f in(-1,1): g+=P(f"M{f*15} -58C{f*62} -56 {f*74} -10 {f*58} 26L{f*48} 20C{f*60} -10 {f*48} -44 {f*15} -48Z",GO if f<0 else GD)
    return at(x,y,0,g+P("M-14 46L0 74L14 46Q0 54 -14 46Z",GO)+P("M0 74L14 46Q8 50 0 50Z",GD),s)
def scene_5():
    "the pieces look for one another"
    rnd=random.Random(15)
    o=full('#12060c')+E(800,300,900,620,'url(#red)')
    # it beats: rings of light, broken like glass
    for k,(r,c,op) in enumerate(((760,'#5a1018',.55),(560,'#7a151d',.6),(390,'#a01e24',.65),(250,'#d03a30',.7))):
        n=28-k*4
        for i in range(n):
            a0,a1=2*math.pi*i/n+k,2*math.pi*(i+.86)/n+k; w=26-k*3; q=lambda a,z:(800+math.cos(a)*z,250+math.sin(a)*z)
            o+=poly([q(a0,r),q((a0+a1)/2,r*1.012),q(a1,r),q(a1,r-w),q((a0+a1)/2,r-w*.7),q(a0,r-w)],c,f'opacity="{op}"')
    o+=E(800,250,300,300,'url(#beat)')
    # the pieces of Malaquias look for one another
    def thread(a,b,bend): 
        (x,y),(u,v)=a,b; return L(f"M{x} {y}Q{(x+u)/2+bend} {(y+v)/2-abs(bend)} {u} {v}",'#ff5a48',4,'stroke-dasharray="2 12"')+L(f"M{x} {y}Q{(x+u)/2+bend} {(y+v)/2-abs(bend)} {u} {v}",'#a81822',2)
    for t in(((250,430),(440,560),60),((150,300),(250,430),-50),((440,560),(560,690),40),((1350,430),(1180,560),-60),((1460,290),(1350,430),50),((1180,560),(1050,690),-40),((250,430),(120,600),-40),((1350,430),(1490,610),40)): o+=thread(*t)
    def half(x,y,s,rot,f):
        return f'<g transform="translate({x} {y}) rotate({rot}) scale({s*f} {s})">'+P("M0 -60C-44 -60 -56 -28 -52 2C-50 18 -42 24 -34 28L-32 46H-14L-8 40L0 46L-6 30L4 18L-7 2L5 -16L-6 -34L4 -48Z",B if f>0 else BD)+P("M-40 -2C-40 -20 -14 -18 -13 -2C-14 14 -36 16 -40 -2Z",'#1a0a10')+E(-26,-1,5,5,'#d6a8ff')+L("M-22 34V46M-12 32V42",'#1a0a10',3)+'</g>'
    o+=half(236,420,2.5,-16,1)+half(1364,420,2.5,16,-1)
    o+=crown(128,300,1.0,-26)
    # a sword in two, hands that crawl, ribs
    o+=at(1470,270,24,P("M-17 90V-60L0 -110L17 -60V90L6 74L-4 96Z",'#8fa0a8')+P("M-17 90V-60L0 -110V84Z",'#dfe5e2')+L("M0 -50V40",'#b06ae0',5))
    def hand(x,y,s,rot,f):
        g=''
        for a,b,c,d in((-34,-30,-52,-66),(-14,-42,-20,-88),(8,-42,10,-90),(28,-32,40,-74)): g+=L(f"M{a*.6:.0f} -8L{a} {b}L{c} {d}",B if f>0 else BD,11)+E(a,b,7,7,'#fff6e0' if f>0 else '#c9bba0')+L(f"M{c} {d}l{c*.1:.0f} -14",'#ff5a48',5)
        return f'<g transform="translate({x} {y}) rotate({rot}) scale({s})">{g}'+L("M-24 0L-46 -22L-62 -28",B if f>0 else BD,11)+P("M-26 -14H26L22 22L10 44L2 34L-8 48L-20 24Z",B if f>0 else BD)+'</g>'
    o+=hand(440,570,1.25,62,1)+hand(1170,570,1.25,-62,-1)
    for x,y,a,k in((110,610,-30,1.3),(1500,620,30,1.3),(560,520,50,.8),(1060,500,-50,.8)): o+=at(x,y,a,L("M-44 0H44",B if x<800 else BD,11)+"".join(E(i,j,9,8,B if x<800 else BD) for i in(-46,46) for j in(-6,6)),k)
    for i in range(60):
        a=rnd.uniform(0,6.28); r=rnd.uniform(240,900); x,y=800+math.cos(a)*r,260+math.sin(a)*r*.55; s=rnd.uniform(5,15); t=rnd.uniform(0,6.28)
        o+=poly([(x+math.cos(t+j)*s*(1+.5*(j%2)),y+math.sin(t+j)*s) for j in(0,1.7,3.4,4.9)],rnd.choice((B,BD,'#7a2f5c','#8a6124')))
    # a hill of his bones and his cloak
    o+=P("M180 830C360 790 480 742 620 734S980 730 1100 744S1330 800 1440 830V1125H180Z",'#4a1c38')+P("M800 730C920 728 1040 734 1100 744S1330 800 1440 830V1125H800Z",'#28101f')+P("M-200 836C200 800 600 826 800 820S1500 806 1800 836V1125H-200Z",'#0e0509')
    for x,y,r,s in((590,752,-18,.4),(1020,752,16,.4),(430,800,24,.34),(1190,802,-20,.34)): o+=skull(x,y,s,B if x<800 else '#c9bba0',BD,'#1a0a10',r,False)
    for x,y,a in((680,748,8),(930,750,-12),(520,788,-22),(1110,786,24),(330,820,-8),(1290,822,10)): o+=at(x,y,a,L("M-34 0H34",'#d8c9ac' if x<800 else BD,9)+''.join(E(i,j,7,6.5,B if x<800 else BD) for i in(-36,36) for j in(-5,5)))
    # the hero lifts it. The chain still hangs
    hx,hy=800,744
    for f in(-1,1): o+=P(f"M{hx+f*6} {hy-150}C{hx+f*50} {hy-190} {hx+f*52} {hy-260} {hx+f*34} {hy-330}L{hx+f*14} {hy-326}C{hx+f*26} {hy-260} {hx+f*20} {hy-210} {hx-f*8} {hy-180}Z",'#33405c' if f<0 else '#161a2b')+L(f"M{hx+f*25} {hy-332}L{hx+f*30} {hy-362}",'#ead6b8' if f<0 else '#b58d74',15)
    o+=hero(hx,hy,1.28,'#ff8a68','#c43a38','#ffc8a8',False)
    for f in(-1,1): o+=L(f"M{hx+f*20} {hy-342}C{hx+f*30} {hy-300} {hx+f*34} {hy-250} {hx+f*64} {hy-226}",GO if f<0 else GD,5,'stroke-dasharray="1 9"')
    o+=flask(800,276,1.75)
    for f in(-1,1): 
        for k in range(4): o+=L(f"M{800+f*58} {390-k*15}L{800+f*(40-k*2)} {380-k*15}",'#ead6b8' if f<0 else '#b58d74',12)
    o+=P("M912 744L926 742L980 690L972 682Z",'#75838b')
    return picture(o,glow('red','#a81822',.7)+glow('beat','#ff8a60',.8)+glow('beatin','#ffb070',.7),.72)
def scene_6_1():
    "under the skin there was clean bone; far above, a king blesses somebody else"
    rnd=random.Random(21)
    o=full('#0d0a14')+E(800,330,820,560,'url(#vio)')
    # a hall of ribs, the skeleton of a church
    for k,z in enumerate((2.6,2.0,1.55,1.2,.95)):
        t=k/4; l,d=hexc('#6d6484','#2a2433',t),hexc('#443d58','#151119',t)
        for f in(-1,1):
            X=lambda x:800+f*x/z; Y=lambda y:380+y/z
            o+=P(f"M{X(690)} {Y(400)}C{X(960)} {Y(120)} {X(900)} {Y(-520)} {X(0)} {Y(-860)}L{X(0)} {Y(-800)}C{X(800)} {Y(-460)} {X(850)} {Y(90)} {X(610)} {Y(400)}Z",l if f<0 else d)+L(f"M{X(620)} {Y(396)}C{X(856)} {Y(86)} {X(806)} {Y(-458)} {X(0)} {Y(-798)}",'#b9a9e0' if k<2 else '#6b558c',4/z)
        o+=''.join(P(f"M{800-w/z:.0f} {380+(y)/z:.0f}L{800:.0f} {380+(y+h)/z:.0f}L{800+w/z:.0f} {380+y/z:.0f}Z",l) for y,w,h in((-860,60,120),))
    # far above, a king blesses somebody else
    o+=P("M716 -5H884L868 60Q800 96 732 60Z",'#0a0710')+E(800,30,130,84,'url(#hall)')+P("M738 -5H862L850 52Q800 78 750 52Z",'#ffd98a')
    o+=P("M790 56C790 36 792 22 802 20C812 22 814 36 818 56Z",'#8f1f2b')+E(802,15,5,6,'#5a4a48')+P("M796 11L795 0L799 6L802 -4L805 6L809 0L808 11Z",'#8a6124')+L("M795 28L784 20L783 8",'#8f1f2b',4)+P("M768 58C768 46 772 40 776 40C780 40 784 46 784 58Z",'#26314c')
    for x in(748,756,828,838,846): o+=R(x-1.5,48,3,9,'#fff6dc')+E(x,46,2,3.5,'#e8752a')
    o+=poly([(752,60),(848,60),(930,420),(670,420)],'url(#down)')
    # the throne of bone, on steps
    for i in range(5):
        y=652+i*32; w=250+i*66; o+=P(f"M{800-w+18} {y}H{800+w-18}L{800+w} {y+11}H{800-w}Z",'#7a7090')+R(800-w,y+11,w,22,'#3a3348')+R(800,y+11,w,22,'#221d2c')
    o+=R(X0,812,FW,FH-812,'#0e0b14')
    for f,l,d in((-1,'#d8ccb4','#9a8d80'),(1,'#8d8078','#5a5058')):
        X=lambda x:800+f*x
        # wings of the back: long bones, fanned
        for a,h in((-46,250),(-36,320),(-26,380),(-16,430),(-6,466)): o+=at(X(60 - a*.6),470,-f*a,L(f"M0 0V{-h}",d,24)+L(f"M{-4} 0V{-h}",l,14)+E(-9,-h,14,12,l)+E(9,-h,14,12,d))
        o+=P(f"M{X(0)} 250C{X(90)} 250 {X(130)} 330 {X(130)} 440V660H{X(0)}Z",'#1d1726' if f<0 else '#130f1a')
        for k in range(6): o+=P(f"M{X(20)} {300+k*56}C{X(80)} {280+k*56} {X(128)} {300+k*56} {X(140)} {344+k*56}L{X(124)} {348+k*56}C{X(110)} {318+k*56} {X(70)} {304+k*56} {X(20)} {316+k*56}Z",l if k<2 else d)
        # arms of the throne
        o+=L(f"M{X(150)} 530L{X(236)} 566V668",d,30)+L(f"M{X(150)} 526L{X(232)} 560V668",l,16)+skull(X(238),560,.52,l,d,'#120d17',0,False)
        for x,y,k,op in((330,664,1.5,.9),(420,690,1.15,.75),(262,440,.9,.7)): o+=wisp(X(x),y,k,-f,op)
    # the cloak of the hero, the same blue, over the seat and down the steps
    for f,c,d in((-1,'#46567a','#33405c'),(1,'#222941','#161a2b')):
        X=lambda x:800+f*x
        o+=P(f"M{X(0)} 330C{X(70)} 334 {X(116)} 366 {X(126)} 430L{X(150)} 560C{X(150)} 640 {X(210)} 690 {X(236)} 770C{X(200)} 800 {X(170)} 772 {X(140)} 794C{X(110)} 812 {X(80)} 780 {X(50)} 800C{X(30)} 812 {X(12)} 800 {X(0)} 806Z",d)
        o+=P(f"M{X(0)} 400L{X(60)} 380L{X(78)} 560L{X(60)} 640L{X(74)} 770H{X(0)}Z",'#1a1522' if f<0 else '#110d18')+L(f"M{X(62)} 384L{X(80)} 560L{X(64)} 640L{X(78)} 772",c,14)
        o+=P(f"M{X(0)} 540H{X(64)}C{X(96)} 552 {X(100)} 600 {X(84)} 640L{X(80)} 742H{X(40)}L{X(36)} 640L{X(0)} 600Z",'#4a4054' if f<0 else '#2b2434')+P(f"M{X(38)} 738H{X(84)}L{X(98)} 772H{X(34)}Z",'#3a2117' if f<0 else '#1f1211')
    # hood and face: on one side skin, on the other what was under it
    o+=P("M800 196C730 198 716 260 730 320C742 356 770 372 800 376Z",'#46567a')+P("M800 196C870 198 884 260 870 320C858 356 830 372 800 376Z",'#222941')+P("M800 222C752 224 744 268 752 314C762 346 780 358 800 362C820 358 838 346 848 314C856 268 848 224 800 222Z",'#0a0710')
    o+=f'<clipPath id="skin"><rect x="700" y="180" width="100" height="220"/></clipPath><g clip-path="url(#skin)">{head(800,296,1.0)}</g>'+f'<clipPath id="under"><rect x="800" y="180" width="100" height="220"/></clipPath><g clip-path="url(#under)">{skull(800,292,.92,"#f6eed9","#e6dcc4","#120d17")}</g>'
    # the edge melts like wax
    o+=P("M797 238C806 240 812 250 810 264C808 276 816 280 816 294C816 306 808 304 808 292C806 284 803 292 803 306C803 326 806 338 801 346L796 350Z",'#ead6b8')+E(781,293,5,5,'#c79af0')+E(822,292,7,7,'#c79af0')+E(822,292,3,3,'#fff')
    # one hand melts: the bone is white and clean
    o+=L("M690 450C650 480 640 520 660 548",'#33405c',50)+P("M644 540C640 566 654 580 676 578L712 566L704 546L676 536Z",'#ead6b8')
    for a in((676,556,716,560),(672,566,712,572),(668,574,704,584)): o+=L(f"M{a[0]} {a[1]}L{a[2]} {a[3]}",'#ead6b8',9)
    o+=L("M910 450C956 470 966 430 940 392",'#1a1f33',50)+P("M918 402L936 388L962 392L964 414L930 420Z",'#46567a')
    o+=L("M938 398C934 372 934 356 936 340",'#e8dcc0',15)+L("M949 398C946 372 946 356 948 340",'#a99b84',9)
    for a,b,c,d in((920,318,908,284),(932,310,928,268),(946,310,950,266),(960,318,972,282)): o+=L(f"M942 338L{a} {b}L{c} {d}",'#f6eed9',9)+E(a,b,6,6,'#fff')
    o+=L("M928 336L906 330L896 316",'#f6eed9',9)
    # what was skin runs down
    o+=P("M926 396C924 372 930 360 940 362C952 360 960 374 958 396C960 420 950 424 948 408C944 400 940 412 940 432C940 446 930 446 930 430C930 416 926 412 926 396Z",'#e2b894')+P("M902 330C898 344 904 352 902 366A5 5 0 0 0 912 366C912 350 910 340 912 332Z",'#e2b894')+E(906,398,5,8,'#e2b894')+E(904,430,4,7,'#e2b894')
    # crown that grows out of the hood, and the Blood at the neck
    o+=crown(800,262,.86)
    o+=E(800,470,200,170,'url(#blood)')+L("M752 352C756 386 778 404 800 410",GO,5)+L("M848 352C844 386 822 404 800 410",GD,5)+flask(800,452,.72)
    o+=E(560,690,240,150,'url(#v2)')+E(1040,690,240,150,'url(#v2)')
    for i in range(50):
        a=rnd.uniform(0,6.28); r=rnd.uniform(180,760); s=rnd.uniform(1.5,4.5); o+=E(round(800+math.cos(a)*r),round(430+math.sin(a)*r*.6),s,s,rnd.choice(('#c79af0','#8a4fc0','#e8dcff')),'opacity=".8"')
    return picture(o,glow('vio','#6a3fa0',.7)+glow('v2','#8a4fc0',.35)+glow('blood','#ff3a30',.75)+glow('beatin','#ffb070',.7)+glow('hall','#ffd98a',.7)+lin('down',[(0,'#ffd98a',.34),(1,'#ffd98a',0)]),.78)
def scene_6_2():
    "the same king, now a god, seen through the crack"
    rnd=random.Random(17)
    o=full('url(#gold)')
    # through the crack: the king is a god now
    for i in range(48):
        a=2*math.pi*i/48; o+=poly([(800,250),(800+math.cos(a-.035)*1200,250+math.sin(a-.035)*1200),(800+math.cos(a+.035)*1200,250+math.sin(a+.035)*1200)],'#fff0b8' if i%2 else '#b8691c','opacity=".3"')
    for r,c in((300,'#8a4a14'),(288,'#f8dc8c'),(262,'#b8741f'),(250,'#ffeeb8')): o+=E(800,240,r,r,c)
    for i in range(32): o+=at(800,240,360*i/32,P(f"M-13 -296L0 {-390 if i%2 else -346}L13 -296Z",'#f8dc8c' if i<16 else '#b8741f'))
    R1,R2,R3,R4='#8f1f2b','#5a121e','#b83238','#3a0b15'
    # in one hand the flask, in the other the Eye
    for f,c,sk in((-1,R1,'#e6d3bd'),(1,R2,'#a88a7a')):
        X=lambda x:800+f*x
        for a,b,cc,dd,ex,ey in((90,376,280,450,300,256),):
            o+=L(f"M{X(a)} {b}Q{X(cc)} {dd} {X(ex)} {ey}",'#2a070e',62)+L(f"M{X(a)} {b}Q{X(cc)} {dd} {X(ex)} {ey}",c,50)+L(f"M{X(ex-8)} {ey+16}L{X(ex+3)} {ey-8}",GO if f<0 else GD,54)
            o+=L(f"M{X(ex)} {ey-20}L{X(ex+4)} {ey-44}",sk,26)
            for q,(u,v) in enumerate(((-22,-84),(-7,-98),(9,-98),(24,-86))): o+=L(f"M{X(ex+4+u*.5)} {ey-50}L{X(ex+4+u)} {ey+v}",sk,10)
    o+=E(496,130,150,150,'url(#blood)')+flask(496,130,1.0)+eye(1104,134,62)
    for f,c in((-1,R1),(1,R2)):
        X=lambda x:800+f*x
        o+=P(f"M{X(0)} 300C{X(100)} 310 {X(130)} 400 {X(140)} 500C{X(170)} 640 {X(260)} 740 {X(330)} 860H{X(0)}Z",c)
        for a,b,cc in((30,60,'#b83238' if f<0 else R4),(74,150,R2 if f<0 else R4),(112,230,'#b83238' if f<0 else '#7a1a26')): o+=L(f"M{X(a)} 460C{X(a*1.2)} 600 {X(b)} 700 {X(b*1.15)} 830",cc,11)
        o+=P(f"M{X(0)} 300C{X(60)} 296 {X(110)} 320 {X(136)} 372L{X(146)} 420L{X(122)} 404L{X(110)} 430L{X(90)} 404L{X(72)} 426L{X(56)} 396L{X(36)} 414L{X(18)} 386L{X(0)} 398Z",'#e6dccf' if f<0 else '#8b8290')
        o+=P(f"M{X(0)} 156C{X(48)} 156 {X(52)} 200 {X(45)} 236C{X(38)} 280 {X(20)} 312 {X(0)} 318Z",'#a8969a' if f<0 else '#54474f')
        o+=P(f"M{X(9)} 224Q{X(24)} 206 {X(42)} 218Q{X(34)} 244 {X(16)} 238Z",'#1a0608')+E(X(25),227,9,8,'#ffb84a')+E(X(25),227,4,4,'#fff')
        o+=P(f"M{X(40)} 250C{X(28)} 266 {X(14)} 262 {X(0)} 264V430L{X(14)} 384L{X(22)} 404L{X(30)} 350L{X(40)} 362C{X(46)} 310 {X(48)} 280 {X(40)} 250Z",'#efe6dc' if f<0 else '#8d8490')
    # he laughs as a child does
    o+=P("M774 270Q800 282 826 270Q822 306 800 308Q778 306 774 270Z",'#2a0610')+P("M778 272Q800 283 822 272L820 282Q800 291 780 282Z",'#fff6e0')+P("M800 220L791 254L800 258Z",'#cbb9b8')+P("M800 220L809 254L800 258Z",'#241a22')
    o+=crown(800,206,1.18)
    # those who must pray to him
    for row,(y,h,n) in enumerate(((760,74,15),(812,100,11))):
        for i in range(n):
            x=470+i*660/(n-1); o+=P(f"M{x-h*.55:.0f} {y+30}C{x-h*.5:.0f} {y-h*.5:.0f} {x-h*.2:.0f} {y-h*.7:.0f} {x:.0f} {y-h*.7:.0f}C{x+h*.3:.0f} {y-h*.6:.0f} {x+h*.5:.0f} {y-h*.2:.0f} {x+h*.55:.0f} {y+30}Z",'#4a1c14' if row==0 else '#280d0e')+L(f"M{x-h*.42:.0f} {y-h*.2:.0f}C{x-h*.34:.0f} {y-h*.6:.0f} {x-h*.16:.0f} {y-h*.7:.0f} {x:.0f} {y-h*.7:.0f}",'#f0a040',3)
    # the cell: a wall with one crack
    crack=[(470,-20),(436,90),(462,190),(414,300),(440,410),(404,520),(446,640),(424,740),(470,812),(620,838),(780,824),(960,842),(1120,816),(1184,730),(1160,630),(1200,520),(1168,400),(1194,290),(1146,180),(1172,80),(1130,-20)]
    pts='M'+'L'.join(f"{x} {y}" for x,y in crack)+'Z'
    o+=P("M-200 -20H1800V1125H-200Z"+pts,'#14101a','fill-rule="evenodd"')
    for j,y in enumerate(range(-10,840,92)):
        for i in range(-2,14):
            x=i*176+(88 if j%2 else 0)-200; 
            if x+168<404 or x>1204: o+=R(x,y,168,84,rnd.choice(('#1d1826','#211b2b','#19141f','#251f30')),7)
    o+=L(pts,'#ffcf7d',7)+L('M'+'L'.join(f"{x-15 if x<800 else x+15} {y}" for x,y in crack[:9]),'#6b4426',12)+L('M'+'L'.join(f"{x+15} {y}" for x,y in crack[12:]),'#4a2c1e',12)
    for a,b,c in(((404,520),(330,560),(300,640)),((436,90),(350,60),(300,-10)),((1200,520),(1290,490),(1330,410)),((1160,630),(1250,680),(1270,760))): o+=L(f"M{a[0]} {a[1]}L{b[0]} {b[1]}L{c[0]} {c[1]}",'#070509',7)
    # the floor of the cell and the light on it
    o+=P("M-200 830H470L620 838L780 824L960 842L1120 816H1800V1125H-200Z",'#0f0c14')+poly([(470,826),(1130,826),(1400,1125),(200,1125)],'url(#floor)')
    # wax falls from the roof
    for i in range(44):
        x=-190+i*46+rnd.uniform(-12,12); h=(rnd.uniform(14,44) if 400<x<1200 else rnd.uniform(50,150))+max(0,abs(x-800)-300)*.12; w=rnd.uniform(9,18); c,d=('#f0dcb4','#b08a68') if x<800 else ('#b99872','#7a5a4a')
        o+=P(f"M{x-w*1.9:.0f} -5C{x-w:.0f} {h*.2:.0f} {x-w:.0f} {h*.6:.0f} {x-w*.7:.0f} {h:.0f}A{w*.7:.1f} {w*.7:.1f} 0 0 0 {x+w*.7:.0f} {h:.0f}C{x+w:.0f} {h*.6:.0f} {x+w:.0f} {h*.2:.0f} {x+w*1.9:.0f} -5Z",c)+P(f"M{x:.0f} -5V{h+w*.7:.0f}A{w*.7:.1f} {w*.7:.1f} 0 0 0 {x+w*.7:.0f} {h:.0f}C{x+w:.0f} {h*.6:.0f} {x+w:.0f} {h*.2:.0f} {x+w*1.9:.0f} -5Z",d)
    for x,y in((300,250),(300,420),(300,610),(1322,330),(120,380),(1510,460)): o+=P(f"M{x} {y-20}C{x+9} {y-4} {x+9} {y+9} {x} {y+9}C{x-9} {y+9} {x-9} {y-4} {x} {y-20}Z",'#f8e6bd')
    # the prisoner sits and looks
    hx,b=300,838
    o+=E(hx+20,b+4,170,20,'#d9bd92')+E(hx+30,b+7,140,13,'#a87f63')
    o+=P(f"M{hx-10} {b-190}C{hx-60} {b-176} {hx-84} {b-90} {hx-96} {b}H{hx+30}V{b-160}Z",'#222941')+P(f"M{hx-10} {b-190}C{hx+40} {b-176} {hx+60} {b-110} {hx+66} {b-70}L{hx+126} {b-86}L{hx+150} {b}H{hx+10}C{hx+10} {b-80} {hx+6} {b-150} {hx-10} {b-190}Z",'#46567a')
    o+=P(f"M{hx-4} {b-262}C{hx-48} {b-262} {hx-56} {b-216} {hx-40} {b-182}L{hx+26} {b-172}C{hx+46} {b-200} {hx+42} {b-250} {hx-4} {b-262}Z",'#33405c')+P(f"M{hx+6} {b-250}C{hx+36} {b-240} {hx+40} {b-206} {hx+26} {b-184}C{hx+4} {b-190} {hx-2} {b-226} {hx+6} {b-250}Z",'#ead6b8')+L(f"M{hx+20} {b-220}L{hx+30} {b-219}",'#4a2a26',4)
    o+=L(f"M{hx-4} {b-262}C{hx+42} {b-250} {hx+46} {b-200} {hx+28} {b-176}C{hx+50} {b-150} {hx+60} {b-110} {hx+66} {b-72}L{hx+126} {b-88}L{hx+150} {b-2}",'#ffcf7d',4)+L(f"M{hx+20} {b-140}C{hx+40} {b-100} {hx+70} {b-90} {hx+112} {b-96}",'#33405c',24)+E(hx+118,b-98,12,11,'#ead6b8')+R(hx+98,b-112,12,28,'#8d86a0',3)
    o+=L(f"M{hx+104} {b-84}C{hx+90} {b-30} {hx+30} {b+10} {hx-60} {b-6}S{hx-200} {b-60} {hx-240} {b-190}",'#8d86a0',7,'stroke-dasharray="12 8"')
    return picture(o,'<radialGradient id="gold" gradientUnits="userSpaceOnUse" cx="800" cy="260" r="760"><stop offset="0" stop-color="#ffd070"/><stop offset=".6" stop-color="#d07a24"/><stop offset="1" stop-color="#6d2a16"/></radialGradient>'+glow('blood','#ff3a30',.8)+glow('beatin','#ffb070',.7)+lin('floor',[(0,'#f0a040',.5),(1,'#f0a040',0)]),.62)
