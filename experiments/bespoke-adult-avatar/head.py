"""Original adult portrait surface. Features are authored in a shared
coordinate system, not glued-on primitive facial features."""
from geometry import *
from mathutils import Matrix

class Portrait:
    def __init__(self,a,head_z):
        self.a=a;self.f=a.gender=='female';self.z=head_z
        # Original anatomical profiles (radii and forehead/jaw depth in metres).
        # z relative to centre, width, front depth, rear depth, y centre.
        self.profile=[
          (-.125,.006,.009,.009,-.022),(-.116,.026,.044,.034,-.019),
          (-.103,.044,.065,.045,-.010),(-.082,.064 if self.f else .073,.078,.058,-.005),
          (-.058,.078 if self.f else .087,.080,.068,0),(-.031,.091 if self.f else .096,.081,.080,0),
          (-.004,.100 if self.f else .101,.080,.089,0),(.026,.100 if self.f else .104,.079,.096,0),
          (.055,.101 if self.f else .104,.081,.102,0),(.080,.099,.082,.103,0),
          (.106,.092,.074,.095,0),(.129,.068,.057,.073,0),(.145,.028,.021,.031,.003),(.150,.002,.002,.002,.003)]
        self.skin=a.material('skin warm clay', '#DFA882' if self.f else '#D6A07A',.49,kind='skin')
        self.earInner=a.material('ear warm shadow','#BD7B65',.65,kind='skin')
        self.lip=a.material('lip upper','#BE7865' if self.f else '#B88470',.5,kind='skin')
        self.lipLower=a.material('lip lower','#D68D77' if self.f else '#CE9279',.45,kind='skin')
        self.mouth=a.material('mouth crease','#804E46',.66)
        self.nostril=a.material('nostril ambient','#985C4A',.68)
        self.eyeWhite=a.material('eye ivory','#F7EDE3',.29)
        self.iris=a.material('iris hazel outer','#665234',.36)
        self.irisInner=a.material('iris golden fibres','#A4864F',.38)
        self.irisDeep=a.material('iris dark fibres','#75603D',.35)
        self.pupil=a.material('pupil','#171917',.24)
        self.lash=a.material('lid lash deep brown','#40302C' if self.f else '#5B3D32',.61)
        self.brows=a.material('brow dark warm','#3E2B20',.67,kind='hair')
        self.browStroke=a.material('brow strand warm','#61462E',.69,kind='hair')
        self.hair=a.material('hair dark chocolate','#3D2D23',.5,kind='hair')
        self.hairMid=a.material('hair chestnut mid','#503B2C',.49,kind='hair')
        self.hairLight=a.material('hair warm highlights','#5F4733',.5,kind='hair')
        self.hairShade=a.material('hair shadow','#2D211A',.59,kind='hair')

    def depths(self,z):return interpolate(self.profile,z)
    def relief(self,x,z):
        # Positive displacement goes toward the viewer (negative Y).
        xx=abs(x)
        brow=.008*gauss(xx,.045,.028)*gauss(z,.053,.014)
        # Temple and eye socket have recessed form, cheekbone rises below.
        socket=-.010*gauss(xx,.046,.025)*gauss(z,.027,.016)
        cheek=(.010 if self.f else .007)*gauss(xx,.061,.026)*gauss(z,-.011,.023)
        buccal=-.003*gauss(xx,.074,.018)*gauss(z,-.055,.022)
        bridge=.013*gauss(x,0,.015)*gauss(z,.030,.039)
        nasalTip=(.031 if self.f else .034)*gauss(x,0,.015)*gauss(z,-.009,.015)
        alae=.012*gauss(xx,.017,.007)*gauss(z,-.020,.008)
        septum=.006*gauss(x,0,.009)*gauss(z,-.025,.007)
        philtrum=-.002*gauss(x,0,.009)*gauss(z,-.035,.006)
        muzzle=.006*gauss(x,0,.037)*gauss(z,-.053,.020)
        lipBreak=-.0028*gauss(x,0,.026)*gauss(z,-.051,.003)
        chin=(.006 if self.f else .008)*gauss(x,0,.036)*gauss(z,-.100,.017)
        return brow+socket+cheek+buccal+bridge+nasalTip+alae+septum+philtrum+muzzle+lipBreak+chin
    def at(self,x,z):
        w,d,b,c=self.depths(z);a=clamp(x/max(.0001,w),-.998,.998);return c-d*sqrt(max(.0001,1-a*a))-self.relief(x,z)*(max(0,1-a*a)**.45)
    def pos(self,z,theta):
        w,d,b,c=self.depths(z);x=max(.0008,w)*sin(theta);front=cos(theta);y=c-max(.0008,d if front>=0 else b)*front
        if front>0:y-=self.relief(x,z)*front**.9
        return Vector((x,y,self.z+z))
    def xyz(self,x,z,offset=0):return (x,self.at(x,z)-offset,self.z+z)
    def head(self):
        a=self.a
        a.grid('continuous sculpted adult portrait',a.seg(78,49),a.seg(96,58),lambda u,v:self.pos(lerp(-.125,.150,u),TAU*v),self.skin,'head','skin',loop=True,cap=True)
        self.ears();self.eyes();self.mouth_shape();self.nose_detail();self.hair_model()
    def ears(self):
        a=self.a
        for s in (-1,1):
            # Front/back view has a continuous cartilage border; ear is not a sphere.
            def surface(u,v):
                t=TAU*v;rad=sin(u*pi*.5);x=s*(.097+.020*rad*cos(t)+.006*cos(u*pi));z=.012+.033*rad*sin(t);y=.006+.006*rad*cos(t)+.014*(1-rad*rad)
                return (x,y,self.z+z)
            # Shell from concha depression to helix perimeter; oriented outward.
            a.grid('ear cartilage '+str(s),a.seg(13,8),a.seg(32,20),surface,self.skin,'head','skin',loop=True)
            # Helix and lobe softly merge into the head.
            pts=[(s*(.100+.019*cos(t)),.009+.006*cos(t),self.z+.012+.032*sin(t)) for t in [TAU*i/14 for i in range(15)]]
            a.seam('ear helix',pts,(.0036 if not self.f else .0032),self.skin,'head','skin')
            pts=[(s*(.108+.009*cos(t)),.014+.004*cos(t),self.z+.012+.018*sin(t)) for t in [pi*.2+i*pi*1.45/8 for i in range(9)]]
            a.seam('ear interior fold',pts,.0025,self.earInner,'head','skin')
            a.ellipsoid('earlobe',(s*.102,.010,self.z-.016),(.008,.009,.012),self.skin,'head','skin',sides=12,rings=8)
    def eye_shape(self,s,u,upper=True):
        # u=-1 outer corner / +1 inner corner? mirror local around centre.
        # Almond tilt: outer corner slightly higher, female more pronounced.
        w=.0255 if self.f else .024
        x=s*(.043+w*u)
        center=.028 + (.0034 if self.f else .0024)*u
        amplitude=(.0140 if self.f else .0120) if upper else (.0102 if self.f else .0088)
        z=center+(1 if upper else -1)*amplitude*max(0,1-u*u)**.75
        return x,z
    def eye_surface_y(self,s,x,z):
        cx=s*.043;cz=.028
        nx=(x-cx)/.029; nz=(z-cz)/.019
        # Elliptical convex sclera, intersection is controlled by actual lids.
        return -.071-.0205*sqrt(max(.025,1-nx*nx-nz*nz))
    def eyes(self):
        a=self.a
        for s in (-1,1):
            # Eye white is an almond-shaped convex patch, not full exposed eyeball.
            def sclera(u,v):
                x,z0=self.eye_shape(s,u*2-1,False);_,z1=self.eye_shape(s,u*2-1,True);z=lerp(z0,z1,v);return (x,self.eye_surface_y(s,x,z),self.z+z)
            a.grid('almond sclera '+str(s),a.seg(40,24),a.seg(15,10),sclera,self.eyeWhite,'head','eyes')
            # Set iris on convex eye with layered disc fibres and dark limbal ring.
            cx=s*.043;cz=.0295
            irisR=.0097 if self.f else .0091
            def disk(rad,offset,centerx=cx,centerz=cz):
                def point(u,v):
                    ang=TAU*v;x=centerx+u*rad*sin(ang);z=centerz+u*rad*cos(ang);return (x,self.eye_surface_y(s,x,z)-offset,self.z+z)
                return point
            a.grid('iris limbal outer',a.seg(7,4),a.seg(40,24),disk(irisR,.00065),self.iris,'head','eyes',loop=True)
            a.grid('iris coloured ring',a.seg(6,4),a.seg(38,24),disk(irisR*.86,.0009),self.irisInner,'head','eyes',loop=True)
            # Fine radial iris rays as small colour triangles (mesh, not painted cartoon dots).
            vs=[];fs=[]
            for k in range(a.seg(44,26)):
                theta=TAU*k/a.seg(44,26);r1=irisR*.48;r2=irisR*(.78+.07*sin(k*2.21));width=.035+.018*sin(k*1.7)
                for ang,r in [(theta-width,r1),(theta+width,r1),(theta+width*.6,r2),(theta-width*.6,r2)]:
                    x=cx+r*sin(ang);z=cz+r*cos(ang);vs.append((x,self.eye_surface_y(s,x,z)-.00115,self.z+z))
                fs.append(tuple(range(len(vs)-4,len(vs))))
            a.mesh('fine radial iris pigment',vs,fs,self.irisDeep,'head','eyes')
            a.grid('pupil',a.seg(5,3),a.seg(32,22),disk(irisR*.44,.0014),self.pupil,'head','eyes',loop=True)
            # A tiny controlled highlight restores lively eye focus in flat mobile lighting.
            gl=a.material('eye glint','#FFF9E9',.15)
            gx=cx-.0022;gz=cz+.0033
            a.ellipsoid('small catchlight',(gx,self.eye_surface_y(s,gx,gz)-.0018,self.z+gz),(.00155,.0005,.00145),gl,'head','eyes',sides=10,rings=7)
            # Thick, smooth eyelid skin blends the rim with actual facial surface.
            for upper in (True,False):
                def lid(u,v):
                    xx,zz=self.eye_shape(s,u*2-1,upper);t=sin(pi*u)**.6
                    dz=(.0095 if upper else .0074)*(1 if upper else -1)*t
                    y0=self.eye_surface_y(s,xx,zz)-.0008
                    x=xx+s*.003*(u*2-1)*v;z=zz+dz*v;y=lerp(y0,self.at(x,z)-.0012,v)-.0017*sin(pi*v)*t
                    return (x,y,self.z+z)
                a.grid(('upper' if upper else 'lower')+' eyelid skin',a.seg(38,25),a.seg(8,5),lid,self.skin,'head','skin')
                pts=[];r=[]
                for i in range(15):
                    u=i/14;xx,zz=self.eye_shape(s,u*2-1,upper);pts.append((xx,self.eye_surface_y(s,xx,zz)-.00135,self.z+zz));r.append((.0005+(sin(pi*u)**.65)*(.00165 if upper and self.f else .0010 if upper else .00042),.00045+(sin(pi*u)**.65)*(.00105 if upper else .0004)))
                a.sweep('upper lash seam' if upper else 'subtle lower lid line',pts,r,self.lash if upper else self.earInner,'head','eyes',sides=8,rows=a.seg(30,19),axis_hint=(0,-1,0))
                if upper and self.f:
                    for j in range(4):
                        u=.68+j*.075;xx,zz=self.eye_shape(s,u*2-1,True);y=self.eye_surface_y(s,xx,zz)-.0013
                        a.sweep('outer swept lash',[(xx,y,self.z+zz),(xx+s*.003,y-.0015,self.z+zz+.002),(xx+s*.0055,y-.001,self.z+zz+.004)],[.00078,.00055,.00012],self.lash,'head','eyes',sides=6)
            # Broad hand-authored expressive brow with a tapered tail and undercut.
            pts=[];r=[]
            for i in range(10):
                u=i/9;xx=s*lerp(.018,.075,u);zz=.059+(.0095 if self.f else .007)*sin(pi*u*.95)+.003*(1-u)-.008*u*u
                pts.append(self.xyz(xx,zz,.0022));thick=(.0037 if self.f else .0050)*(sin(pi*(.10+.86*u))**.65);r.append((.0015,thick))
            a.sweep('sculpted taper brow '+str(s),pts,r,self.brows,'head','brows',sides=a.seg(14,8),rows=a.seg(32,20))
            if not a.mobile:
                for i in range(9):
                    u=(i+.5)/10;xx=s*lerp(.019,.072,u);zz=.059+(.0095 if self.f else .007)*sin(pi*u*.95)+.003*(1-u)-.008*u*u
                    a.seam('brow strand',[self.xyz(xx-s*.0018,zz-.0015,.0038),self.xyz(xx,zz+.0018,.0040),self.xyz(xx+s*.003,zz+.0028,.0025)],.00030,self.browStroke,'head','brows',rows=5)
    def mouth_shape(self):
        a=self.a;w=.025 if not self.f else .0235;z0=-.058 if not self.f else -.057
        def center(t):return z0+.0035*t*t
        def shape(u,v,upper):
            t=2*u-1;x=w*t;wide=max(0,1-t*t)**.7
            cupid=1-.23*gauss(t,0,.14)+.17*(gauss(t,.28,.19)+gauss(t,-.28,.19))
            height=(.0057 if self.f else .0042)*cupid if upper else (.0067 if self.f else .0054)*(.92+.08*cos(pi*t))
            z=center(t)+(1 if upper else -1)*height*wide*v
            off=(.0014+.0037*sin(pi*v*.88)*wide)*wide
            return self.xyz(x,z,off)
        a.grid('upper lip sculpt',a.seg(40,27),a.seg(9,6),lambda u,v:shape(u,v,True),self.lip,'head','skin')
        a.grid('lower lip sculpt',a.seg(40,27),a.seg(9,6),lambda u,v:shape(u,v,False),self.lipLower,'head','skin')
        pts=[];r=[]
        for i in range(17):
            t=-1+2*i/16;pts.append(self.xyz(w*t,center(t),.0021+.0005*(1-t*t)));r.append((.00062 if self.f else .00048)*max(.18,1-t*t))
        a.sweep('soft closed smile crease',pts,r,self.mouth,'head','skin',sides=7,rows=a.seg(28,20))
    def nose_detail(self):
        a=self.a
        for s in (-1,1):
            # Small nostril underside, embedded in the sculpted alar surface.
            pts=[self.xyz(s*.012,-.024,.00055),self.xyz(s*.016,-.0250,.00075),self.xyz(s*.020,-.023,.0006)]
            a.sweep('nostril underside',pts,[.0007,.00115,.0003],self.nostril,'head','skin',sides=8,rows=9)
    def hairline(self,theta):
        front=cos(theta);side=abs(sin(theta))
        if front>=0:return .064+.019*front-.016*side + ((-.014*sin(theta*2+1.1)) if self.f else .007*sin(theta*2-.8))
        return -.039+.075*(1+front)**.7
    def hair_model(self):
        a=self.a
        def cap(u,v):
            th=TAU*v;z=lerp(self.hairline(th),.150,u);p=self.pos(z,th);normal=Vector((sin(th),-cos(th),(.1+u)**1.2)).normalized();extrude=(.0055+.007*sin(pi*u)+(.007 if not self.f else .004)*gauss(u,.7,.3))
            # Subtle ridged surface guides the layered strands.
            ridge=.0014*sin(th*23+u*5.4)**2
            return p+normal*(extrude+ridge)
        a.grid('continuous hand-sculpted scalp cap',a.seg(40,27),a.seg(72,46),cap,self.hair,'head','hair',loop=True,cap=True)
        self.female_hair() if self.f else self.male_hair()
    def lock(self,name,points,width,depth,material,axis=(0,-1,.1),streak=False):
        a=self.a;n=len(points);r=[]
        # Full body at root / middle, pointed tapered tips. Elliptical section
        # keeps broad locks flatter than cylindrical strands.
        for i in range(n):
            t=i/(n-1);f=.30+.85*sin(pi*t*.86+.36);f*=1-.63*smooth((t-.72)/.28)
            if i==n-1:f=.07
            r.append((depth*f,width*f))
        pts=[(x,y,self.z+z) for x,y,z in points]
        o=a.sweep(name,pts,r,material,'head','hair',sides=a.seg(16,10),rows=(n-1)*a.seg(7,4),axis_hint=axis,ripple=.025)
        # Fine ridges in the broad outer curve are made with subtle small
        # separate strand seams, only where deliberately visible.
        if streak and not a.mobile and len(points)>=4:
            for q in (-1,1):
                line=[]
                for i,(x,y,z) in enumerate(points[1:-1],1):
                    line.append((x+q*width*.22,y-depth*.68,self.z+z+.002*sin(i)))
                if len(line)>=2:a.seam(name+' brushed ridge',line,.0007,self.hairLight,'head','hair',rows=7)
        return o
    def male_hair(self):
        a=self.a
        # Swept sides and back follow scalp contours; sculpted tufted ends overlap.
        for s in (-1,1):
            for j in range(8):
                z=.061+j*.008;th0=s*(1.12+j*.085);start=self.pos(max(self.hairline(th0),z-.022),th0);q=self.pos(z+.032,th0+s*.22)
                pts=[(start.x+s*.008,start.y-.004,start.z-self.z),(q.x+s*.010,q.y+.006,q.z-self.z),(s*(.077-.004*j),.078+.002*j,.093+.003*j),(s*(.040+.003*j),.095,.041+.004*j)]
                self.lock('swept temple/back lock',pts,.0135,.008,self.hairMid if j%3==0 else self.hair,axis=(s*.95,-.18,.15))
            for j in range(6):
                x=s*(.022+j*.011)
                pts=[(x,.088,.119),(x+s*.006,.102,.082),(x+s*.006,.101,.040),(x+s*.003,.085,-.026+.003*j)]
                self.lock('layered nape lock',pts,.013,.0085,self.hairMid if j%3==1 else self.hairShade,axis=(0,1,.12))
        # Individual broad quiff sculpt locks swept from temple to elevated peak.
        # Front edges vary in height and direction instead of repeating cylinders.
        locks=[
          ([(-.080,-.065,.065),(-.083,-.079,.103),(-.069,-.076,.143),(-.033,-.049,.164),(.008,-.017,.170),(.033,.011,.152)],.023,.013,self.hairMid),
          ([(-.062,-.076,.071),(-.068,-.091,.107),(-.049,-.092,.148),(-.013,-.067,.179),(.033,-.030,.177),(.062,.013,.139)],.025,.015,self.hairMid),
          ([(-.037,-.086,.078),(-.046,-.103,.115),(-.022,-.102,.159),(.016,-.072,.186),(.055,-.034,.182),(.081,.006,.150)],.024,.015,self.hair),
          ([(-.011,-.091,.083),(-.021,-.108,.121),(.008,-.103,.166),(.041,-.067,.192),(.076,-.022,.170),(.092,.015,.133)],.024,.014,self.hairMid),
          ([(.016,-.087,.083),(.011,-.105,.116),(.041,-.096,.158),(.074,-.056,.168),(.097,-.016,.144),(.107,.021,.105)],.021,.013,self.hair),
          ([(.043,-.078,.079),(.039,-.095,.116),(.067,-.083,.143),(.097,-.042,.145),(.110,.003,.120),(.106,.033,.093)],.022,.011,self.hairMid),
          ([(.066,-.062,.073),(.064,-.078,.095),(.086,-.069,.120),(.111,-.036,.120),(.120,.005,.108),(.106,.037,.079)],.019,.011,self.hair),
          ([(-.068,-.034,.119),(-.057,-.016,.155),(-.025,.021,.175),(.014,.048,.179),(.044,.078,.151),(.054,.087,.113)],.025,.010,self.hair),
          ([(-.036,-.017,.153),(-.008,.014,.177),(.028,.044,.176),(.059,.072,.153),(.070,.095,.117)],.024,.010,self.hairMid),
          ([(.025,.006,.163),(.046,.023,.178),(.079,.061,.165),(.092,.083,.126),(.080,.097,.086)],.022,.011,self.hair),
        ]
        for j,(pts,w,d,m) in enumerate(locks):self.lock('hand-shaped sweeping forelock %02d'%j,pts,w,d,m,axis=(0,-1,.6),streak=j%2==0)
    def female_hair(self):
        a=self.a
        # Bowed side-part with broad, flattish locks swept into the bun.
        for s in (-1,1):
            count=9
            for j in range(count):
                th=s*(.45+j*.27);z=self.hairline(th)+.007
                p=self.pos(z,th);m=self.pos(lerp(z,.116,.47),th+s*.08)
                pts=[(p.x+s*.007,p.y-.003,p.z-self.z),(m.x+s*.010,m.y+.001,m.z-self.z),(s*(.075-.005*j),.056,.143+.002*sin(j)),(s*(.03+.003*j),.093,.167),(s*.014,.114,.175)]
                self.lock('swept bun feeder',pts,.0145,.008,self.hair if j%3 else self.hairMid,axis=(s*.75,-.3,.6))
        # Front asymmetric face-framing sweep gives a recognizable side part.
        sweeping=[
            ([(.036,-.084,.094),(.014,-.104,.129),(-.030,-.105,.121),(-.063,-.084,.090),(-.089,-.047,.053),(-.100,-.032,.017)],.021,.011,self.hairMid),
            ([(.042,-.076,.119),(.019,-.098,.148),(-.025,-.102,.148),(-.067,-.073,.116),(-.095,-.039,.078),(-.103,-.018,.037)],.022,.011,self.hair),
            ([(.052,-.073,.143),(.026,-.084,.166),(-.014,-.078,.173),(-.060,-.046,.153),(-.092,-.007,.111),(-.097,.028,.088)],.021,.011,self.hairMid),
            ([(.043,-.078,.115),(.062,-.092,.106),(.081,-.070,.081),(.097,-.043,.039),(.101,-.031,-.005)],.017,.010,self.hair),
        ]
        for j,(pts,w,d,m) in enumerate(sweeping):self.lock('asymmetric front sweep %02d'%j,pts,w,d,m,streak=True)
        # Sculpted compact bun mass centered up/back; intertwined broad bands.
        ctr=Vector((.011,.093,.188));rx,ry,rz=.062,.055,.056
        def bun(u,v):
            t=pi*u;a0=TAU*v;wave=1+.055*cos(6*a0+2*t)+.035*sin(9*a0-5*t)
            return (ctr.x+rx*sin(t)*cos(a0)*wave,ctr.y+ry*sin(t)*sin(a0)*wave,self.z+ctr.z+rz*cos(t)*wave)
        a.grid('sculpted twisted bun core',a.seg(35,23),a.seg(52,32),bun,self.hairShade,'head','hair',loop=True)
        for j in range(10):
            theta=TAU*j/10;pts=[]
            for k in range(7):
                t=.17+pi*.86*k/6;ang=theta+.72*sin(t)+.55*t
                pts.append((ctr.x+(rx+.002)*sin(t)*cos(ang),ctr.y+(ry+.004)*sin(t)*sin(ang),ctr.z+(rz+.006)*cos(t)))
            self.lock('braided interlocking bun sweep',pts,.013,.008,self.hairMid if j%3==0 else self.hair,axis=(cos(theta),sin(theta),.3))
        # Small handful of deliberate organic stray curls framing temples.
        for s in (-1,1):
            self.lock('soft face tendril',[(s*.091,-.035,.082),(s*.099,-.049,.047),(s*.101,-.055,.007),(s*.093,-.050,-.018),(s*.096,-.032,-.037)],.0076,.0042,self.hair,axis=(0,-1,0))
            self.lock('fine temple curl',[(s*.093,-.020,.066),(s*.105,-.022,.035),(s*.108,-.020,.011),(s*.105,-.026,-.008)],.0038,.0029,self.hairMid,axis=(0,-1,0))
