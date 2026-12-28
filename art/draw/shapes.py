"""Shapes every card shares. A card is 500x700; the light comes from the left."""
import math
W,H=500,700
def P(d,f,x=''): return f'<path d="{d}" fill="{f}" {x}/>'
def L(d,c,w,x=''): return f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" {x}/>'
def E(cx,cy,rx,ry,f,x=''): return f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="{f}" {x}/>'
def R(x,y,w,h,f,r=0,e=''): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{f}" {e}/>'
def glow(i,c,a=.8): return f'<radialGradient id="{i}"><stop offset="0" stop-color="{c}" stop-opacity="{a}"/><stop offset="1" stop-color="{c}" stop-opacity="0"/></radialGradient>'
def card(body,mid,edge,defs='',cy=.36,w=W,foot=True):
    "w wider than W adds the same room on both sides; x=250 stays the centre. foot is the dark floor"
    x=(W-w)/2
    floor=f'<rect x="{x}" y="520" width="{w}" height="90" fill="url(#foot)"/><rect x="{x}" y="609" width="{w}" height="91" fill="#0f0a0d"/>' if foot else ''
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x} 0 {w} {H}" width="{w}" height="{H}"><defs>
<radialGradient id="bg" cx=".5" cy="{cy}" r=".62"><stop offset="0" stop-color="{mid}"/><stop offset="1" stop-color="{edge}"/></radialGradient>
<linearGradient id="foot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0f0a0d" stop-opacity="0"/><stop offset="1" stop-color="#0f0a0d"/></linearGradient>
<clipPath id="lh"><rect x="0" y="0" width="250" height="700"/></clipPath><clipPath id="rh"><rect x="250" y="0" width="250" height="700"/></clipPath>
<filter id="grain" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .9  0 0 0 0 .8  0 0 0 0 .7  0 0 0 .9 -.42"/></filter>{defs}</defs>
<rect x="{x}" width="{w}" height="{H}" fill="url(#bg)"/>{body}
{floor}
<rect x="{x}" width="{w}" height="{H}" filter="url(#grain)" opacity=".16"/></svg>'''
def split(shape,l,r):
    "same shape, light half and dark half"
    return f'<g clip-path="url(#lh)">{shape(l)}</g><g clip-path="url(#rh)">{shape(r)}</g>'
def flame(x,y,s,c1='#e8a33d',c2='#fbe6ae'):
    d=lambda k:f"M{x} {y-34*s*k} C{x+4*s*k} {y-20*s*k} {x+12*s*k} {y-14*s*k} {x+9*s*k} {y-4*s*k} C{x+7*s*k} {y+3*s*k} {x-7*s*k} {y+3*s*k} {x-9*s*k} {y-4*s*k} C{x-11*s*k} {y-13*s*k} {x-3*s*k} {y-18*s*k} {x} {y-34*s*k}Z"
    return P(d(1),c1)+P(d(.55),c2)
def ruff(cx,cy,rx,ry,n,l,r,ls,rs):
    "pleated collar seen slightly from above"
    o=''
    for i in range(n):
        a,b=2*math.pi*i/n,2*math.pi*(i+1)/n; m=(a+b)/2
        p=lambda t,k:(cx+rx*k*math.cos(t),cy+ry*k*math.sin(t))
        (x0,y0),(x1,y1),(xm,ym)=p(a,1),p(b,1),p(m,1.13); (u0,v0),(u1,v1)=p(a,.3),p(b,.3); um,vm=p(m,.3)
        left=math.cos(m)<0
        o+=P(f"M{u0:.1f} {v0:.1f}L{x0:.1f} {y0:.1f}L{xm:.1f} {ym:.1f}L{um:.1f} {vm:.1f}Z",l if left else r)
        o+=P(f"M{um:.1f} {vm:.1f}L{xm:.1f} {ym:.1f}L{x1:.1f} {y1:.1f}L{u1:.1f} {v1:.1f}Z",ls if left else rs)
    return o
SK,SD='#ead6b8','#b58d74'
def head(cx,cy,s=1):
    f=lambda c:P(f"M{cx} {cy-62*s}C{cx+34*s} {cy-62*s} {cx+44*s} {cy-34*s} {cx+41*s} {cy-6*s}C{cx+39*s} {cy+24*s} {cx+18*s} {cy+56*s} {cx} {cy+58*s}C{cx-18*s} {cy+56*s} {cx-39*s} {cy+24*s} {cx-41*s} {cy-6*s}C{cx-44*s} {cy-34*s} {cx-34*s} {cy-62*s} {cx} {cy-62*s}Z",c)
    o=split(f,SK,SD)
    o+=P(f"M{cx} {cy-18*s}L{cx+11*s} {cy+18*s}L{cx} {cy+22*s}Z",'#8e6654')+P(f"M{cx} {cy-18*s}L{cx-8*s} {cy+19*s}L{cx} {cy+22*s}Z",'#f4e6cd')
    o+=P(f"M{cx-31*s} {cy-4*s}Q{cx-20*s} {cy+8*s} {cx-9*s} {cy-3*s}Q{cx-20*s} {cy+2*s} {cx-31*s} {cy-4*s}Z",'#4a2a26')+P(f"M{cx+31*s} {cy-4*s}Q{cx+20*s} {cy+8*s} {cx+9*s} {cy-3*s}Q{cx+20*s} {cy+2*s} {cx+31*s} {cy-4*s}Z",'#2e1819')
    o+=P(f"M{cx-32*s} {cy-20*s}L{cx-8*s} {cy-25*s}L{cx-9*s} {cy-21*s}Z",'#c9a98c')+P(f"M{cx+32*s} {cy-20*s}L{cx+8*s} {cy-25*s}L{cx+9*s} {cy-21*s}Z",'#8e6654')
    o+=P(f"M{cx-11*s} {cy+34*s}L{cx} {cy+31*s}L{cx} {cy+39*s}Z",'#8e1b1b')+P(f"M{cx+11*s} {cy+34*s}L{cx} {cy+31*s}L{cx} {cy+39*s}Z",'#5c1218')
    return o
B,BD='#f1e8d2','#a99b84'
def el(cx,cy,rx,ry): return f"M{cx-rx} {cy}A{rx} {ry} 0 1 0 {cx+rx} {cy}A{rx} {ry} 0 1 0 {cx-rx} {cy}Z"
def one(d,c,w=None): return L(d,c,w) if w else P(d,c)
def sym(items,cx=250,cy=0,s=1,rot=0,op=1):
    "items: (path, light, dark[, stroke width]); x=0 is the axis and only the left half is written"
    o=f'<g transform="translate({cx} {cy}) rotate({rot}) scale({s})" opacity="{op}">'
    for d,l,r,*w in items: o+=one(d,l,*w)+f'<g transform="scale(-1 1)">{one(d,r,*w)}</g>'
    return o+'</g>'
def at(x,y,rot,body,s=1): return f'<g transform="translate({x} {y}) rotate({rot}) scale({s})">{body}</g>'
def skull(cx,cy,s=1,l=B,r=BD,hole='#1a1014',rot=0,jaw=True):
    it=[("M0 -60C-44 -60 -56 -28 -52 2C-50 18 -42 24 -34 28L-32 46H0Z",l,r),("M-40 -2C-40 -20 -12 -18 -11 -2C-12 14 -36 16 -40 -2Z",hole,hole),("M0 8L-8 24L0 22Z",hole,hole)]
    if jaw: it+=[("M-30 50H0V72H-20Z",l,r)]
    it+=[(f"M{x} 34V46",hole,hole,2.5) for x in(-22,-11)]
    return sym(it,cx,cy,s,rot)
def teeth(xs,y,h,l=B,r=BD,w=9): return [(f"M{x-w/2} {y}L{x} {y+h}L{x+w/2} {y}Z",l,r) for x in xs]
def ball(cx,cy,rx,ry,l,r):
    return P(el(cx,cy,rx,ry),r)+P(f"M{cx} {cy-ry}A{rx} {ry} 0 0 0 {cx} {cy+ry}Z",l)
def drops(x,y,c,n=3): return ''.join(P(f"M{x} {y+k*26-12+k*2}C{x+7-k} {y+k*26} {x+5} {y+k*26+8} {x} {y+k*26+8}C{x-5} {y+k*26+8} {x-7+k} {y+k*26} {x} {y+k*26-12+k*2}Z",c) for k in range(n))
def pauldrons(y,cols,x0=62,w=108,n=3):
    it=[]
    for k in range(n):
        l,r=cols[k]; d=30*(n-1-k)
        it.append((f"M{-x0} {y+d}C{-x0-w*.45} {y-18+d} {-x0-w*.9} {y+4+d} {-x0-w} {y+66+d}C{-x0-w*.7} {y+50+d} {-x0-w*.35} {y+50+d} {-x0} {y+62+d}Z",l,r))
    return it
def hel(cy,rx,ry):
    "left half of an ellipse on the axis"
    return f"M0 {cy-ry}A{rx} {ry} 0 0 0 0 {cy+ry}Z"
