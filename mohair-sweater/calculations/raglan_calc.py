"""Neck-down raglan with round neck. 12 mm, 7 sts x 9 rows per 10 cm. Prints counts, sizes, metres per ball and grams left.
Cast on 32 = front 2, sleeve 6, back 16, sleeve 6, front 2. Increase (make one left and right) on rows 2,4..20; neck edge +1 per side on rows 2 and 4;
cast on 8 at the end of row 6 and join. Split at round 22 with 2 extra stitches per underarm. Settings: run(...) arguments."""
def run(incs=10,top=24,mix=5,body=44,sleeve=46,hem=6,L=.0536,ribf=.76,name=''):
    split=2*incs+2; c=10/9
    st=lambda k:32+8*k+2*min(k,2)+(8 if k>=3 else 0)
    b=2*(16+2*incs+2); s=6+2*incs+2; assert b%4==0
    yoke=32+7+sum(st(r//2) for r in range(1,split))
    pure={'yoke':yoke*L+1,'body beige':(top-split+1)*b*L+.3,'sleeves beige':2*(s*(top-split+1)+4)*L+1,'neck':48*3*L*.9+.5}
    m_body=mix*b*L+.3; m_sl=mix*s*L*2+.6
    cuffs=2*((s+20*9*ribf)*L+.5)
    blue={'sleeves':(sleeve-top-mix)*s*2*L+.6,'cuffs':cuffs,'body':(body-top-mix)*b*L+.3,'hem':b*(hem+1)*L+.3}
    T=sum(pure.values()); B=sum(blue.values()); g=50/160
    print(f'--- {name} incs {incs} hem {hem}: split at {split}, yoke {st(incs)} sts, body {b} ({b/.7:.0f} cm), sleeve {s} ({s/.7:.0f} cm), yoke deep {(split-1)*c:.0f} cm')
    print(f'  back length {(body+hem)*c+1.5:.0f}, centre back to cuff {16/1.4+sleeve*c+1.1+6.8:.0f}, bands end at {top*c:.0f} and {(top+mix)*c:.0f} cm')
    print(f'  metres: beige 2,3 each {T:.0f}; beige 1 and blue 3 each {m_body+m_sl:.0f}; blue 1,2 each {B:.0f}  (of 160); doubled totals beige {T+(m_body+m_sl)/2:.0f} blue {B+(m_body+m_sl)/2:.0f} of 240')
    left=100
    for k,x in pure.items(): left-=2*x*g; print(f'  beige 2+3 after {k}: {left:.0f} g')
    print(f'  mixed pair, each ball: after body {50-m_body*g:.0f} g, after sleeves {50-(m_body+m_sl)*g:.0f} g')
    left=100
    for k,x in blue.items(): left-=2*x*g; print(f'  blue 1+2 after {k}: {left:.0f} g  ({2*x*g:.1f} g)')
    print(f'  one body round {2*b*L*g:.1f} g, one round on both sleeves {4*s*L*g:.1f} g')
if __name__=='__main__':
    run(name='expected'); run(name='cautious',L=.0563,ribf=.8); run(name='plain hem, cautious',L=.0563,ribf=.8,hem=9); run(name='smaller',incs=9)
    k=['front half','sleeve','back']; a=2
    for n in range(0,11): print(n,'row',2*n,'back',16+2*n,'front',(2+n+min(n,2)) if n<3 else 16+2*n,'sleeve',6+2*n)
