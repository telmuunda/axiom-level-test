"""
Second-solver pass for the AS/A Level question bank.

Every question's truth is computed here with sympy FROM THE STEM (not copied
from the option list). The correct option is then FOUND by matching the
computed truth; the script fails if zero or more than one option matches.
Output: question-bank/questions.src.json  (plain answers - keep this file private)
"""
import json, random, math, sys
import sympy as sp
from sympy import Rational as R, sqrt, pi, log, symbols, Eq, S, Interval, oo

x, y, n, b = symbols('x y n b', real=True)

def solset_deg(expr_fn, lo=0, hi=360, step=0.005):
    """Brute-force roots of expr_fn(deg) on [lo,hi], rounded to 0.1 deg."""
    out=[]; prev=None
    k=lo
    while k<=hi+1e-9:
        v=expr_fn(math.radians(k))
        if prev is not None and (prev==0 or v==0 or (prev<0)!=(v<0)) and abs(v)<0.2 and abs(prev)<0.2:
            out.append(round(k,1))
        prev=v; k+=step
    # merge duplicates within 0.2 deg
    m=[]
    for a in out:
        if not m or abs(a-m[-1])>0.3: m.append(a)
    return m

Q=[]
def add(id,tier,topic,kind,stem,options,truth,match,src,answer_num=None):
    Q.append(dict(id=id,tier=tier,topic=topic,kind=kind,stem=stem,options=options,truth=truth,match=match,src=src,answer_num=answer_num))

OX=lambda ex,mod,sec:{'kind':'openstax','book':'Precalculus 2e','section':sec,'exercise':ex}
ORIG={'kind':'original'}

# ---------- CORE ----------
# Q1 numeric  (quadratics)
t=max(sp.solve(sp.diff(x*(6-x),x),x)); t=(x*(6-x)).subs(x,t)
add(1,'core','quadratics','num',
 "Two numbers add up to $6$. What is the **largest possible value of their product**?",
 None,t,None,OX('fs-id1165137940588','m49337','Quadratic Functions'),answer_num=t)

# Q2 logs
sol=[s for s in sp.solve(5*n-2-(8-5*n),n) if (5*s-2>0 and 8-5*s>0)]
add(2,'core','logexp','mcq',
 "Solve for $n$:  $\\log_{13}(5n-2)=\\log_{13}(8-5n)$",
 [("n=1",1),("n=\\tfrac35",R(3,5)),("n=2",2),("n=\\tfrac15",R(1,5))],sol[0],lambda o,t:o==t,
 OX('fs-id1165135188052','m49366','Exponential and Logarithmic Equations'))

# Q3 inverse
yy=symbols('yy'); inv=sp.solve(Eq(yy,-2*x+11),x)[0].subs(yy,x)
add(3,'core','functions','mcq',
 "Given $f(x)=-2x+11$, find $f^{-1}(x)$.",
 [("\\dfrac{11-x}{2}",(11-x)/2),("\\dfrac{x-11}{2}",(x-11)/2),("-\\dfrac{x}{2}+11",-x/2+11),("\\dfrac{1}{-2x+11}",1/(-2*x+11))],
 inv,lambda o,t:sp.simplify(o-t)==0,OX('fs-id1165137549524','m49320','Inverse Functions'))

# Q4 line
def line(p,q):
    m=R(q[1]-p[1],q[0]-p[0]); return m*(x-p[0])+p[1]
add(4,'core','coords','mcq',
 "Find the equation of the straight line passing through $(1,5)$ and $(4,11)$.",
 [("y=2x+3",2*x+3),("y=2x+5",2*x+5),("y=3x+2",3*x+2),("y=\\tfrac12x+\\tfrac92",x/2+R(9,2))],
 line((1,5),(4,11)),lambda o,t:sp.simplify(o-t)==0,OX('fs-id1165137470485','m49324','Linear Functions'))

