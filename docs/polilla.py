"""Dibuja la polilla del hero pelo a pelo. Deja polilla-ala.webp y polilla-cuerpo.webp en la carpeta actual;
se copian a img/. Necesita numpy y Pillow. fore() y hind() son el dibujo de las alas; skull(), la calavera."""
import math,random
import numpy as np
from PIL import Image,ImageDraw
random.seed(7);S=14   # px por unidad (se reduce a la mitad al final)
def bez(p,t):
    u=1-t;return np.array([u**3*p[0][i]+3*u*u*t*p[1][i]+3*u*t*t*p[2][i]+t**3*p[3][i] for i in(0,1)])
G=np.random.RandomState(3).rand(64,64)
def noise(x,y):
    xi,yi=int(math.floor(x)),int(math.floor(y));fx,fy=x-xi,y-yi;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);g=lambda a,b:G[a%64,b%64]
    return (g(xi,yi)*(1-fx)+g(xi+1,yi)*fx)*(1-fy)+(g(xi,yi+1)*(1-fx)+g(xi+1,yi+1)*fx)*fy
def band(r,c,w): return math.exp(-((r-c)/w)**2)
ramp=[(0,(14,12,13)),(.25,(52,46,45)),(.5,(112,103,97)),(.75,(182,173,162)),(1,(240,234,224))]
def col(v):
    v=max(0,min(1,v))
    for (a,ca),(b,cb) in zip(ramp,ramp[1:]):
        if v<=b: k=(v-a)/(b-a);return tuple(int(ca[i]+(cb[i]-ca[i])*k) for i in range(3))
W,H,OX,OY=116,116,2,58
def wing(d,L,T,bulge,scal,fn,n,ln):
    def P(r,s):
        p=bez(L,r)*(1-s)+bez(T,r)*s
        e=bez(L,1)-np.array(L[0]);f=bez(T,1)-np.array(T[0]);m=e*(1-s)+f*s;m=m/np.hypot(*m)
        return p+m*(r**4)*(bulge*4*s*(1-s)+scal*abs(math.sin(math.pi*7*s))-scal)
    # base opaca
    pts=[P(i/60,0) for i in range(61)]+[P(1,i/90) for i in range(91)]+[P(1-i/60,1) for i in range(61)]
    q=lambda p:((p[0]+OX)*S,(p[1]+OY)*S)
    d.polygon([q(p) for p in pts],fill=(30,26,26,255))
    A=sorted(((random.random()**.62,random.random()) for _ in range(n)),key=lambda a:-a[0]-random.random()*.05)
    for r,s in A:
        p=P(r,s);t=P(min(1.0,r+.02),s)-P(r-.02 if r>.02 else 0,s);t=t/(np.hypot(*t)+1e-6)
        a=(random.random()-.5)*.34;t=np.array([t[0]*math.cos(a)-t[1]*math.sin(a),t[0]*math.sin(a)+t[1]*math.cos(a)])
        l=ln*(.6+random.random()*.8)*(1.35 if r>.97 else 1);e=p+t*l
        v=fn(r,s,p)+(random.random()-.5)*.17
        d.line([q(p),q(e)],fill=col(v)+(255,),width=random.choice((4,5,6)))
    # nervios
    for k in range(1,8):
        s=k/8; prev=None
        for i in range(8,49):
            r=i/50;c=P(r,.5+(s-.5)*min(1,.45+r*.75))
            if prev is not None: d.line([q(prev),q(c)],fill=col(fn(r,s,c)*.62+.02)+(150,),width=3)
            prev=c
def fore(r,s,p):
    wv=.018*math.sin(s*math.pi*7*2)+.05*(noise(s*5,1)-.5)+.05*math.sin(s*3)
    R=r+wv
    v=.56+.20*(noise(p[0]*.12,p[1]*.12)-.5)+.12*(noise(p[0]*.5,p[1]*.5)-.5)
    v-=.5*band(R,.30,.035)+.22*band(R,.36,.02)
    v+=.22*band(R,.42,.05)
    v-=.46*band(R,.66,.03)+.3*band(R,.72,.018)
    v+=.34*band(R,.765,.022)
    v-=.40*band(R,.86,.05)
    v+=.36*band(r,1,.028)
    v-=.42*max(0,1-r/.24)
    v-=.22*max(0,s-.62)/.38
    v+=.14*max(0,1-s/.10)
    # mancha discal
    q=math.hypot((r-.52)*2.1,(s-.36)*1.0)
    v-=.55*math.exp(-(q/.10)**4); v+=.75*math.exp(-(q/.045)**4)
    return v
def hind(r,s,p):
    wv=.02*math.sin(s*math.pi*12)+.04*(noise(s*5,9)-.5);R=r+wv
    v=.66+.18*(noise(p[0]*.13,p[1]*.13+9)-.5)
    v-=.55*band(R,.52,.055)+.62*band(R,.80,.075)
    v+=.22*band(r,1,.035)
    v-=.5*max(0,1-r/.3); v-=.5*max(0,1-s/.2)
    return v
