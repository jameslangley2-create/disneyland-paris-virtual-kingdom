"""Original adult portrait surface. Features are authored in a shared
coordinate system, not glued-on primitive facial features."""
from geometry import *
from mathutils import Matrix
from mathutils.kdtree import KDTree
from mathutils.bvhtree import BVHTree

class Portrait:
    def __init__(self,a,head_z):
        self.a=a;self.f=a.gender=='female';self.z=head_z
        # Original anatomical profiles (radii and forehead/jaw depth in metres).
        # z relative to centre, width, front depth, rear depth, y centre.
        self.profile=[
          (-.108,.006,.009,.009,-.020),(-.102,.026,.043,.021,-.017),
          (-.091,.043 if self.f else .050,.070,.030,-.010),(-.075,.062 if self.f else .077,.079,.044,-.004),
          (-.058,.073 if self.f else .093,.080,.059,0),(-.031,.088 if self.f else .096,.081,.080,0),
          (-.004,.099 if self.f else .099,.079,.089,0),(.026,.100 if self.f else .104,.079,.096,0),
          (.055,.098 if self.f else .101,.081,.102,0),(.080,.099,.082,.103,0),
          (.106,.092,.074,.095,0),(.129,.068,.057,.073,0),(.145,.028,.021,.031,.003),(.150,.002,.002,.002,.003)]
        self.skin=a.material('skin warm clay', '#AE7B60' if self.f else '#A97556',.67,kind='skin')
        self.earInner=a.material('ear warm shadow','#BD7B65',.65,kind='skin')
        self.lip=a.material('lip upper','#9B5549' if self.f else '#85503E',.5,kind='skin')
        self.lipLower=a.material('lip lower','#B36D58' if self.f else '#A2664D',.45,kind='skin')
        self.mouth=a.material('mouth crease','#754339',.66)
        self.nostril=a.material('nostril ambient','#805042',.68)
        self.tearDuct=a.material('warm inner eye corner','#A66D5B',.51,kind='skin')
        self.eyeWhite=a.material('eye ivory','#DCD0C1',.43)
        self.iris=a.material('iris hazel outer','#29251E',.37)
        self.irisInner=a.material('iris golden fibres','#3D291C',.38)
        self.irisDeep=a.material('iris dark fibres','#2B2016',.35)
        self.pupil=a.material('pupil','#111310',.24)
        self.lash=a.material('lid lash deep brown','#231B17' if self.f else '#30221A',.61)
        self.brows=a.material('brow dark warm','#34241B',.67,kind='hair')
        self.browStroke=a.material('brow strand warm','#483124',.69,kind='hair')
        self.hair=a.material('hair dark chocolate','#30241C',.61,kind='hair')
        self.hairMid=a.material('hair chestnut mid','#382B21',.56,kind='hair')
        self.hairLight=a.material('hair warm highlights','#3D2D22',.53,kind='hair')
        self.hairShade=a.material('hair shadow','#241B16',.65,kind='hair')

    def depths(self,z):return interpolate(self.profile,z)
    def relief(self,x,z):
        # Positive displacement goes toward the viewer (negative Y).
        xx=abs(x)
        brow=(.015 if self.f else .024)*gauss(xx,.045,.026)*gauss(z,.052,.0105)
        # Temple and eye socket have recessed form, cheekbone rises below.
        socket=(-.016 if self.f else -.019)*gauss(xx,.046,.024)*gauss(z,.027,.016)
        cheek=(.022 if self.f else .025)*gauss(xx,.060,.023)*gauss(z,-.006,.020)*(1+.045*(1 if x>0 else -1))
        buccal=(-.0065 if self.f else -.0115)*gauss(xx,.073,.021)*gauss(z,-.049,.020)
        # Articulated upper eyelid fold, part of the continuous head surface.
        ex=(xx-.043)/(.027 if self.f else .025);top=.028+(.0054 if self.f else .0032)*ex+(.0134 if self.f else .0113)*max(0,1-ex*ex)**.75
        lidFold=(-.0032*gauss(z,top+.007,.0030)+.0018*gauss(z,top+.003,.0027))*gauss(ex,0,.74)
        noseDepth,noseWidth=interpolate([(-.033,0,.017),(-.027,.004,.017),(-.022,.012,.020),(-.016,.024,.018),(-.010,.033 if self.f else .038,.016),(-.004,.034 if self.f else .037,.016),(.005,.029 if self.f else .033,.014),(.021,.024,.012),(.040,.016,.011),(.058,.005,.014),(.075,0,.016)],z)
        bridge=max(0,noseDepth)*gauss(x,0,noseWidth)
        nasalTip=.0060*gauss(x,0,.0125)*gauss(z,-.010,.009)
        alae=.0100*gauss(xx,.018,.0065)*gauss(z,-.018,.0075)
        septum=.006*gauss(x,0,.009)*gauss(z,-.025,.007)
        philtrum=-.002*gauss(x,0,.009)*gauss(z,-.035,.006)
        muzzle=.0075*gauss(x,0,.037)*gauss(z,-.048,.018)
        lipBreak=-.0028*gauss(x,0,.026)*gauss(z,-.048,.003)
        chin=(.0065 if self.f else .0120)*gauss(x,0,.030 if self.f else .038)*gauss(z,-.088,.015)
        smileCrease=-.0026*gauss(xx,.032,.005)*gauss(z,-.049,.010)-.0016*gauss(xx,.027+.005*smooth((-z-.024)/.030),.0045)*gauss(z,-.040,.014)
        return brow+socket+cheek+buccal+lidFold+bridge+nasalTip+alae+septum+philtrum+muzzle+lipBreak+chin+smileCrease
    def at(self,x,z):
        w,d,b,c=self.depths(z);a=clamp(x/max(.0001,w),-.998,.998);return c-d*max(.0001,1-a*a)**.38-self.relief(x,z)*(max(0,1-a*a)**.45)
    def pos(self,z,theta):
        w,d,b,c=self.depths(z);x=max(.0008,w)*sin(theta);front=cos(theta);y=c-max(.0008,d if front>=0 else b)*(front**.76 if front>=0 else front)
        if front>0:y-=self.relief(x,z)*front**.9
        # Lift rear underside of jaw rather than leaving a spherical chin/jowl.
        lift=.027*smooth((-z-.058)/.050)*smooth((.30-front)/.90)
        return Vector((x,y,self.z+z+lift))
    def xyz(self,x,z,offset=0):return (x,self.at(x,z)-offset,self.z+z)
    def head(self):
        # Continuous facial mesh with real, smoothly integrated almond eye
        # sockets. Outer ring vertices are shared with the head, unlike the
        # earlier overlay patches that produced a visible eye-mask ridge.
        a=self.a;rows=a.seg(84,54);cols=a.seg(104,66)
        lowerZ=-.108;span=.150-lowerZ;zAt=lambda i:lerp(lowerZ,.150,i/rows)
        verts=[self.pos(zAt(i),TAU*j/cols) for i in range(rows+1) for j in range(cols)]
        r0=round((.001-lowerZ)/span*rows);r1=round((.063-lowerZ)/span*rows)
        c0=max(1,round(.13/TAU*cols));c1=round(.85/TAU*cols)
        regions=[(1,r0,r1,c0,c1),(-1,r0,r1,cols-c1,cols-c0)]
        faces=[]
        def idx(i,j):return i*cols+j%cols
        for i in range(rows):
            for j in range(cols):
                if any(lo<=i<hi and low<=j<high for _,lo,hi,low,high in regions):continue
                faces.append((idx(i,j),idx(i,j+1),idx(i+1,j+1),idx(i+1,j)))
        faces.append(tuple(reversed(range(cols))));faces.append(tuple(range(rows*cols,(rows+1)*cols)))
        for sign,lo,hi,low,high in regions:
            outer=([idx(hi,j) for j in range(low,high+1)]+
                   [idx(i,high) for i in range(hi-1,lo-1,-1)]+
                   [idx(lo,j) for j in range(high-1,low-1,-1)]+
                   [idx(i,low) for i in range(lo+1,hi)])
            inner=[]
            for v in outer:
                p=verts[v];dx=(abs(p.x)-.043)/(.027 if self.f else .0250);dz=(p.z-self.z-.028)/(.016 if self.f else .0135)
                theta=math.atan2(dz,dx);u=cos(theta);x,z=self.eye_shape(sign,u,sin(theta)>=0)
                inner.append(Vector((x,self.eye_surface_y(sign,x,z)-.00025,self.z+z)))
            prev=outer
            for ring in range(1,a.seg(9,6)+1):
                u=ring/a.seg(9,6);loop=[]
                for q,(i,end) in enumerate(zip(outer,inner)):
                    src=verts[i];p=src.lerp(end,u);z=p.z-self.z
                    # Exact sculpt face at outer boundary; progressive lid
                    # rim elevation tapers into the real eyeball aperture.
                    skin_y=self.at(p.x,z);dy=end.y-self.at(end.x,end.z-self.z)
                    p.y=skin_y+dy*smooth(u)-.00065*sin(pi*u)
                    if ring==a.seg(9,6):p=end
                    loop.append(len(verts));verts.append(p)
                for k in range(len(loop)):
                    j=(k+1)%len(loop);faces.append((prev[k],prev[j],loop[j],loop[k]))
                prev=loop
        a.mesh('continuous sculpted adult portrait with integrated eyelids',verts,faces,self.skin,'head','face')
        self.ears();self.eyes();self.mouth_shape();self.nose_detail();self.hair_model()
    def ears(self):
        # Integrated shell with a genuine recessed inner bowl and outer helix,
        # replacing the detached visible concentric ring used in early sculpts.
        a=self.a
        for s in (-1,1):
            size=.91 if self.f else 1
            def ear(u,v):
                t=pi*u;th=TAU*v;r=sin(t);front=cos(t);y=.004+.016*size*r*cos(th)+.004*r*sin(th);z=.010+.029*size*r*sin(th)
                if front>0:
                    protr=.006+.017*front+.0055*gauss(r,.76,.15)-.011*gauss(r,.16,.31)
                else:protr=.006+.012*front
                taper=.64+.36*(1-abs(r*sin(th))**1.45)
                return (s*(.098+size*protr*taper*.82),y,self.z+z)
            a.grid('sculpted joined recessed ear cartilage',a.seg(30,20),a.seg(38,24),ear,self.skin,'head','face',loop=True,cap=True)
            # Inner concha pigment rests inside the actual recessed bowl.
            a.ellipsoid('subtle inner concha shade',(s*.107,.001,self.z+.008),(.0025,.007*size,.011*size),self.earInner,'head','face',sides=14,rings=10)
            pts=[(s*(.1115+.0012*cos(t)),.003+.0065*size*cos(t),self.z+.009+.015*size*sin(t)) for t in [pi*.08+i*pi*1.30/11 for i in range(12)]]
            a.seam('natural inner antihelix fold',pts,.0015*size,self.skin,'head','face')
    def eye_shape(self,s,u,upper=True):
        # u=-1 outer corner / +1 inner corner? mirror local around centre.
        # Almond tilt: outer corner slightly higher, female more pronounced.
        w=.027 if self.f else .0250
        x=s*(.043+w*u)
        center=.028 + (.0054 if self.f else .0032)*u
        amplitude=(.0134 if self.f else .0113) if upper else (.0096 if self.f else .0079)
        z=center+(1 if upper else -1)*amplitude*max(0,1-u*u)**.75
        return x,z
    def eye_surface_y(self,s,x,z):
        cx=s*.043;cz=.028
        nx=(x-cx)/.028; nz=(z-cz)/.018
        # Elliptical convex sclera, intersection is controlled by actual lids.
        return self.at(x,z)-(.00075+.0078*sqrt(max(.0,1-nx*nx-nz*nz)))
    def eyes(self):
        a=self.a
        for s in (-1,1):
            # Eye white is an almond-shaped convex patch, not full exposed eyeball.
            def sclera(u,v):
                x,z0=self.eye_shape(s,u*2-1,False);_,z1=self.eye_shape(s,u*2-1,True);z=lerp(z0,z1,v);return (x,self.eye_surface_y(s,x,z),self.z+z)
            a.grid('almond sclera '+str(s),a.seg(40,24),a.seg(15,10),sclera,self.eyeWhite,'head','eyes')
            innerX,innerZ=self.eye_shape(s,-.96,False);a.ellipsoid('warm rounded inner eye corner',(innerX,self.eye_surface_y(s,innerX,innerZ)-.00045,self.z+innerZ+.0008),(.0018,.00065,.00145),self.tearDuct,'head','eyes',sides=10,rings=6)
            # Set iris on convex eye with layered disc fibres and dark limbal ring.
            cx=s*.043;cz=.0295
            irisR=.0150 if self.f else .0142
            def disk(rad,offset,centerx=cx,centerz=cz):
                def point(u,v):
                    ang=TAU*v;x=centerx+u*rad*sin(ang);z=centerz+u*rad*cos(ang);u0=clamp((abs(x)-.043)/(.027 if self.f else .0250),-1,1);_,lo=self.eye_shape(s,u0,False);_,hi=self.eye_shape(s,u0,True);z=clamp(z,lo+.00015,hi-.00015);return (x,self.eye_surface_y(s,x,z)-offset,self.z+z)
                return point
            a.grid('iris limbal outer',a.seg(7,4),a.seg(40,24),disk(irisR,.00065),self.iris,'head','eyes',loop=True)
            a.grid('iris coloured ring',a.seg(6,4),a.seg(38,24),disk(irisR*.86,.0009),self.irisInner,'head','eyes',loop=True)
            # Fine radial iris rays as small colour triangles (mesh, not painted cartoon dots).
            vs=[];fs=[]
            for k in range(a.seg(44,26)):
                theta=TAU*k/a.seg(44,26);r1=irisR*.48;r2=irisR*(.78+.07*sin(k*2.21));width=.035+.018*sin(k*1.7)
                for ang,r in [(theta-width,r1),(theta+width,r1),(theta+width*.6,r2),(theta-width*.6,r2)]:
                    x=cx+r*sin(ang);z=cz+r*cos(ang);u0=clamp((abs(x)-.043)/(.027 if self.f else .0250),-1,1);_,lo=self.eye_shape(s,u0,False);_,hi=self.eye_shape(s,u0,True);z=clamp(z,lo+.00015,hi-.00015);vs.append((x,self.eye_surface_y(s,x,z)-.00115,self.z+z))
                fs.append(tuple(range(len(vs)-4,len(vs))))
            a.mesh('fine radial iris pigment',vs,fs,self.irisDeep,'head','eyes')
            a.grid('pupil',a.seg(5,3),a.seg(32,22),disk(irisR*.56,.0014),self.pupil,'head','eyes',loop=True)
            # A tiny controlled highlight restores lively eye focus in flat mobile lighting.
            gl=a.material('eye glint','#FFF9E9',.15)
            gx=cx-.0022;gz=cz+.0033
            a.ellipsoid('small catchlight',(gx,self.eye_surface_y(s,gx,gz)-.0018,self.z+gz),(.00155,.0005,.00145),gl,'head','eyes',sides=10,rings=7)
            # Thick, smooth eyelid skin blends the rim with actual facial surface.
            for upper in (True,False):
                pts=[];r=[]
                for i in range(15):
                    u=i/14;xx,zz=self.eye_shape(s,u*2-1,upper);pts.append((xx,self.eye_surface_y(s,xx,zz)-.00135,self.z+zz));r.append((.0005+(sin(pi*u)**.65)*(.00265 if upper and self.f else .00205 if upper else .00038),.00035+(sin(pi*u)**.65)*(.00125 if upper else .0002)))
                a.sweep('upper lash seam' if upper else 'subtle lower lid line',pts,r,self.lash if upper else self.skin,'head','eyes',sides=8,rows=a.seg(30,19),axis_hint=(0,-1,0))
                if upper and self.f:
                    for j in range(4):
                        u=.68+j*.075;xx,zz=self.eye_shape(s,u*2-1,True);y=self.eye_surface_y(s,xx,zz)-.0013
                        a.sweep('outer swept lash',[(xx,y,self.z+zz),(xx+s*.003,y-.0015,self.z+zz+.002),(xx+s*.0055,y-.001,self.z+zz+.004)],[.00078,.00055,.00012],self.lash,'head','eyes',sides=6)
            # Broad hand-authored expressive brow with a tapered tail and undercut.
            pts=[];r=[]
            for i in range(10):
                u=i/9;xx=s*lerp(.018,.075,u);zz=(.058+.0125*sin(pi*u*.95)+.0035*(1-u)-.010*u*u) if self.f else (.057+.0090*sin(pi*u*.78)+.0020*(1-u)-.009*u*u+.0015*s*u)
                pts.append(self.xyz(xx,zz,.0022));thick=(.0054 if self.f else .0078*(.92+.08*cos(pi*u)))*(sin(pi*(.10+.86*u))**.57);r.append((.0016,thick))
            a.sweep('sculpted taper brow '+str(s),pts,r,self.brows,'head','brows',sides=a.seg(14,8),rows=a.seg(32,20))
            if not a.mobile:
                for i in range(9):
                    u=(i+.5)/10;xx=s*lerp(.019,.072,u);zz=(.058+.0125*sin(pi*u*.95)+.0035*(1-u)-.010*u*u) if self.f else (.057+.0090*sin(pi*u*.78)+.0020*(1-u)-.009*u*u+.0015*s*u)
                    a.seam('brow strand',[self.xyz(xx-s*.0018,zz-.0015,.0038),self.xyz(xx,zz+.0018,.0040),self.xyz(xx+s*.003,zz+.0028,.0025)],.00019,self.browStroke,'head','brows',rows=5)
    def mouth_shape(self):
        a=self.a;w=.029 if not self.f else .0265;z0=-.052 if not self.f else -.051
        def center(t):return z0+.0060*t*t+.0015*t
        def shape(u,v,upper):
            t=2*u-1;x=w*t;wide=max(0,1-t*t)**.7
            cupid=1-.23*gauss(t,0,.14)+.17*(gauss(t,.28,.19)+gauss(t,-.28,.19))
            height=(.0062 if self.f else .0054)*cupid if upper else (.0072 if self.f else .0062)*(.92+.08*cos(pi*t))
            z=center(t)+(1 if upper else -1)*height*wide*v
            off=(.00045+.00225*sin(pi*v*.87)*wide*(1-v)**.35)*wide
            return self.xyz(x,z,off)
        a.grid('upper lip sculpt',a.seg(40,27),a.seg(9,6),lambda u,v:shape(u,v,True),self.lip,'head','face')
        a.grid('lower lip sculpt',a.seg(40,27),a.seg(9,6),lambda u,v:shape(u,v,False),self.lipLower,'head','face')
        pts=[];r=[]
        for i in range(17):
            t=-1+2*i/16;pts.append(self.xyz(w*t,center(t),.00085+.00045*(1-t*t)));r.append((.00062 if self.f else .00048)*max(.18,1-t*t))
        a.sweep('soft closed smile crease',pts,r,self.mouth,'head','face',sides=7,rows=a.seg(28,20))
    def nose_detail(self):
        a=self.a
        for s in (-1,1):
            # Small nostril underside, embedded in the sculpted alar surface.
            pts=[self.xyz(s*.011,-.023,.00065),self.xyz(s*.015,-.0245,.0010),self.xyz(s*.019,-.022,.0007)]
            a.sweep('nostril underside',pts,[.00055,.00122,.00035],self.nostril,'head','face',sides=8,rows=9)
    def hairline(self,theta):
        front=cos(theta);side=abs(sin(theta))
        if front>=0:return (.080+.023*front-.014*side-.010*sin(theta*2+1.1) if self.f else .074+.027*front-.014*side+.009*sin(theta*2-.8))-.00125*sin(theta*17+1.2)
        return -.039+.075*(1+front)**.7
    def hair_model(self):
        a=self.a
        def cap(u,v):
            th=TAU*v;z=lerp(self.hairline(th),.150,u);p=self.pos(z,th);normal=Vector((sin(th),-cos(th),(.1+u)**1.2)).normalized();extrude=(.006+.009*sin(pi*u)+(.008 if not self.f else .005)*gauss(u,.7,.3))
            if not self.f:extrude+=.017*max(0,cos(th+.62))**2*gauss(u,.67,.31)
            # Subtle ridged surface guides the layered strands.
            ridge=.0024*sin(th*22+u*12.4+2.5*sin(u*pi))**2 + .0012*cos(th*37-u*9)**2
            return p+normal*(extrude+ridge)
        rows=a.seg(44,29);cols=a.seg(84,52);o=a.grid('continuous hand-sculpted scalp cap',rows,cols,cap,self.hair,'head','hair',loop=True,cap=True)
        self.grain(o,rows,cols,lambda u,v:.94+.055*cos(TAU*v*31+u*11.4)+.018*sin(TAU*v*57+u*19))
        # New cap-following swept nape and temporal wisps cover the otherwise
        # helmet-like smooth back and rotate naturally with the actual scalp.
        count=30 if not a.mobile else 21
        for j in range(count):
            theta=lerp(.72,TAU-.72,j/max(1,count-1));toward=1 if theta<pi else -1
            pts=[]
            for k in range(7):
                u=lerp(.88,.025,k/6);th=theta+toward*.26*u+.065*sin(pi*u+j*.9)
                p=cap(u,(th%TAU)/TAU);normal=Vector((p.x,p.y,p.z-self.z-.035)).normalized();p+=normal*.0024
                pts.append((p.x,p.y,p.z-self.z))
            self.lock('surface-following hair layer %02d'%j,pts,.0108+(.0015*sin(j*2.2)),.0034,self.hairMid if j%5==1 else self.hair,axis=(sin(theta),-cos(theta),.45))
        if not self.f:
            for j in range(a.seg(19,12)):
                th=lerp(1.28,TAU-1.28,j/(a.seg(19,12)-1));side=1 if th<pi else -1;root=cap(.19,(th%TAU)/TAU);mid=cap(.035,((th+side*.055)%TAU)/TAU);tipth=th+side*(.075+.026*sin(j*1.9));tip=self.pos(self.hairline(tipth)-(.010+.005*sin(j*2.13)),tipth);n=Vector((sin(tipth),-cos(tipth),.05)).normalized();tip+=n*(.0065+.002*sin(j*.91));pts=[(p.x,p.y,p.z-self.z) for p in (root,mid,tip)];self.lock('integrated pointed nape or temple end',pts,.0075+.001*cos(j*2),.0039,self.hair,axis=(sin(th),-cos(th),.2))
        self.brushPaths=[]
        self.female_hair() if self.f else self.male_hair()
        self.weld_sculpted_hair()
    def grain(self,o,rows,cols,fn):
        if not o:return
        attr=o.data.attributes.new('HairFlow','FLOAT','POINT')
        for v in o.data.vertices:
            u=min(1,(v.index//cols)/rows);q=(v.index%cols)/cols;attr.data[v.index].value=fn(u,q)

    def lock(self,name,points,width,depth,material,axis=(0,-1,.1),streak=False):
        a=self.a;n=len(points);r=[]
        # Full body at root / middle, pointed tapered tips. Elliptical section
        # keeps broad locks flatter than cylindrical strands.
        for i in range(n):
            t=i/(n-1);f=(.10+.98*sin(pi*t*.90+.10))*(.45+.55*smooth(t/.20));f*=1-.70*smooth((t-.72)/.28)
            if i==0 or i==n-1:f=.055
            r.append((depth*f,width*f))
        pts=[(x,y,self.z+z) for x,y,z in points]
        sides=a.seg(23,14);rows=(n-1)*a.seg(7,4);o=a.sweep(name,pts,r,material,'head','hair',sides=sides,rows=rows,axis_hint=lambda p,u: (Vector((p.x,p.y,p.z-self.z-.035))*.82+Vector(axis)*.18).normalized(),ripple=.075)
        self.grain(o,rows,sides,lambda u,v:.94+.045*cos(TAU*v*7+.7*sin(u*6))+.020*sin(TAU*v*11+u*2))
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
        # A connected under-sculpt gives the lifted quiff a solid organic core.
        # The previous detached arch silhouette was visible only from the side.
        a.ellipsoid('solid internal asymmetrical quiff core',(-.020,-.023,self.z+.131),(.085,.068,.039),self.hair,'head','hair',sides=a.seg(42,27),rings=a.seg(28,18))
        a.ellipsoid('front quiff root blend',(-.020,-.047,self.z+.125),(.078,.045,.030),self.hair,'head','hair',sides=a.seg(36,23),rings=a.seg(24,15))
        # Swept sideburn temples cling to the skull, preserving the brow and
        # exposing both eyes. The main quiff sweeps laterally with varying peaks.
        for s in (-1,1):
            for j in range(8):
                th=s*(.86+.17*j);z=self.hairline(th)+.008
                pts=[]
                for k in range(6):
                    u=k/5;ang=th+s*.30*u;zz=lerp(z,.119,u);p=self.pos(zz,ang);normal=Vector((sin(ang),-cos(ang),.4)).normalized();p+=normal*(.013+.005*sin(pi*u));pts.append((p.x,p.y,p.z-self.z))
                self.lock('swept temple contour',pts,.012,.0065,self.hair,axis=(s,.3,.3))
        # Actual sculpted asymmetrical quiff, rooted in the cap and rolling
        # over from the right part toward the left. Varied broad profiles.
        clumps=[
            ([(.075,-.060,.097),(.057,-.084,.134),(.020,-.083,.170),(-.028,-.064,.185),(-.072,-.052,.156),(-.096,-.061,.112)],.026,.016),
            ([(.071,-.030,.119),(.034,-.053,.159),(-.005,-.045,.189),(-.052,-.023,.198),(-.091,-.031,.169),(-.111,-.050,.134)],.027,.015),
            ([(.050,-.006,.144),(.024,-.015,.175),(-.022,.006,.194),(-.060,.019,.186),(-.093,.008,.145),(-.116,-.010,.113)],.025,.014),
            ([(.027,.028,.155),(-.005,.045,.179),(-.045,.060,.166),(-.075,.065,.135),(-.089,.066,.101)],.024,.013),
            ([(.074,-.082,.085),(.037,-.100,.112),(-.002,-.100,.128),(-.043,-.087,.116),(-.070,-.083,.087)],.021,.013),
            ([(.082,-.048,.093),(.094,-.027,.116),(.111,.008,.106),(.107,.048,.079),(.090,.070,.060)],.018,.011),
            ([(.061,.008,.145),(.083,.032,.148),(.099,.065,.116),(.084,.089,.072)],.020,.013),
            ([(-.042,.034,.149),(-.073,.055,.142),(-.088,.080,.100),(-.062,.103,.047)],.020,.012),
        ]
        for j,(pts,w,d) in enumerate(clumps):
            pts=[(x,y,.133+(z-.133)*.83 if z>.133 else z) for x,y,z in pts];self.lock('sculpted side-swept quiff',pts,w*.88,d*1.02,self.hair,axis=(0,-1,.65));self.brushPaths.append((pts,w))
        # A few organic pointed quiff edges, rooted inside the joined sculpt.
        # Their asymmetry is visible in silhouette, unlike a smooth cap.
        tips=[([(-.015,-.055,.161),(-.050,-.069,.175),(-.080,-.079,.162),(-.101,-.077,.142)],.013,.0065),
              ([(-.048,-.034,.164),(-.075,-.041,.178),(-.103,-.047,.163),(-.119,-.038,.136)],.011,.006),
              ([(.071,-.025,.117),(.092,-.032,.130),(.113,-.012,.122),(.120,.005,.101)],.009,.0058),
              ([(-.044,.026,.163),(-.062,.050,.180),(-.091,.055,.160),(-.111,.050,.137)],.010,.006)]
        for pts,w,d in tips:self.lock('asymmetrical pointed quiff contour',pts,w,d,self.hair,axis=(0,-1,.45))
        # Secondary short pointed ends hug broad clumps rather than making
        # high contrast detached spikes or a repeated tube effect.
        accents=[[(.040,-.091,.121),(.004,-.102,.145),(-.028,-.095,.152),(-.063,-.081,.134),(-.082,-.084,.096)],
                 [(.010,-.061,.169),(-.025,-.055,.186),(-.062,-.041,.181),(-.087,-.048,.158),(-.102,-.059,.116)],
                 [(-.009,.020,.183),(-.053,.026,.184),(-.083,.026,.162),(-.105,.019,.130)],
                 [(.066,-.057,.113),(.089,-.058,.122),(.106,-.026,.119),(.113,.012,.097)],
                 [(-.087,-.030,.128),(-.105,-.030,.115),(-.117,-.018,.084)],
                 [(.077,.047,.132),(.095,.069,.117),(.086,.098,.070)]]
        for j,pts in enumerate(accents):
            pts=[(x,y,.133+(z-.133)*.85 if z>.133 else z) for x,y,z in pts];self.lock('short natural pointed gradient strand',pts,.012,.007,self.hair,axis=(0,-1,.4));self.brushPaths.append((pts,.012))

    def weld_sculpted_hair(self):
        # The complete connected sculpt is voxel-unioned before topology
        # reduction. Intersections fuse smoothly into roots; no floating caps.
        a=self.a;keep=lambda o:self.f and ('tendril' in o.name or 'temple curl' in o.name);obs=[o for o in a.meshes if o['vk_slot']=='hair' and not keep(o)];others=[o for o in a.meshes if o['vk_slot']!='hair' or keep(o)];bpy.ops.object.select_all(action='DESELECT')
        target=obs[0]
        for o in obs:o.select_set(True)
        bpy.context.view_layer.objects.active=target;bpy.ops.object.join()
        target.name='one connected swept hair and bun sculpt' if self.f else 'one connected swept hair sculpt';target.data.materials.clear();target.data.materials.append(self.hair)
        for mod in list(target.modifiers):target.modifiers.remove(mod)
        mod=target.modifiers.new('Watertight integrated quiff','REMESH');mod.mode='VOXEL';mod.voxel_size=.00165 if not a.mobile else .0026;mod.use_smooth_shade=True
        bpy.ops.object.modifier_apply(modifier=mod.name)
        sm=target.modifiers.new('Soft sculpt blending','SMOOTH');sm.factor=.26;sm.iterations=2;bpy.ops.object.modifier_apply(modifier=sm.name)
        for p in target.data.polygons:p.use_smooth=True;p.material_index=0
        target.vertex_groups.clear();vg=target.vertex_groups.new(name='head');vg.add(list(range(len(target.data.vertices))),1,'REPLACE')
        arm=target.modifiers.new('SKIN','ARMATURE');arm.object=a.arm;arm.use_deform_preserve_volume=True
        a.meshes=others
        a.meshes.append(target);target.select_set(False)
        self.brush_sculpt(target)
        self.project_hair_ridges(target)
    def project_hair_ridges(self,target):
        # Distinct narrow accent locks follow the ACTUAL connected exterior
        # sculpt after remesh. Each point is ray-projected onto the final hair
        # shell, so the strands neither float nor clip through the forehead.
        a=self.a
        if a.lod=='crowd':return
        mesh=target.data;mesh.calc_loop_triangles()
        tree=BVHTree.FromPolygons([v.co for v in mesh.vertices],[tuple(t.vertices) for t in mesh.loop_triangles],all_triangles=True)
        paths=self.brushPaths
        # Select frontal big sweeps, plus some rear/bun locks to keep the
        # style genuinely readable in every angle. The base hair remains one
        # watertight sculpture; the embedded highlights are deliberately few.
        ranked=sorted(range(len(paths)),key=lambda i:(min(p[1] for p in paths[i][0]),-paths[i][1]))
        selected=ranked[:(6 if a.mobile else 10)]
        if self.f:selected+=list(range(max(0,len(paths)-5),len(paths),2))
        center=Vector((0,0,self.z+.045));made=0
        for i in dict.fromkeys(selected):
            pts,width=paths[i];vp=[Vector((p[0],p[1],self.z+p[2])) for p in pts]
            for j,across in enumerate((-.30,.29) if not a.mobile else (0.20,)):
                ridge=[]
                for q in range(16):
                    u=lerp(.12,.86,q/15)*(len(vp)-1);n=min(len(vp)-2,int(u));f=u-n
                    p=catmull(vp[max(0,n-1)],vp[n],vp[n+1],vp[min(len(vp)-1,n+2)],f)
                    t=(vp[n+1]-vp[n]).normalized();radial=(p-center).normalized();side=t.cross(radial)
                    if side.length<.01:continue
                    p+=side.normalized()*width*across;radial=(p-center).normalized()
                    hit,normal,_,dist=tree.ray_cast(p+radial*.065,-radial,.12)
                    if hit is None or normal.dot(radial)<.22 or (hit-p).length>.040:continue
                    ridge.append(hit+normal*.00028)
                if len(ridge)<11 or any((b-c).length>.026 for b,c in zip(ridge,ridge[1:])):continue
                profile=[(.00022+(.00095 if a.mobile else .00112)*max(0,sin(pi*k/(len(ridge)-1)))**.6,.00015+(.00063 if a.mobile else .00082)*max(0,sin(pi*k/(len(ridge)-1)))**.6) for k in range(len(ridge))]
                a.sweep('embedded asymmetric swept hair ridge',ridge,profile,self.hairMid if (i+j)%3 else self.hairLight,'head','hair',sides=6,rows=15,axis_hint=lambda p,u:(p-center).normalized())
                made+=1
        print('PROJECTED HAIR RIDGES',self.a.gender,self.a.lod,made,flush=True)
    def brush_sculpt(self,target):
        # Fine continuous grain is baked into the connected sculpt, rather
        # than floating micro ribbons which produced jagged overlapping cuts
        # after the first LOD reduction. The larger sweeping locks remain
        # genuine mesh geometry and the portable hair normal tile adds fibres.
        a=self.a;attr=target.data.attributes.get('HairFlow') or target.data.attributes.new('HairFlow','FLOAT','POINT')
        # A sampled, nearest-centerline brush field follows each of the
        # hand-authored major locks, including the braided bun. On the
        # connected shell this makes real shallow curved ridges and colours
        # rather than detached geometry or generic tiling across the forehead.
        samples=[]
        for lockid,(pts,width) in enumerate(self.brushPaths):
            for i in range(len(pts)-1):
                p0=Vector(pts[i]);p1=Vector(pts[i+1]);tangent=(p1-p0).normalized()
                for k in range(7):
                    p=p0.lerp(p1,k/7);samples.append((p+Vector((0,0,self.z)),tangent,width,lockid))
        kd=KDTree(len(samples))
        for i,(p,_,_,_) in enumerate(samples):kd.insert(p,i)
        kd.balance()
        normals=[v.normal.normalized().copy() for v in target.data.vertices]
        for v,normal in zip(target.data.vertices,normals):
            x,y,z=v.co;zr=z-self.z;theta=math.atan2(x,-y);u=clamp((zr+.055)/.26);radius=sqrt(x*x+y*y)
            if self.f and y>.065 and zr>.145:
                theta=math.atan2(x-.011,-(y-.106));u=clamp((zr-.13)/.09);radius=sqrt((x-.011)**2+(y-.106)**2)
            phase=theta*25+u*18+2.2*sin(u*pi);g=.965+.042*cos(phase)+.018*sin(theta*43-u*21)+.013*cos(theta*61+12*u)
            strength=smooth(radius/.028)*(.00058 if not a.mobile else .00042)
            groove=(sin(phase)**3+.38*sin(theta*42-u*13))*strength
            if samples:
                p,ind,dist=kd.find(v.co)
                _,tangent,width,lockid=samples[ind];axis=tangent.cross(normal)
                if axis.length>.001:
                    axis.normalize();q=(v.co-p).dot(axis)/max(.005,width)
                    influence=.82*(1-smooth((dist-width*.60)/(width*.80)))*smooth(radius/.035)
                    # Fine broad folds nearest the sweeping clumps; the
                    # transition falls away smoothly outside their volume.
                    brush=TAU*(q*1.8+.11*sin(lockid*1.6))
                    g=lerp(g,.93+.14*cos(brush)+.040*cos(brush*2.05),influence)
                    groove=lerp(groove,(.00145 if not a.mobile else .00088)*(cos(brush)-.30*cos(brush*2))*influence,influence)
            attr.data[v.index].value=g
            v.co+=normal*groove
        target.data.update()
    def female_hair(self):
        a=self.a
        # Connected under-sculpt for the raised asymmetrical sweep. From the
        # true side view an earlier fringe was an unrealistic open arch, so
        # this core softly fills the roots whilst preserving the side-part.
        a.ellipsoid('solid side-part fringe root',(-.018,-.036,self.z+.124),(.075,.058,.033),self.hair,'head','hair',sides=a.seg(38,24),rings=a.seg(24,16))
        a.ellipsoid('subtle raised temple sweep base',(-.032,-.062,self.z+.113),(.059,.038,.025),self.hair,'head','hair',sides=a.seg(34,22),rings=a.seg(22,14))
        # Bowed side-part with broad, flattish locks swept into the bun.
        for s in (-1,1):
            count=9
            for j in range(count):
                th=s*(.45+j*.27);z=self.hairline(th)+.007
                p=self.pos(z,th);m=self.pos(lerp(z,.116,.47),th+s*.08)
                pts=[(p.x+s*.007,p.y-.003,p.z-self.z),(m.x+s*.010,m.y+.001,m.z-self.z),(s*(.075-.005*j),.056,.143+.002*sin(j)),(s*(.03+.003*j),.093,.167),(s*.014,.114,.175)]
                self.lock('swept bun feeder',pts,.0145,.008,self.hair,axis=(s*.75,-.3,.6));self.brushPaths.append((pts,.0145))
        # Front asymmetric face-framing sweep gives a recognizable side part.
        sweeping=[
            ([(.036,-.084,.094),(.014,-.104,.129),(-.030,-.105,.121),(-.063,-.084,.090),(-.089,-.047,.053),(-.100,-.032,.017)],.021,.011,self.hairMid),
            ([(.042,-.076,.119),(.019,-.098,.148),(-.025,-.102,.148),(-.067,-.073,.116),(-.095,-.039,.078),(-.103,-.018,.037)],.022,.011,self.hair),
            ([(.052,-.073,.143),(.026,-.084,.166),(-.014,-.078,.173),(-.060,-.046,.153),(-.092,-.007,.111),(-.097,.028,.088)],.021,.011,self.hairMid),
            ([(.043,-.078,.115),(.062,-.092,.106),(.081,-.070,.081),(.097,-.043,.039),(.101,-.031,-.005)],.017,.010,self.hair),
        ]
        for j,(pts,w,d,m) in enumerate(sweeping):
            pts=[(x,y+.0035*gauss(x,0,.08),(.137+(z-.137)*.72 if z>.137 else z)+.010*gauss(x,0,.068)) for x,y,z in pts];self.lock('asymmetric front sweep %02d'%j,pts,w*.80,d*.83,self.hair,streak=False);self.brushPaths.append((pts,w))
        # Sculpted compact bun mass centered up/back; intertwined broad bands.
        ctr=Vector((.011,.106,.171));rx,ry,rz=.052,.047,.041
        def bun(u,v):
            t=pi*u;a0=TAU*v;wave=1+.055*cos(6*a0+2*t)+.035*sin(9*a0-5*t)
            return (ctr.x+rx*sin(t)*cos(a0)*wave,ctr.y+ry*sin(t)*sin(a0)*wave,self.z+ctr.z+rz*cos(t)*wave)
        a.grid('sculpted twisted bun core',a.seg(35,23),a.seg(52,32),bun,self.hairShade,'head','hair',loop=True)
        for j in range(10):
            theta=TAU*j/10;pts=[]
            for k in range(7):
                t=.17+pi*.86*k/6;ang=theta+.72*sin(t)+.55*t
                pts.append((ctr.x+(rx+.002)*sin(t)*cos(ang),ctr.y+(ry+.004)*sin(t)*sin(ang),ctr.z+(rz+.006)*cos(t)))
            self.lock('braided interlocking bun sweep',pts,.013,.008,self.hair,axis=(cos(theta),sin(theta),.3));self.brushPaths.append((pts,.013))
        # Small handful of deliberate organic stray curls framing temples.
        for s in (-1,1):
            self.lock('soft face tendril',[(s*.087,-.036,.080),(s*.098,-.048,.045),(s*.100,-.053,.007),(s*.090,-.055,-.019 if s<0 else -.011),(s*.094,-.041,-.046 if s<0 else -.031)],.0041,.0026,self.hair,axis=(0,-1,0))
            self.lock('fine temple curl',[(s*.093,-.020,.066),(s*.105,-.022,.035),(s*.108,-.020,.011),(s*.105,-.026,-.008)],.0027,.0020,self.hairMid,axis=(0,-1,0))