# Q5 arc length
add(5,'core','trig','mcq',
 "A sector of a circle has radius $12\\text{ cm}$ and its central angle is $\\dfrac{\\pi}{4}$ radians. Find the **arc length** (in cm).",
 [("3\\pi",3*pi),("\\dfrac{48}{\\pi}",48/pi),("18\\pi",18*pi),("\\dfrac{3\\pi}{2}",3*pi/2)],
 12*(pi/4),lambda o,t:sp.simplify(o-t)==0,OX('fs-id1165135336007','m49371','Angles'))

# Q6 numeric arithmetic
a1,d=7,4-7
add(6,'core','series','num',
 "The first three terms of an arithmetic sequence are $7,\\ 4,\\ 1,\\ \\dots$ Find the **17th term**.",
 None,a1+16*d,None,OX('fs-id1165135187433','m49445','Arithmetic Sequences'),answer_num=a1+16*d)

# ---------- STANDARD ----------
# Q7
bb=sp.symbols('bb',real=True)
s7=sp.solve(Eq(36**(3*bb)/36**(2*bb),216**(2-bb)),bb)[0]
add(7,'standard','logexp','mcq',
 "Solve for $b$:  $\\dfrac{36^{3b}}{36^{2b}}=216^{\\,2-b}$",
 [("b=\\tfrac65",R(6,5)),("b=\\tfrac23",R(2,3)),("b=1",1),("b=6",6)],s7,lambda o,t:sp.simplify(o-t)==0,
 OX('fs-id1165137724024','m49366','Exponential and Logarithmic Equations'))

# Q8
f=4*x+8; g=7-x**2
add(8,'standard','functions','mcq',
 "Given $f(x)=4x+8$ and $g(x)=7-x^{2}$, find $f(g(x))$.",
 [("36-4x^{2}",36-4*x**2),("-16x^{2}-64x-57",-16*x**2-64*x-57),("28-4x^{2}",28-4*x**2),("(4x+8)(7-x^{2})",(4*x+8)*(7-x**2))],
 f.subs(x,g),lambda o,t:sp.expand(o-t)==0,OX('fs-id1165135191363','m49308','Composition of Functions'))

# Q9
add(9,'standard','coords','mcq',
 "Find the equation of the straight line passing through $(-1,4)$ and $(5,2)$.",
 [("y=-\\tfrac13x+\\tfrac{11}{3}",-x/3+R(11,3)),("y=3x+7",3*x+7),("y=-\\tfrac13x+\\tfrac{13}{3}",-x/3+R(13,3)),("y=\\tfrac13x+\\tfrac{13}{3}",x/3+R(13,3))],
 line((-1,4),(5,2)),lambda o,t:sp.simplify(o-t)==0,OX('fs-id1165135191249','m49324','Linear Functions'))

# Q10 trig (degrees)
r10=solset_deg(lambda t:math.sin(t)**2-math.cos(t)**2-1)
add(10,'standard','trig','mcq',
 "Solve $\\sin^{2}x-\\cos^{2}x-1=0$ for $0^\\circ\\le x\\le 360^\\circ$.",
 [("x=90^\\circ\\text{ and }270^\\circ",[90.0,270.0]),("x=0^\\circ,\\ 180^\\circ\\text{ and }360^\\circ",[0.0,180.0,360.0]),
  ("x=45^\\circ,\\ 135^\\circ,\\ 225^\\circ\\text{ and }315^\\circ",[45.0,135.0,225.0,315.0]),("x=90^\\circ\\text{ only}",[90.0])],
 r10,lambda o,t:len(o)==len(t) and all(abs(a-c)<0.3 for a,c in zip(o,t)),OX('fs-id2593798','m49398','Solving Trigonometric Equations'))

# Q11 binomial
xs,ys=symbols('xs ys')
terms=sp.Poly(sp.expand((2*xs-3*ys)**4),xs,ys).terms()
terms=sorted(terms,key=lambda tm:-tm[0][0])
t11=terms[3][1]*xs**terms[3][0][0]*ys**terms[3][0][1]
add(11,'standard','series','mcq',
 "Write down the **fourth term** in the expansion of $(2x-3y)^{4}$, in descending powers of $x$.",
 [("-216xy^{3}",-216*xs*ys**3),("216xy^{3}",216*xs*ys**3),("-108xy^{3}",-108*xs*ys**3),("216x^{2}y^{2}",216*xs**2*ys**2)],
 t11,lambda o,t:sp.expand(o-t)==0,OX('fs-id1165135344957','m49449','Binomial Theorem'))