im=Image.new('RGBA',(W*S,H*S),(0,0,0,0));d=ImageDraw.Draw(im)
wing(d,[(2,-4),(22,-2),(42,-2),(58,4)],[(1,4),(5,18),(12,34),(24,46)],7,1.6,hind,26000,3.0)
wing(d,[(2,-15),(26,-33),(62,-46),(103,-45)],[(2,2),(18,6),(38,9),(58,9)],3.5,1.5,fore,52000,2.9)
im=im.resize((W*S//2,H*S//2),Image.LANCZOS);im.save('ala.png')
# cuerpo
BW,BH,BX,BY=72,116,36,58
im=Image.new('RGBA',(BW*S,BH*S),(0,0,0,0));d=ImageDraw.Draw(im);q=lambda x,y:((x+BX)*S,(y+BY)*S)
# antenas plumosas
for sg in(1,-1):
    A=[(2.5,-25),(7,-35),(17,-42),(31,-42)]
    for i in range(8,64):
        t=i/64;x,y=bez(A,t);x2,y2=bez(A,min(1,t+.01));a=math.atan2(y2-y,x2-x);l=3.9*math.sin(math.pi*min(1,t*.96+.03))**.8+.4
        for s in(1,-1):
            z=(x+l*math.cos(a+s*1.0),y+l*math.sin(a+s*1.0));d.line([q(sg*x,y),q(sg*z[0],z[1])],fill=col(.5+random.random()*.16)+(255,),width=4)
    for i in range(60):
        p=bez(A,i/60);r=bez(A,(i+1)/60);d.line([q(sg*p[0],p[1]),q(sg*r[0],r[1])],fill=col(.86)+(255,),width=9-i//10)
def hairs(L):
    for x,y,a,l,v,w in L: d.line([q(x,y),q(x+l*math.cos(a),y+l*math.sin(a))],fill=col(v+(random.random()-.5)*.2)+(255,),width=w)
# abdomen: de abajo arriba, con costillas claras
aw=lambda t:9.6*(1-t**2.6)**.75*(.86+.14*math.sin(math.pi*t))+.3
L=[]
for _ in range(15000):
    t=random.random();u=random.uniform(-1,1);w=aw(t);x=u*w;y=-2+50*t
    k=(t*7.2-.35*u*u)%1
    v=.24+.52*band(k,.18,.16)*(1 if abs(u)>.16 else .25)-.2*u*u+.06
    L.append((x,y,math.pi/2-u*.55,2.6+random.random()*1.4,v,5))
L.sort(key=lambda h:-h[1]);hairs(L)
# tórax: pelo desde el centro; la calavera es pelo claro
def en(x,y,cx,cy,a,b): return ((x-cx)/a)**2+((y-cy)/b)**2
def skull(x,y):
    y+=1.0
    X=abs(x)
    c=en(x,y,0,-14.2,6.3,5.9)<1 or (X<3.9 and -10<y<-5.2) or (en(x,y,0,-6.2,3.7,3.2)<1)
    if not c: return None
    if en(X,y,2.75,-12.4,1.85,2.05)<1: return .02
    if y<-7.6 and y>-10.1 and X<.32+(y+10.1)*.42: return .04
    if -6.5<y<-4.2 and min(abs(X-k) for k in(0,1.15,2.3))<.2: return .12
    return .97-.30*(en(x,y,-.8,-15,8,10))
L=[]
for _ in range(17000):
    a=random.random()*2*math.pi;r=math.sqrt(random.random());x=10.2*r*math.cos(a);y=-10+14.4*r*math.sin(a)
    ang=math.atan2(y+13,x*1.1)*1.0
    L.append((r,x,y,ang,1.6+3.4*r*r,.17+.40*r*r*r-.12*max(0,min(1,(y+8)/9))))
L.sort(key=lambda h:-h[0]);hairs([(x,y,a,l,v,5) for r,x,y,a,l,v in L])
# cabeza
L=[]
for _ in range(3000):
    a=random.random()*2*math.pi;r=math.sqrt(random.random());L.append((r,5.2*r*math.cos(a),-24.6+4.2*r*math.sin(a),a,1.5,.34+.2*r))
L.sort(key=lambda h:-h[0]);hairs([(x,y,a,l,v,4) for r,x,y,a,l,v in L])
for sg in(1,-1):
    x,y=q(sg*4.7,-25.4);d.ellipse([x-17,y-20,x+17,y+20],fill=(8,7,8,255))
# calavera encima, pelo corto
L=[]
for _ in range(16000):
    x=random.uniform(-7,7);y=random.uniform(-22,-2);v=skull(x,y)
    if v is not None: L.append((v<.2,x,y,math.pi/2+x*.05,.75,v,4))
L.sort(key=lambda h:h[0])
for _,x,y,a,l,v,w in L: d.line([q(x,y),q(x+l*math.cos(a),y+l*math.sin(a))],fill=col(v+(random.random()-.5)*(.06 if v<.2 else .13))+(255,),width=w)
im=im.resize((BW*S//2,BH*S//2),Image.LANCZOS);im.save('cuerpo.png')
for n in ('ala','cuerpo'):
    i=Image.open(n+'.png');i=i.resize((i.width*3//4,i.height*3//4),Image.LANCZOS);i.save('polilla-'+n+'.webp',quality=80,method=6)
