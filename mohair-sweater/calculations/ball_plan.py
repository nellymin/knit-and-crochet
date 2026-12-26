"""5 mixed rounds, no winding. Body and hem: blue 1+2. Mixed: blue 3 + beige 1. Sleeve 1: blue 1+3. Sleeve 2: blue 2+3.
Metres used from each 160 m ball, L = metres per stitch (.0536 expected, .0563 cautious)."""
def plan(m=5,L=.0536,rib=.76,body=44,sleeve=46,hem=6,full=False):
    mb=m*76*L+.3; ms=m*56*L+.6; h=76*(hem+1)*L+.3; b=(body-24-m)*76*L+.3
    s=((sleeve-24-m)*56*L+.6+(10.5*16*L+1 if full else 0))/2+(28+180*rib)*L+.5     # one strand, one sleeve with cuff
    g=lambda x:x/3.2
    return dict(blue1_or_2=b+h+s,blue3=mb+ms+2*s,beige1=mb+ms,blue_total=b+h+2*s+(mb+ms)/2,
      g12_before_hem=100-2*g(b),g12_after_hem=100-2*g(b+h),g_hem=2*g(h),g_sleeve_strand=g(s),g3_after_body=50-g(mb),
      g3_need_sleeves=g(ms+2*s),g3_before_sleeve2=50-g(mb+ms/2+s))
if __name__=='__main__':
  for m in(5,6,7):
    for L,r in((.0536,.76),(.0563,.8)):
      for kw in({},dict(hem=9),dict(full=True),dict(hem=9,full=True),dict(body=46,sleeve=48),dict(body=46,sleeve=48,hem=9),dict(body=46,sleeve=48,full=True),dict(body=46,sleeve=48,full=True,hem=9)):
        print(m,L,kw,' '.join(f'{k}={v:.1f}' for k,v in plan(m,L,r,**kw).items()))
