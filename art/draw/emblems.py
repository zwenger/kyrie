"""Talents, relics and tokens of the campaign sheet: a pale emblem on a 100x100 notched tile."""
from shapes import *
A,S='#f4ead3','#d3c19d'  # emblem in light and in shade
TEAL,ORANGE,RED,PURPLE,SAND=('#3f837c','#2b625f'),('#c2662a','#94481c'),('#b32b2e','#841c25'),('#64397f','#472660'),('#cdbd96','#b09f77')
NOTCH="M12 3H88A9 9 0 0 0 97 12V88A9 9 0 0 0 88 97H12A9 9 0 0 0 3 88V12A9 9 0 0 0 12 3Z"
def tile(c,body):
    light,dark=c
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">{P(NOTCH,light)}'
            f'<g transform="translate(50 50)">{body}</g></svg>')
def almond(w,h): return f"M{-w} 0Q0 {-h*2} {w} 0Q0 {h*2} {-w} 0Z"
def slit(h,w): return f"M0 {-h}Q{w} 0 0 {h}Q{-w} 0 0 {-h}Z"
def star(n,r,q,turn=0):
    p=[(r if i%2==0 else q, math.pi*i/n-math.pi/2+turn) for i in range(2*n)]
    return 'M'+'L'.join(f"{k*math.cos(a):.1f} {k*math.sin(a):.1f}" for k,a in p)+'Z'
def shield(k=1): return f"M0 {-32*k}L{26*k} {-24*k}V{-2*k}C{26*k} {16*k} {12*k} {27*k} 0 {33*k}C{-12*k} {27*k} {-26*k} {16*k} {-26*k} {-2*k}V{-24*k}Z"
def blade(top=-36,c=RED):
    "a sword that points up"
    return P(f"M0 {top}L-5 {top+9}V14H0Z",A)+P(f"M0 {top}L5 {top+9}V14H0Z",S)+R(-13,13,26,5.500,A,2)+R(-2.5,20,5,12,S,1)+E(0,34,4,4,A)

# Exploration
def agile_1():
    return tile(TEAL,at(0,3,-14,P(almond(36,17),A)+P(slit(16,9),TEAL[1])+L("M-37 -7Q-8 -31 24 -17",A,4)+L("M-26 -21Q-4 -35 16 -28",S,3)+L("M-16 19Q8 26 30 12",S,3)))
def agile_2():
    return tile(TEAL,P(star(8,40,25),S)+E(0,0,26,26,TEAL[1])+E(0,0,22,22,A)+P(slit(19,11),TEAL[1])+E(-9,-9,3,3,'#fff'))
def intuition():
    face="M-4 -36C18 -38 29 -21 27 -3C26 9 19 13 19 22L23 36H-9L-8 27C-17 29 -22 26 -20 20L-23 15L-20 11L-28 5L-22 -8C-25 -23 -17 -35 -4 -36Z"
    # the blindfold has an eye painted on it
    return tile(TEAL,P(face,A)+P("M-4 -36C18 -38 29 -21 27 -3C26 9 19 13 19 22L23 36H9C12 10 18 -20 -4 -36Z",S)+P("M-25 -17L28 -14V0L-24 -2Z",TEAL[1])+P("M26 -10L41 1L36 5L41 14L25 -3Z",TEAL[1])+at(-9,-9,2,P(almond(11,5),A)+E(0,0,2.6,2.6,TEAL[1])))
def perfect_sight():
    o=L(el(0,0,25,25),A,5)+''.join(at(0,0,45*i,P("M-5 -26L0 -41L5 -26Z" if i%2==0 else "M-4 -26L0 -35L4 -26Z",A)+P("M-3 -23L0 -15L3 -23Z",S)) for i in range(8))
    return tile(TEAL,o+E(0,0,13,13,A)+E(0,0,8.5,8.5,TEAL[1])+E(0,0,4,4,A))