# Q12 tangent (original)
c=x**3-3*x+2; m=sp.diff(c,x).subs(x,2); t12=m*(x-2)+c.subs(x,2)
add(12,'standard','diff','mcq',
 "Find the equation of the **tangent** to the curve $y=x^{3}-3x+2$ at the point where $x=2$.",
 [("y=9x-14",9*x-14),("y=9x+4",9*x+4),("y=-\\tfrac19x+\\tfrac{38}{9}",-x/9+R(38,9)),("y=3x-2",3*x-2)],
 t12,lambda o,t:sp.simplify(o-t)==0,ORIG)

# Q13 chain (original)
t13=sp.diff((3*x**2+1)**4,x)
add(13,'standard','diff','mcq',
 "Differentiate $y=(3x^{2}+1)^{4}$ with respect to $x$.",
 [("24x(3x^{2}+1)^{3}",24*x*(3*x**2+1)**3),("4(3x^{2}+1)^{3}",4*(3*x**2+1)**3),("24x(3x^{2}+1)^{4}",24*x*(3*x**2+1)**4),("12x(3x^{2}+1)^{3}",12*x*(3*x**2+1)**3)],
 t13,lambda o,t:sp.expand(o-t)==0,ORIG)

# Q14 integral (original)
t14=sp.integrate(3*sqrt(x)-2/x**2,(x,1,4))
add(14,'standard','integ','mcq',
 "Evaluate $\\displaystyle\\int_{1}^{4}\\left(3\\sqrt{x}-\\dfrac{2}{x^{2}}\\right)\\,dx$.",
 [("\\dfrac{25}{2}",R(25,2)),("\\dfrac{31}{2}",R(31,2)),("14",14),("14-4\\ln 2",14-4*log(2))],
 t14,lambda o,t:sp.simplify(o-t)==0,ORIG)

# ---------- STRETCH ----------
# Q15
sol15=[s for s in sp.solve(Eq(sp.log(x**2-10)+sp.log(9),sp.log(10)),x) if (s**2-10)>0]
sol15=sorted(sol15,key=lambda v:float(v))
add(15,'stretch','logexp','mcq',
 "Solve $\\ln(x^{2}-10)+\\ln 9=\\ln 10$.",
 [("x=\\pm\\tfrac{10}{3}",[-R(10,3),R(10,3)]),("x=\\tfrac{10}{3}\\text{ only}",[R(10,3)]),("x=\\pm\\sqrt{11}",[-sqrt(11),sqrt(11)]),("x=\\pm10",[-10,10])],
 sol15,lambda o,t:sorted(o,key=lambda v:float(v))==t,OX('fs-id1165137726290','m49366','Exponential and Logarithmic Equations'))

# Q16 numeric optimisation
Wd=symbols('Wd',positive=True); Ld=(300-3*Wd)/2
A=Ld*Wd; Wopt=sp.solve(sp.diff(A,Wd),Wd)[0]; t16=A.subs(Wd,Wopt)
add(16,'stretch','quadratics','num',
 "A farmer has $300\\text{ m}$ of fencing. She builds a rectangular corral and splits it into **two equal pens** with one fence parallel to a side. What is the **greatest possible total area** of the corral, in $\\text{m}^{2}$?",
 None,t16,None,OX('fs-id1165131857448','m49337','Quadratic Functions'),answer_num=t16)