def charisma():
    return tile(TEAL,L(el(0,-32,6,6),A,3.5)+sym([("M0 -27C-10 -27 -16 -21 -25 -13H0Z",A,S),("M-22 -10H-17L-12 27H-17Z",A,S),("M0 -10H-18L-13 27H0Z",TEAL[1],TEAL[1]),("M0 27H-20V34H0Z",A,S)],0)+flame(0,19,.85,A,TEAL[0]))
# Survival
def endurance():
    steam=''.join(L(f"M{x} -24C{x-5} -28 {x+5} -32 {x} -37",A,3) for x in (-13,0,13))
    return tile(ORANGE,steam+sym([("M0 -19H-31V-12H0Z",A,S),("M0 -9H-27C-28 8 -16 15 0 15Z",A,S)],0)+P("M-29 29L22 19L24 26L-27 36Z",S)+P("M29 29L-22 19L-24 26L27 36Z",A)+E(28,32.5,4,4,ORANGE[1])+E(-28,32.5,4,4,ORANGE[1]))
def hunting():
    bow=L("M-22 -29C16 -31 31 -16 29 22",A,6)+L("M-22 -29L29 22",S,1.8)
    return tile(ORANGE,at(-3,3,0,bow)+at(-1,1,45,L("M0 32V-28",A,4)+P("M0 -42L-8 -26H8Z",A)+P("M-2 20L-9 28V39L-2 32ZM2 20L9 28V39L2 32Z",S)))
def good_health():
    return tile(ORANGE,at(0,2,9,P("M-8 -36H8V-31H-8Z",S)+P("M-6 -28H6V-19C22 -15 27 -6 27 8C27 26 17 33 0 33S-27 26 -27 8C-27 -6 -22 -15 -6 -19Z",A)+P("M6 -28V-19C22 -15 27 -6 27 8C27 26 17 33 0 33C20 24 18 -8 0 -17V-28Z",S)+P("M0 25C-13 15 -17 9 -17 3A8.6 8.6 0 0 1 0 0A8.600 8.600 0 0 1 17 3C17 9 13 15 0 25Z",ORANGE[1])))
def insight():
    # the full moon behind a cat that stays in the dark
    cat="M-25 -27L-11 -13Q0 -17 11 -13L25 -27L29 8Q26 34 0 36Q-26 34 -29 8Z"
    eyes=''.join(at(x,8,r,P(almond(10,6),A)+P(slit(6,4),ORANGE[1])) for x,r in ((-13,14),(13,-14)))
    return tile(ORANGE,E(0,-7,33,33,A)+P(cat,ORANGE[1])+eyes)
def morale():
    return tile(ORANGE,P(almond(39,22),A)+E(0,0,18,18,ORANGE[1])+P("M5 -15L-9 3H-1L-5 15L9 -3H1Z",A))
# Combat
def resolve_1():
    return tile(RED,P("M-31 17C-36 -14 -10 -37 22 -33C-6 -27 -22 -11 -22 14Z",S)+at(7,5,45,blade(-42)))
def resolve_2():
    arcs=P("M-36 4C-34 -22 -14 -38 14 -38C-10 -30 -24 -16 -27 2Z",A)+P("M-23 5C-20 -14 -6 -27 17 -29C0 -21 -10 -9 -13 6Z",S)
    return tile(RED,arcs+at(8,10,62,blade(-38)))
def sword_mastery():
    burst=''.join(at(0,-15,r,P("M-2.6 -13L0 -28L2.6 -13Z",A)) for r in range(-75,76,30))
    return tile(RED,burst+at(0,10,42,blade(-36),.92)+at(0,10,-42,blade(-36),.92))
def sturdy_1():
    return tile(RED,at(-7,5,-8,P(shield(.95),A)+P("M0 -30L25 -23V-2C25 15 11 26 0 31Z",S)+L("M15 -20L4 -8L10 1L-3 9L0 20M4 -8L-9 -12M-3 9L-14 7",RED[1],3.2))+at(19,-21,45,P("M-4 18V-20H4V18L0 25Z",A))+''.join(L(d,A,3) for d in ("M3 -33L1 -41","M36 1L42 5")))
def sturdy_2():
    # the blade breaks and the shield does not
    return tile(RED,at(10,6,0,P(shield(.95),A)+P("M0 -30L25 -23V-2C25 15 11 26 0 31Z",S)+P(shield(.6),RED[1])+P(shield(.42),A))+at(-27,-25,132,P("M-4.500 18V-13L1 -7L4.500 -15V18Z",A))+at(-28,19,205,P("M-4 -14L0 -5L4 -12V8L0 15L-4 8Z",A))+L("M-19 -6L-29 -4",A,3)+L("M-7 -28L-6 -38",A,3))
# Relics
def ernazar_bone():
    beads=''.join(E(27*math.cos(a),-8+25*math.sin(a),3.4,3.400,A if math.cos(a)<0 else S) for a in [math.pi*(1.0+k/11) for k in range(12)])
    fang=lambda x,y,r,s:at(x,y,r,P("M-6 0H6C7 12 3 22 -4 28C-2 18 -5 8 -6 0Z",A)+P("M1 0H6C7 12 3 22 -4 28C2 18 3 8 1 0Z",S)+R(-7,-4,14,5,S,2),s)
    return tile(PURPLE,beads+fang(-24,-2,14,.75)+fang(24,-2,-22,.75)+fang(-10,8,6,.9)+fang(11,8,-8,.9))
def pilgrim_flesh():
    # a strip of dried flesh on a butcher's hook
    strip="M-13 -16L12 -20C18 -6 9 4 14 16L17 30L9 26L5 38L-1 28L-9 34L-9 20C-19 8 -9 -2 -13 -16Z"
    return tile(PURPLE,P(strip,A)+P("M2 -18L12 -20C18 -6 9 4 14 16L17 30L9 26L5 38L3 20C8 6 -2 -4 2 -18Z",S)
        +''.join(L(d,PURPLE[0],2.2) for d in ("M-6 -9C-3 2 -11 8 -4 21","M7 -10C10 0 3 8 9 19"))+E(0,-12,3.2,3.2,PURPLE[1])+L("M0 -12C-13 -14 -9 -27 0 -27S8 -38 0 -41",S,3.6))
def constantine_eye():
    # a whole eye, with the root it was pulled out by
    return tile(PURPLE,L("M12 12C22 20 16 28 26 30S34 36 37 34M16 14C28 16 28 22 38 22",S,4)+ball(-5,-4,27,27,A,S)+E(-10,-6,15,15,PURPLE[1])+E(-10,-6,10,10,S)+E(-11,-6,5.5,5.500,PURPLE[1])+E(-15,-11,2.600,2.600,'#fff')+L("M20 -6L14 -9M17 5L11 3",PURPLE[0],1.8))
def og_blood():
    return tile(PURPLE,E(0,8,27,27,A)+E(0,8,23,23,PURPLE[1])+P("M-22 6Q-11 0 0 6T22 6A22 22 0 0 1 -22 6Z",'#c22a2f')+P("M0 6Q11 12 22 6A22 22 0 0 1 0 30Z",'#8e1b1b')+R(-7,-27,14,12,A)+R(-10,-37,20,9,S,2)+L("M-14 -1Q-10 -8 -4 -9",A,3))
# The point of progress, and the space for the die that counts them
def progress():
    return tile(SAND,P("M0 -33L21 0L0 33L-21 0Z",'#3b3140')+P("M0 -24L15 0L0 24L-15 0Z",SAND[0])+P("M0 -17L10 0L0 17L-10 0Z",'#3b3140')+E(0,0,4,4,SAND[0]))
# The skills printed on the hero cards, in the colour of each hero
WINE,VIOLET,AMBER,BLUE=('#a02a31','#741a24'),('#5a4a9c','#3f3275'),('#c27a23','#935715'),('#2f6c94','#1f4d6e')
def hand(c,palm=''):
    o=''.join(R(x,y,8,30,A if x<0 else S,4) for x,y in ((-17,-22),(-8,-30),(1,-28),(10,-20)))
    return o+at(-17,14,-42,R(-4.5,-20,9,28,A,4.5))+P("M-17 0H18V12C18 26 10 30 1 30S-17 24 -17 10Z",A)+P("M1 0H18V12C18 26 10 30 1 30Z",S)+palm