# Q17 trig
r17=solset_deg(lambda t:math.sin(t)**2-2*math.cos(t)**2)
add(17,'stretch','trig','mcq',
 "Solve $\\sin^{2}x-2\\cos^{2}x=0$ for $0^\\circ\\le x\\le 360^\\circ$ (answers to 1 d.p.).",
 [("54.7^\\circ,\\ 125.3^\\circ,\\ 234.7^\\circ,\\ 305.3^\\circ",[54.7,125.3,234.7,305.3]),
  ("35.3^\\circ,\\ 144.7^\\circ,\\ 215.3^\\circ,\\ 324.7^\\circ",[35.3,144.7,215.3,324.7]),
  ("54.7^\\circ\\text{ and }234.7^\\circ",[54.7,234.7]),
  ("45^\\circ,\\ 135^\\circ,\\ 225^\\circ,\\ 315^\\circ",[45.0,135.0,225.0,315.0])],
 r17,lambda o,t:len(o)==len(t) and all(abs(a-c)<0.15 for a,c in zip(o,t)),OX('fs-id2618056','m49398','Solving Trigonometric Equations'))

# Q18 domain of composite
from sympy.calculus.util import continuous_domain
t18=continuous_domain(1/sqrt(x-1),x,S.Reals)
add(18,'stretch','functions','mcq',
 "Given $f(x)=\\dfrac{1}{x}$ and $g(x)=\\sqrt{x-1}$, what is the **domain** of $f(g(x))$?",
 [("x>1",Interval.open(1,oo)),("x\\ge 1",Interval(1,oo)),("x\\ne 0",S.Reals-sp.FiniteSet(0)),("x>0",Interval.open(0,oo))],
 t18,lambda o,t:o==t,OX('fs-id1165137405140','m49308','Composition of Functions'))

# Q19 stationary points (original)
cu=x**3-6*x**2+9*x+1
crit=sp.solve(sp.diff(cu,x),x)
mx=[(p,cu.subs(x,p)) for p in crit if sp.diff(cu,x,2).subs(x,p)<0][0]
add(19,'stretch','diff','mcq',
 "The curve $y=x^{3}-6x^{2}+9x+1$ has two stationary points. Find the coordinates of the **local maximum**.",
 [("(1,5)",(1,5)),("(3,1)",(3,1)),("(1,1)",(1,1)),("(0,1)",(0,1))],
 mx,lambda o,t:tuple(o)==tuple(t),ORIG)

# Q20 area between curves (original)
cc=6*x-x**2; ll=2*x; xi=sorted(sp.solve(Eq(cc,ll),x)); t20=sp.integrate(cc-ll,(x,xi[0],xi[1]))
add(20,'stretch','integ','mcq',
 "The curve $y=6x-x^{2}$ and the line $y=2x$ intersect at the origin and at another point. Find the **area of the region enclosed** between them.",
 [("\\dfrac{32}{3}",R(32,3)),("\\dfrac{80}{3}",R(80,3)),("16",16),("\\dfrac{64}{3}",R(64,3))],
 t20,lambda o,t:sp.simplify(o-t)==0,ORIG)

# ---------- build ----------
out=[]
ok=True
for q in Q:
    rec=dict(id=q['id'],track='asa',tier=q['tier'],topic=q['topic'],kind=q['kind'],stem=q['stem'],source=q['src'])
    if q['kind']=='num':
        rec['answer']=str(sp.nsimplify(q['answer_num']))
        print(f"Q{q['id']:>2} num  truth={q['truth']}")
    else:
        hits=[i for i,(tex,val) in enumerate(q['options']) if q['match'](val,q['truth'])]
        if len(hits)!=1:
            print(f"Q{q['id']} FAIL: matches={hits} truth={q['truth']}"); ok=False; continue
        order=list(range(len(q['options']))); random.Random(1000+q['id']).shuffle(order)
        rec['options']=[q['options'][i][0] for i in order]
        rec['answer']=order.index(hits[0])
        print(f"Q{q['id']:>2} mcq  truth={q['truth']}  key=option {'ABCD'[rec['answer']]}")
    out.append(rec)
if not ok: sys.exit(1)
json.dump(out,open('question-bank/questions.src.json','w'),indent=1,ensure_ascii=False)
print('wrote',len(out),'questions')