def heart(x,y,s,l,r): return at(x,y,0,P("M0 14C-14 4 -18 -2 -18 -8A9 9 0 0 1 0 -10Z",l)+P("M0 14C14 4 18 -2 18 -8A9 9 0 0 0 0 -10Z",r),s)
def skill_tribute():
    return tile(WINE,at(0,-6,0,hand(WINE,L("M-9 12L11 6",WINE[1],4)),.95)+P("M12 24C17 31 18 34 18 37A6 6 0 0 1 6 37C6 34 7 31 12 24Z",'#e8574e'))
def skill_prayer():
    return tile(WINE,heart(0,-12,1.15,A,S)+sym([("M-2 34C-10 34 -14 30 -18 24L-36 4C-38 -1 -31 -4 -28 0L-18 11C-14 6 -8 10 -4 16C-2 20 -2 26 -2 34Z",A,S)],0))
def skill_backstab():
    # seen from behind; the dagger is already in
    return tile(VIOLET,P("M0 -14C10 -14 13 -6 12 2C28 6 36 18 37 37H-37C-36 18 -28 6 -12 2C-13 -6 -10 -14 0 -14Z",VIOLET[1])+P("M0 -14C-10 -14 -13 -6 -12 2C-28 6 -36 18 -37 37H0Z",'#8a7cc4')
        +at(9,-2,18,P("M-4 -14H4V12L0 22L-4 12Z",A)+R(-11,-18,22,5,S,2)+R(-3,-32,6,14,A,2)+E(0,-33,5,5,S))+P("M3 20C7 26 8 29 8 31A5 5 0 0 1 -2 31C-2 29 -1 26 3 20Z",'#e8574e'))
def skill_evasion():
    cloak="M0 -34C15 -34 20 -20 19 -6C27 8 29 22 29 36H-29C-29 22 -27 8 -19 -6C-20 -20 -15 -34 0 -34Z"
    return tile(VIOLET,at(15,0,0,P(cloak,VIOLET[1]))+at(4,0,0,P(cloak,'#8a7cc4'))+at(-8,0,0,P(cloak,A)+P("M0 -34C15 -34 20 -20 19 -6C27 8 29 22 29 36H0Z",S)+P(el(0,-12,11,14),VIOLET[1])))
def skill_spell():
    return tile(AMBER,at(0,8,0,hand(AMBER,P(star(4,10,3.5),AMBER[1])),.88)+''.join(P(star(4,r,r*.32),A).replace('<path',f'<path transform="translate({x} {y})"') for x,y,r in ((-30,-24,8),(29,-30,9),(32,2,6))))
def skill_clairvoyance():
    return tile(AMBER,P("M0 -36C20 -36 27 -20 25 -2C23 18 10 36 0 37C-10 36 -23 18 -25 -2C-27 -20 -20 -36 0 -36Z",A)+P("M0 -36C20 -36 27 -20 25 -2C23 18 10 36 0 37Z",S)
        +at(0,-15,0,P(almond(17,8),AMBER[1])+E(0,0,6,6,A)+E(0,0,2.6,2.6,AMBER[1]))+L("M-18 5Q-12 10 -6 5M6 5Q12 10 18 5",AMBER[1],3)+L("M-5 24H5",AMBER[1],3))
def skill_stun():
    return tile(BLUE,skull(0,6,.46,A,S,BLUE[1])+L("M-20 -14C-40 -22 -20 -36 4 -34S38 -20 18 -14",A,3.5)+''.join(at(x,y,0,P(star(5,7,3),A)) for x,y in ((-31,-27),(6,-36),(33,-24))))
def skill_shield():
    return tile(BLUE,P(shield(1.12),A)+P("M0 -36L29 -27V-2C29 18 13 30 0 37Z",S)+P(shield(.9),BLUE[1])+skull(0,-3,.32,A,S,BLUE[1]))
