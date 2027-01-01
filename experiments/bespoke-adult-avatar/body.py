"""Tailored adult guest body and adventure sample wardrobe. Original meshes,
continuous garment contours and a deforming anatomical armature."""
from geometry import *
from mathutils import Vector, Matrix

class Body:
    def __init__(self,a):
        self.a=a;self.f=a.gender=='female';self.h=.963 if self.f else 1.0;self.handCoeff=.98 if self.f else 1.085;self.head_z=1.675*self.h
        self.shoulder=.169 if self.f else .188;self.elbow=.316 if self.f else .335;self.wrist=.402 if self.f else .421
        self.skin=a.material('skin warm clay','#AD7C60' if self.f else '#A87355',.67,kind='skin')
        self.cloth=a.material('jacket olive twill','#464831',.80,kind='cloth')
        self.clothLight=a.material('jacket raised edge','#55543A',.8,kind='cloth')
        self.clothDark=a.material('jacket underside','#363728',.86,kind='cloth')
        self.seamMat=a.material('olive topstitch','#827456',.88,kind='cloth')
        self.seamDark=a.material('dark thread seam','#443E2D',.86,kind='cloth')
        self.pants=a.material('cargo olive canvas','#4E4B34',.82,kind='cloth')
        self.pantsLight=a.material('cargo reinforced panel','#55513A',.83,kind='cloth')
        self.pantsDark=a.material('cargo fold shadow','#45422E',.84,kind='cloth')
        self.shirt=a.material('charcoal crop knit' if self.f else 'navy crew knit','#34383B' if self.f else '#20344E',.84,kind='cloth')
        self.shirtTrim=a.material('inner knit bound edge','#2B2E33' if self.f else '#263448',.84,kind='cloth')
        self.belt=a.material('dark worn belt','#413B2F',.68,kind='leather')
        self.beltEdge=a.material('worn belt edge','#6B5940',.75,kind='leather')
        self.metal=a.material('antique bronze hardware','#AE9271',.34,.54)
        self.darkMetal=a.material('zipper gunmetal','#736757',.43,.62)
        self.sole=a.material('weathered sand rubber','#B3A181',.78,kind='rubber')
        self.outsole=a.material('deep brown rubber','#3E382D',.85,kind='rubber')
        self.outsoleBase=a.material('solid continuous dark tread sole','#383329',.86,kind='rubber')
        self.upper=a.material('trainer taupe mesh','#AA9575',.84,kind='cloth')
        self.upperLight=a.material('trainer cream suede','#BFAE8D',.78,kind='leather')
        self.upperDark=a.material('trainer dark navy panels','#3F4657' if not self.f else '#595343',.84,kind='leather')
        self.rust=a.material('trainer orange accents','#A96B3C',.76,kind='leather')
        self.laces=a.material('flat woven laces','#3B4050' if not self.f else '#554A37',.85,kind='cloth')
        self.lanyard=a.material('woven navy ribbon','#314666',.62,kind='cloth')
        self.lanyardEdge=a.material('lanyard printed blue detail','#59718E',.65,kind='cloth')
        self.gold=a.material('warm brass enamel edge','#C8A66A',.36,.63)
        self.pinBlue=a.material('ocean enamel','#4D979E',.31)
        self.pinOrange=a.material('copper enamel','#B67543',.36)
        self.pinCream=a.material('badge cream ink','#E6CDA0',.47)
        self.pinNavy=a.material('deep enamel','#31466E',.36)
        self.nail=a.material('natural nail','#D8A28D',.53,kind='skin')
        self.width=self.shoulder

    def P(self,x,y,z):return Vector((x,y,z*self.h))
    def armpts(self,s):return [self.P(s*self.shoulder,0,1.465),self.P(s*self.elbow,-.010,1.205),self.P(s*self.wrist,-.038,1.015)]
    def hand_basis(self,s):
        wrist=self.armpts(s)[-1];direction=Vector((s*.38,-.15,-.91)).normalized();width=Vector((s*.90,.046,.38));width=(width-direction*width.dot(direction)).normalized();front=width.cross(direction).normalized()
        if front.y>0:front=-front
        return wrist,direction,width,front
    def hand_point(self,s,down,side=0,depth=0):
        w,d,x,y=self.hand_basis(s);return w+d*down+x*side+y*depth
    def make_rig(self):
        a=self.a;H=self.head_z
        a.bone('root',self.P(0,0,0),self.P(0,0,.07))
        a.bone('pelvis',self.P(0,0,.865),self.P(0,0,1.055),'root')
        a.bone('spine',self.P(0,0,1.055),self.P(0,0,1.27),'pelvis')
        a.bone('chest',self.P(0,0,1.27),self.P(0,0,1.48),'spine')
        a.bone('neck',self.P(0,0,1.48),(0,0,H-.11),'chest')
        a.bone('head',(0,0,H-.11),(0,0,H+.13),'neck')
        for s,suf in ((1,'.L'),(-1,'.R')):
            shoulder,elbow,wrist=self.armpts(s);a.bone('clavicle'+suf,self.P(s*.035,0,1.47),shoulder,'chest')
            a.bone('upper_arm'+suf,shoulder,elbow,'clavicle'+suf);a.bone('forearm'+suf,elbow,wrist,'upper_arm'+suf)
            coeff=self.handCoeff
            def hp(d,x=0,y=0):return self.hand_point(s,d*coeff,x*coeff,y*coeff)
            a.bone('hand'+suf,wrist,hp(.082),'forearm'+suf)
            lengths=[.073,.083,.077,.061];roots=[-.027,-.009,.010,.029]
            for j,(side,l) in enumerate(zip(roots,lengths)):
                name=['index','middle','ring','little'][j]+suf;root=hp(.068,side,.001);joint=hp(.068+l*.57,side+(j-1.5)*.0006,.017);end=hp(.068+l*.90,side+(j-1.5)*.0014,.048)
                a.bone(name+'.01',root,joint,'hand'+suf);a.bone(name+'.02',joint,end,name+'.01')
            a.bone('thumb'+suf+'.01',hp(.027,-.031,0),hp(.057,-.049,.016),'hand'+suf);a.bone('thumb'+suf+'.02',hp(.057,-.049,.016),hp(.085,-.052,.034),'thumb'+suf+'.01')
            hip=self.P(s*(.093 if self.f else .091),0,.89);knee=self.P(s*.126,-.011,.505);ankle=self.P(s*.162,.010,.158);a.bone('thigh'+suf,hip,knee,'pelvis');a.bone('shin'+suf,knee,ankle,'thigh'+suf);a.bone('foot'+suf,ankle,self.P(s*.177,-.137,.069),'shin'+suf)
        a.armature()
    def torso_weight(self,v):
        z=v.z/self.h
        if z<1.16:
            t=smooth((z-1.01)/.16);return {'pelvis':1-t,'spine':t}
        if z<1.37:
            t=smooth((z-1.215)/.17);return {'spine':1-t,'chest':t}
        return {'chest':1}
    def arm_weight(self,s):
        su='.L' if s>0 else '.R';shoulder,elbow,wrist=self.armpts(s)
        def bind(v):
            z=v.z/self.h
            if z>1.37:
                along=(v-shoulder).dot((elbow-shoulder).normalized());q=smooth((along+.080)/.075);t=smooth((along+.040)/.135);return {'chest':1-q,'clavicle'+su:q*(1-t),'upper_arm'+su:q*t}
            if z>1.145:
                t=smooth((1.27-z)/.125);return {'upper_arm'+su:1-t,'forearm'+su:t}
            if z>1.03:return {'forearm'+su:1}
            t=smooth((1.045-z)/.045);return {'forearm'+su:1-t,'hand'+su:t}
        return bind
    def hand_weight(self,s):
        suffix='.L' if s>0 else '.R';w,d,x,y=self.hand_basis(s)
        def bind(v):
            t=(v-w).dot(d);f=smooth(t/.036);return {'forearm'+suffix:1-f,'hand'+suffix:f}
        return bind
    def leg_weight(self,v):
        s='.L' if v.x>0 else '.R';z=v.z/self.h
        if z>.72:
            # Smooth pelvic saddle and left/right crossblend. A hard sign(x)
            # assignment at shared crotch vertices created extreme stretching
            # in a real walking deformation; the inner upper inseam remains
            # pelvis-stabilized while the outer thighs move independently.
            width=.073*smooth((z-.72)/.14)+.008
            t=smooth((.975-z)/.20)*(1-.79*gauss(v.x,0,width))
            left=smooth((v.x+width)/(2*width));return {'pelvis':1-t,'thigh.L':t*left,'thigh.R':t*(1-left)}
        if z>.44:
            t=smooth((.572-z)/.132);return {'thigh'+s:1-t,'shin'+s:t}
        if z>.18:return {'shin'+s:1}
        t=smooth((.18-z)/.055);return {'shin'+s:1-t,'foot'+s:t}
    def torso(self):
        a=self.a;f=self.f
        # Continuous underskin torso with narrower waist and naturally tapered
        # shoulders; only neck and optional midriff remain visibly uncovered.
        rows=[
          (.935,.155 if f else .151,.093,.01),
          (1.00,.134 if f else .150,.083,.008),
          (1.075,.118 if f else .145,.075,.006),
          (1.17,.131 if f else .158,.085,.003),
          (1.27,.158 if f else .177,.103 if f else .092,0),
          (1.37,.160 if f else .185,.101 if f else .099,.004),
          (1.445,self.shoulder,.072,.007),
          (1.49,.135 if f else .150,.058,.009),
          (1.525,.054 if f else .067,.049,.007),(1.551,.046 if f else .056,.049 if f else .054,.008),(1.581,.047 if f else .053,.051,.003),(1.600,.049 if f else .054,.054,-.004),(1.618,.042 if f else .047,.043,-.006),(1.642,.036 if f else .039,.036,-.006),
        ]
        def T(z,theta,delta=0,ripple=0):
            rx,ry,yc=interpolate(rows,z);x=sin(theta)*(rx+delta);y=yc-cos(theta)*(ry+delta)
            # Reference torso silhouette: sternum and subtle chest/abdominal volume.
            front=max(0,cos(theta))
            if f:y-=.016*gauss(z,1.295,.060)*gauss(abs(x),.073,.046)*front
            else:y-=.008*gauss(z,1.325,.065)*gauss(abs(x),.089,.052)*front
            y-=ripple*front*sin(theta*7+z*38)
            return self.P(x,y,z)
        self.torsoPoint=T
        def skinWeight(v):
            z=v.z/self.h
            if z<=1.48:return self.torso_weight(v)
            q=smooth((z-1.48)/.055);r=smooth((z-1.55)/.047);return {'chest':1-q,'neck':q*(1-r),'head':q*r}
        # Keep the full continuous anatomical underskin, but give covered
        # cloth real clearance. The former unshrunk shoulder surface showed
        # small orange skin-through gaps under the true mobile WebGL light.
        def covered_skin(u,v):
            z=lerp(.935,1.642,u);t=TAU*v
            if f:hide=max(smooth((1.038-z)/.035),smooth((z-1.112)/.050)*(1-smooth((z-1.490)/.050)))
            else:hide=1-smooth((z-1.490)/.050)
            return T(z,t,-.017*hide)
        a.grid('continuous anatomical torso, shoulders and neck',a.seg(46,30),a.seg(52,34),covered_skin,self.skin,skinWeight,'skin',loop=True,cap=True)
        if f:
            # Deliberately subtle small midriff feature; not a graphic sticker.
            a.seam('navel shadow',[self.P(-.004,-.082,1.058),self.P(0,-.083,1.057),self.P(.004,-.082,1.058)],.00145,a.material('skin ambient warm','#B27B60',.72,kind='skin'),self.torso_weight,'skin')
        # Fitted crew/cropped knit underneath the open jacket. Neck opening
        # is lower on the front, with actual bound neckline edge.
        lo=1.108 if f else 1.018;hi=1.505
        def shirt(u,v):
            t=TAU*v;front=max(0,cos(t));upper=hi-(.075 if f else .050)*front**2;z=lerp(lo,upper,u);return T(z,t,.004,ripple=.0012)
        a.grid('separate fitted knit top',a.seg(30,20),a.seg(56,34),shirt,self.shirt,self.torso_weight,'top',loop=True)
        for u in (0,1):
            pts=[shirt(u,j/36) for j in range(37)];a.seam('bound knit edge',pts,.0021,self.shirtTrim,self.torso_weight,'top',rows=a.seg(70,48))
        # A genuinely open front jacket with tapered, irregular hem and
        # defined panel shaping. Not the existing varsity jacket.
        lower=1.105 if f else 1.044;upper=1.515;opening=.45 if f else .32
        def J(u,v):
            z=lerp(lower,upper,u)
            openAngle=opening+.12*gauss(z,1.455,.05)
            t=lerp(openAngle,TAU-openAngle,v)
            # Rolled canvas cloth, fabric gathers at the front closure.
            p=T(z,t,.019 if f else .020,ripple=.0015)
            wave=.0030*sin(13*t+z*53)*gauss(z,lower+.038,.065)+.0028*gauss(z,1.29,.10)*gauss(abs(sin(t)),.91,.30)*sin(z*61+t*4.1)
            p.x+=wave*sin(t);p.y-=wave*cos(t)
            return p
        self.jacketPoint=J
        jacket=a.grid('separate open olive jacket',a.seg(37,25),a.seg(70,43),J,self.cloth,self.torso_weight,'jacket')
        a.solid(jacket,.004)
        # Tailored front facings, hem, back yoke and shoulder seams.
        for edge in (0,1):
            pts=[J(i/22,edge)+Vector((0,-.0015,0)) for i in range(23)]
            a.seam('raised front placket',pts,.0045,self.clothLight,self.torso_weight,'jacket')
            pts=[J(i/22,.013 if edge==0 else .987)+Vector((0,-.0008,0)) for i in range(23)]
            a.seam('placket topstitch',pts,.00085,self.seamMat,self.torso_weight,'jacket')
        for u in (.018,.052):
            pts=[J(u,j/46)+Vector((0,0,-.0003)) for j in range(47)];a.seam('two sewn hem lines',pts,.0014 if u>.03 else .0024,self.seamDark if u>.03 else self.clothLight,self.torso_weight,'jacket')
        # Back yoke V seam and shaped panels; all sit on exact loft surface.
        pts=[J(.77-.085*sin(pi*i/18),.24+.52*i/18)+Vector((0,.0018,0)) for i in range(19)]
        a.seam('tailored back yoke',pts,.0015,self.seamDark,self.torso_weight,'jacket')
        pts=[J(.785-.085*sin(pi*i/18),.24+.52*i/18)+Vector((0,.0018,0)) for i in range(19)]
        a.seam('back yoke fine top stitching',pts,.0008,self.seamMat,self.torso_weight,'jacket')
        for v in (.25,.75,.38,.62):
            pts=[J(lerp(.06,.79,i/16),v+.017*sin(pi*i/16)*(1 if v<.5 else -1))+Vector((0,.001 if .30<v<.70 else 0,0)) for i in range(17)]
            a.seam('shaped vertical jacket seam',pts,.00105,self.seamDark,self.torso_weight,'jacket')
        # Stand-up collar with angular front points and inner lining.
        def collar(u,v):
            theta=lerp(.52,TAU-.52,v);front=max(0,cos(theta));z=lerp(1.475-.022*front,1.558-.020*front,u)
            rx=lerp(.112 if not f else .105,.074 if not f else .064,u);ry=lerp(.081,.066 if not f else .060,u)
            return self.P(rx*sin(theta),.008-ry*cos(theta),z)
        col=a.grid('standing flight collar',a.seg(13,9),a.seg(48,30),collar,self.cloth,self.torso_weight,'jacket');a.solid(col,.004)
        for u in (0.06,.93):
            a.seam('collar rolled seam',[collar(u,i/28) for i in range(29)],.0018,self.clothLight,self.torso_weight,'jacket')
        for v in (0,1):
            a.seam('collar pointed facing',[collar(i/10,v) for i in range(11)],.0036,self.clothLight,self.torso_weight,'jacket')
        # Brass zipper teeth and a shortened tab are layered on the open edges.
        zips=[]
        for edge in (0,1):
            for i in range(a.seg(23,15)):
                u=.07+i/(a.seg(23,15)-1)*.70;p=J(u,edge)+Vector((0,-.003,0));zips.append((p,edge))
                a.ellipsoid('antique zipper tooth',p,(.0022,.00175,.0017),self.darkMetal,self.torso_weight,'jacket',sides=8,rings=5)
        p=J(.19,0)+Vector((0,-.006,0));a.seam('small zipper pull',[p,p+Vector((.002,-.003,-.011)),p+Vector((.007,-.003,-.023))],.0024,self.metal,self.torso_weight,'jacket')
        self.jacket_pockets(J)
    def jacket_pockets(self,J):
        a=self.a
        # Small chest patch pocket on left front, thoughtful shape with flap.
        for v0,v1 in ((.065,.16),(.84,.935)):
            if self.f and v0>.8:continue
            def surf(u,v,d=.006):
                p=J(u,v);return p+Vector((0,-d,0))
            u0=.47;u1=.67
            poly=[surf(u0,v0+.009),surf(u0-.025,(v0+v1)/2),surf(u0,v1-.010),surf(u1,v1),surf(u1,v0)]
            pocket=a.panel('stitched angular chest pocket',poly,self.clothLight,self.torso_weight,'jacket',.002)
            a.seam('chest patch pocket edge',poly+[poly[0]],.0012,self.seamDark,self.torso_weight,'jacket')
            flap=[surf(u1-.026,v0-.003,.008),surf(u1-.055,(v0+v1)/2,.008),surf(u1-.026,v1+.003,.008),surf(u1+.012,v1+.003,.008),surf(u1+.012,v0-.003,.008)]
            a.panel('small chest flap',flap,self.cloth,self.torso_weight,'jacket',.0022)
            a.seam('flap top seam',flap+[flap[0]],.0009,self.seamMat,self.torso_weight,'jacket')
            a.ellipsoid('flap press stud',surf(u1-.028,(v0+v1)/2,.010),(.0031,.0019,.0031),self.darkMetal,self.torso_weight,'jacket',sides=10,rings=5)
        if not self.f:
            # Angled lower welt pockets like the supplied flight jacket.
            for v0,v1 in ((.08,.16),(.84,.92)):
                p=J(.24,v0)+Vector((0,-.003,0));q=J(.42,v1)+Vector((0,-.003,0))
                a.seam('angled hand pocket welt',[p,(p+q)/2+Vector((0,-.002,0)),q],.0042,self.clothLight,self.torso_weight,'jacket')
                a.seam('pocket opening',[p+Vector((0,-.0025,0)),q+Vector((0,-.0025,0))],.0014,self.seamDark,self.torso_weight,'jacket')
    def arms_and_hands(self):
        a=self.a
        for s in (-1,1):
            su='.L' if s>0 else '.R';sh,el,wr=self.armpts(s);bw=self.arm_weight(s)
            # Smooth exposed forearm contour; shape radius shrinks naturally
            # from the elbow to wrist and merges under rolled sleeve.
            a.sweep('continuous forearm skin'+su,[sh.lerp(el,.80),el,el.lerp(wr,.33),el.lerp(wr,.69),wr],[(.043,.049),(.047,.043),(.046,.040),(.031,.033),(.024,.031)] if not self.f else [(.038,.040),(.040,.037),(.039,.035),(.026,.029),(.021,.025)],self.skin,bw,'skin',sides=a.seg(30,20),rows=a.seg(36,24),axis_hint=(0,-1,0),ripple=.012)
            end=el.lerp(wr,.17);pts=[sh-Vector((s*.087,0,.027*self.h)),sh-Vector((s*.040,0,.025*self.h)),sh.lerp(el,.20),sh.lerp(el,.50),sh.lerp(el,.70),sh.lerp(el,.82),sh.lerp(el,.93),el,end]
            radii=[(.046,.043),(.056,.052),(.060,.057),(.058,.054),(.053,.051),(.056,.054),(.053,.049),(.055,.052),(.054,.050)] if not self.f else [(.040,.038),(.050,.049),(.055,.052),(.051,.048),(.046,.043),(.049,.046),(.045,.043),(.046,.044),(.045,.043)]
            sleeve=a.sweep('continuous tailored sleeve'+su,pts,radii,self.cloth,bw,'jacket',sides=a.seg(34,22),rows=a.seg(43,27),axis_hint=(0,-1,0),ripple=.057)
            # Wrinkled two-layer rolled cuff surrounds the exposed forearm.
            cp=[el.lerp(wr,t) for t in (.03,.07,.14,.20,.235)]
            c=(.055,.052) if not self.f else (.046,.045)
            a.sweep('rolled cuff band'+su,cp,[(c[0]*f,c[1]*f) for f in (1.00,1.12,1.10,1.08,1.0)],self.clothLight,bw,'jacket',sides=a.seg(30,20),rows=a.seg(15,10),ripple=.04)
            for t in (.075,.204):
                center=el.lerp(wr,t);d=(wr-el).normalized();e=Vector((0,-1,0));e=(e-d*e.dot(d)).normalized();q=d.cross(e)
                pts2=[center+e*c[0]*1.11*cos(TAU*j/28)+q*c[1]*1.10*sin(TAU*j/28) for j in range(29)]
                a.seam('cuff edge seam',pts2,.0013,self.seamDark,bw,'jacket',rows=a.seg(48,32))
            # Armhole top stitch on outer shoulder; weathered sleeve reinforcement.
            patchMid=sh.lerp(el,.31);d=(el-sh).normalized();outer=Vector((s*.91,0,.42));outer=(outer-d*d.dot(outer)).normalized();t=Vector((0,-1,0))
            p=patchMid+outer*radii[2][1]*.88
            poly=[p+d*.035+t*.022,p+d*.051-t*.005,p+d*.018-t*.041,p-d*.035-t*.031,p-d*.042+t*.022]
            a.panel('flight sleeve reinforcement patch',poly,self.clothDark,bw,'jacket',.002)
            a.seam('sleeve patch edging',poly+[poly[0]],.0010,self.seamMat,bw,'jacket')
            self.hands(s);self.weld_hand(s)
    def hands(self,s):
        a=self.a;su='.L' if s>0 else '.R';w,d,x,y=self.hand_basis(s);bw=self.hand_weight(s)
        # Palm continuously swells from wrist toward knuckles then tapers.
        coeff=self.handCoeff
        pts=[self.hand_point(s,t*coeff) for t in (-.018,.009,.039,.060,.078,.086)]
        r=[(.024,.029),(.025,.029),(.018,.036),(.016,.039),(.014,.033),(.008,.028)]
        a.sweep('sculpted palm and knuckles'+su,pts,[(a0*coeff,b0*coeff) for a0,b0 in r],self.skin,bw,'skin',sides=a.seg(30,20),rows=a.seg(28,18),axis_hint=y,ripple=.012)
        names=['index','middle','ring','little'];lengths=[.073,.083,.077,.061];roots=[-.027,-.009,.010,.029]
        for j,(name,side,length) in enumerate(zip(names,roots,lengths)):
            side*=coeff;length*=coeff;root=.068*coeff;radius=(.0090-j*.00092)*coeff
            pts=[self.hand_point(s,root+length*t*(1-.10*t),side+(j-1.5)*.0011*t*t*coeff, (.001+.051*t*t)*coeff) for t in (0,.17,.43,.66,.87,1)]
            radii=[(radius*.92,radius),(radius,radius*.92),(radius*.88,radius*.88),(radius*.82,radius*.80),(radius*.69,radius*.73),(radius*.36,radius*.56)]
            def weight(v,root=root,length=length,n=name):
                along=(v-w).dot(d);t=smooth((along-root-length*.37)/(length*.31));q=smooth((along-root)/.017);return {'hand'+su:1-q,n+su+'.01':q*(1-t),n+su+'.02':q*t}
            a.sweep('individually sculpted finger '+name+su,pts,radii,self.skin,weight,'skin',sides=a.seg(14,10),rows=a.seg(22,15),axis_hint=y)
            # Natural nail on the back of distal phalanx.
            nailp=self.hand_point(s,root+length*.85*(1-.10*.85),side+(j-1.5)*.0011*.85**2*coeff,(.001+.051*.85**2)*coeff)-y*radius*.64
            poly=[nailp-d*length*.08-x*radius*.54,nailp-d*length*.08+x*radius*.54,nailp+d*length*.075+x*radius*.45,nailp+d*length*.12,nailp+d*length*.075-x*radius*.45]
            a.panel('natural fingernail',poly,self.nail,weight,'skin',.00055)
        thumbPts=[self.hand_point(s,d*coeff,x*coeff,y*coeff) for d,x,y in [(.026,-.025,.001),(.040,-.041,.007),(.057,-.049,.016),(.077,-.053,.030),(.085,-.052,.036)]]
        def thumbWeight(v):
            t=(v-w).dot(d);q=smooth((t-.030*coeff)/(.023*coeff));r=smooth((t-.057*coeff)/(.025*coeff));return {'hand'+su:1-q,'thumb'+su+'.01':q*(1-r),'thumb'+su+'.02':q*r}
        a.sweep('sculpted offset thumb'+su,thumbPts,[(x*coeff,y*coeff) for x,y in [(.012,.014),(.012,.011),(.0108,.010),(.0084,.0094),(.004,.0055)]],self.skin,thumbWeight,'skin',sides=a.seg(17,11),rows=a.seg(22,15),axis_hint=y)
    def weld_hand(self,s):
        a=self.a;su='.L' if s>0 else '.R'
        parts=[o for o in a.meshes if o.name.endswith(su) and (o.name.startswith('continuous forearm skin') or o.name.startswith('sculpted palm') or o.name.startswith('individually sculpted finger') or o.name.startswith('sculpted offset thumb'))]
        if len(parts)!=7:raise RuntimeError('Hand geometry selection mismatch '+str(len(parts)))
        a.meshes=[o for o in a.meshes if o not in parts];bpy.ops.object.select_all(action='DESELECT')
        for o in parts:o.select_set(True)
        obj=parts[0];bpy.context.view_layer.objects.active=obj;bpy.ops.object.join()
        obj.name='manifold forearm palm and five connected digits'+su
        for mod in list(obj.modifiers):obj.modifiers.remove(mod)
        for group in list(obj.vertex_groups):obj.vertex_groups.remove(group)
        remesh=obj.modifiers.new('Connected natural finger web','REMESH');remesh.mode='VOXEL';remesh.voxel_size=.0025 if not a.mobile else .0030;remesh.use_smooth_shade=True
        bpy.ops.object.modifier_apply(modifier=remesh.name)
        smoothmod=obj.modifiers.new('Subtle anatomical skin smooth','SMOOTH');smoothmod.factor=.33;smoothmod.iterations=2;bpy.ops.object.modifier_apply(modifier=smoothmod.name)
        # Weight groups are rebuilt anatomically after joining skin surfaces,
        # including smoothly blended knuckles and finger joints.
        groups={};w,d,x,y=self.hand_basis(s);coeff=self.handCoeff
        roots=[-.027,-.009,.010,.029];lens=[.073,.083,.077,.061];names=['index','middle','ring','little']
        for v in obj.data.vertices:
            delta=v.co-w;along=delta.dot(d);side=delta.dot(x)
            if along<.018:
                mix=smooth((along+.017)/.035);weights={'forearm'+su:1-mix,'hand'+su:mix}
                if v.co.z/self.h>1.065:weights=self.arm_weight(s)(v.co)
            elif side<-.029*coeff and along>.028*coeff and along<.098*coeff:
                q=smooth((along-.026*coeff)/(.025*coeff));r=smooth((along-.052*coeff)/(.025*coeff));weights={'hand'+su:1-q,'thumb'+su+'.01':q*(1-r),'thumb'+su+'.02':q*r}
            elif along>.057*coeff:
                index=min(range(4),key=lambda j:abs(side-roots[j]*coeff));root=.068*coeff;length=lens[index]*coeff
                t=smooth((along-root-length*.37)/(length*.31));q=smooth((along-root)/(.018*coeff));n=names[index];weights={'hand'+su:1-q,n+su+'.01':q*(1-t),n+su+'.02':q*t}
            else:weights={'hand'+su:1}
            for bn,weight in weights.items():
                if weight<.0001:continue
                if bn not in groups:groups[bn]=obj.vertex_groups.new(name=bn)
                groups[bn].add([v.index],weight,'REPLACE')
        mod=obj.modifiers.new('SKIN','ARMATURE');mod.object=a.arm;mod.use_deform_preserve_volume=True
        for f in obj.data.polygons:f.use_smooth=True
        obj['vk_slot']='hands';obj.select_set(False);a.meshes.append(obj)
    def trousers(self):
        a=self.a;f=self.f
        N=a.seg(28,18);count=2*N
        waistTop=1.046 if f else 1.045;crotch=.860 if f else .855
        hipRows=[(crotch,.179 if f else .170,.107,.012),(crotch+.034,.181 if f else .173,.115,.014),(.945,.175 if f else .163,.107,.010),(.995,.141 if f else .150,.093,.006),(waistTop,.132 if f else .146,.087,.006)]
        def H(z,t,delta=0):
            rx,ry,cy=interpolate(hipRows,z);x=sin(t)*(rx+delta);y=cy-cos(t)*(ry+delta)
            # Seat fullness emphasized in rear half and front fly.
            y+=.005*max(0,-cos(t))*gauss(z,.915,.036)
            return self.P(x,y,z)
        legRows=[(.175,.162,.050,.054,.010),(.213,.159,.056,.060,.014),(.258,.154,.068,.073,.015),(.34,.144,.076,.079,.017),(.44,.134,.067,.076,.010),(.505,.126,.072,.077,-.008),(.58,.118,.081,.090,-.004),(.68,.111,.093 if f else .090,.096,.006),(.78,.101,.096 if f else .092,.098,.009),(.836,.093,.089 if f else .084,.096,.011)]
        if f:legRows[0]=(.198,.162,.048,.052,.010);legRows[1]=(.234,.159,.056,.060,.014)
        bottom=legRows[0][0];self.pantsBottom=bottom
        def L(s,z,t,delta=0):
            cx,rx,ry,cy=interpolate(legRows,z)
            # Broad soft folds in cargo cloth, not a straight tube.
            knee=(.0030+.0038*(1-max(0,cos(t))**2))*gauss(z,.48,.080)*sin(z*92+2.5*t)+.0016*gauss(z,.56,.052)*sin(z*55-5*t)
            ankle=.0048*gauss(z,bottom+.065,.065)*sin(z*87+2.4*t)+.0025*gauss(z,bottom+.112,.034)*sin(z*64-3*t)
            upper=.0023*gauss(z,.79,.06)*sin(z*78+4*t)
            wrinkle=(knee+ankle+upper)+.0014*sin(5*t+z*36)
            return self.P(s*(cx+(rx+delta+wrinkle)*sin(t)),cy-(ry+delta+wrinkle*.8)*cos(t),z)
        self.legPoint=L
        verts=[];faces=[]
        # Top-to-bottom hip rings; last ring is then split into two seamless
        # thigh loops sharing the same crotch-saddle vertex strip.
        nHip=a.seg(17,11)
        for j in range(nHip+1):
            z=lerp(waistTop,crotch,j/nHip)
            verts.extend(H(z,TAU*k/count) for k in range(count))
            if j:
                off=j*count;prev=off-count
                for k in range(count):faces.append((prev+k,prev+(k+1)%count,off+(k+1)%count,off+k))
        off=nHip*count
        inner=[]
        for j in range(1,N):
            t=j/N;p0=verts[off+N];p1=verts[off];y=lerp(p0.y,p1.y,(1-cos(pi*t))*.5);z=(crotch-.017*sin(pi*t))*self.h
            inner.append(len(verts));verts.append(Vector((0,y,z)))
        for s in (-1,1):
            outer=[off+((s*k)%count) for k in range(N+1)]
            prev=outer+inner
            nLeg=a.seg(42,28)
            for j in range(1,nLeg+1):
                z=lerp(.836,bottom,(j-1)/(nLeg-1))
                this=list(range(len(verts),len(verts)+count));verts.extend(L(s,z,TAU*k/count) for k in range(count))
                for k in range(count):faces.append((prev[k],prev[(k+1)%count],this[(k+1)%count],this[k]))
                prev=this
        a.mesh('one continuous forked cargo trouser mesh',verts,faces,self.pants,self.leg_weight,'bottoms')
        # Reinforced waistband, layered leather belt and loops.
        for u in (0.985,1.041):
            a.seam('waistband topstitch',[H(u,TAU*j/44,.0015) for j in range(45)],.0015,self.seamDark,self.leg_weight,'bottoms',rows=a.seg(75,46))
        def belt(u,v):return H(lerp(1.007,1.045,u),TAU*v,.0055)
        strap=a.grid('real leather belt',a.seg(5,3),a.seg(72,46),belt,self.belt,self.leg_weight,'bottoms',loop=True);a.solid(strap,.003)
        for u in (.12,.88):
            a.seam('belt stitched edge',[belt(u,j/42) for j in range(43)],.0007,self.beltEdge,self.leg_weight,'bottoms',rows=a.seg(65,42))
        for theta in (-2.4,-1.35,-.62,.62,1.35,2.4,pi):
            path=[H(z,theta,.012) for z in (1.002,1.009,1.035,1.050)]
            a.sweep('cargo belt loop',path,[(.0019,.0068)]*4,self.pantsLight,self.leg_weight,'bottoms',sides=8,rows=8,axis_hint=(sin(theta),-cos(theta),0))
        buckle=H(1.024,0,.012)
        points=[buckle+Vector((x,-.001,z*self.h)) for x,z in [(-.020,-.013),(.020,-.013),(.020,.013),(-.020,.013),(-.020,-.013)]]
        a.seam('rectangular antiqued belt buckle',points,.0032,self.metal,self.leg_weight,'bottoms',rows=18)
        a.seam('buckle tongue',[buckle+Vector((-.020,-.004,0)),buckle+Vector((.013,-.004,0))],.0019,self.metal,self.leg_weight,'bottoms')
        # Curved front slant entry pockets and actual back patch pockets.
        for s in (-1,1):
            pts=[H(lerp(1.0,.925,i/10),s*lerp(.37,1.22,i/10),.0028) for i in range(11)]
            a.seam('curved hand pocket opening',pts,.0026,self.pantsDark,self.leg_weight,'bottoms')
            pts=[H(lerp(.995,.918,i/10),s*lerp(.43,1.28,i/10),.0028) for i in range(11)]
            a.seam('curved hand pocket top stitch',pts,.0009,self.seamMat,self.leg_weight,'bottoms')
            def back(z,t):return H(z,pi+s*t,.0032)
            pp=[back(.965,.26),back(.965,.94),back(.886,.93),back(.865,.60),back(.884,.27)]
            a.panel('rear cargo patch pocket',pp,self.pantsLight,self.leg_weight,'bottoms',.0025)
            a.seam('rear pocket double seam',pp+[pp[0]],.00115,self.seamDark,self.leg_weight,'bottoms',rows=30)
            pp2=[back(.958,.30),back(.958,.90),back(.893,.90),back(.874,.60),back(.893,.31)]
            a.seam('rear pocket fine topstitch',pp2+[pp2[0]],.00075,self.seamMat,self.leg_weight,'bottoms',rows=28)
        a.seam('front curved fly',[H(z,-.07*gauss(z,.94,.04),.003) for z in (1.004,.99,.965,.94,.91,.889)],.0014,self.seamDark,self.leg_weight,'bottoms')
        a.seam('central rear seat seam',[H(z,pi,.0015) for z in (1.00,.966,.938,.912,crotch)],.0010,self.seamDark,self.leg_weight,'bottoms')
        for s in (-1,1):
            # Side and inside leg seams hug the continuous wrinkle surface.
            for angle in (pi*.5,pi*1.5):
                pts=[L(s,lerp(bottom+.02,.832,i/26),angle,.0015) for i in range(27)]
                a.seam('continuous outer/inner inseam',pts,.0014,self.seamDark,self.leg_weight,'bottoms',rows=a.seg(64,44))
                pts=[L(s,lerp(bottom+.025,.828,i/26),angle+.04,.0019) for i in range(27)]
                a.seam('cargo topstitch line',pts,.0009,self.seamMat,self.leg_weight,'bottoms',rows=a.seg(64,44))
            # Large expandable side pocket in folded cloth, with actual depth.
            def cargo(u,v):
                z=lerp(.617,.793,u);angle=lerp(.76,2.10,v);bulge=.009+.011*(sin(pi*u)*sin(pi*v))**.6
                return L(s,z,angle,bulge)
            pocket=a.grid('real expanded utility pocket',a.seg(18,12),a.seg(18,12),cargo,self.pantsLight,self.leg_weight,'bottoms');a.solid(pocket,.003)
            for u in (.024,.94):
                a.seam('pocket sewn edge',[cargo(u,j/14) for j in range(15)],.00155,self.seamDark,self.leg_weight,'bottoms')
            for v in (.05,.95,.29,.70):
                a.seam('pocket fold and stitch',[cargo(j/15,v) for j in range(16)],.0012,self.seamDark if v<.1 or v>.9 else self.pantsDark,self.leg_weight,'bottoms')
            def flap(u,v):
                angle=lerp(.71,2.16,v);z=lerp(.741-.008*sin(pi*v),.811,u);return L(s,z,angle,.0175+.004*sin(pi*v)*sin(pi*u))
            ff=a.grid('heavy cargo pocket flap',a.seg(8,6),a.seg(20,14),flap,self.pantsDark,self.leg_weight,'bottoms');a.solid(ff,.004)
            a.seam('cargo flap edging',[flap(.08,j/18) for j in range(19)],.0019,self.pantsLight,self.leg_weight,'bottoms')
            a.ellipsoid('cargo pocket antique stud',flap(.36,.52)+Vector((s*.003,0,0)),(.0032,.0035,.0034),self.darkMetal,self.leg_weight,'bottoms',sides=10,rings=6)
            if f:
                # A reference-inspired hanging fabric tab, small stock sample badge.
                pts=[cargo(.89,.18),cargo(.56,.13)+Vector((s*.007,0,0)),cargo(.18,.14)+Vector((s*.006,0,-.025))]
                a.sweep('utility ribbon tab',pts,[(.003,.006),(.0027,.006),(.0026,.0048)],self.beltEdge,self.leg_weight,'bottoms',axis_hint=(s,0,0),sides=8,rows=12)
            # Rounded reinforced knees, colour just a shade darker than canvas.
            def knee(u,v):
                z=.500+.078*(2*u-1)
                width=.72*(.54+.46*sin(pi*u)**.50);theta=width*(2*v-1)
                return L(s,z,theta,.0015)
            k=a.grid('curved reinforced knee shield',a.seg(16,10),a.seg(17,11),knee,self.pants if not f else self.pantsDark,self.leg_weight,'bottoms')
            a.seam('knee patch border',[knee(0,j/10) for j in range(11)]+[knee(j/10,1) for j in range(1,11)]+[knee(1,1-j/10) for j in range(1,11)]+[knee(1-j/10,0) for j in range(1,11)],.0008,self.seamDark,self.leg_weight,'bottoms',rows=a.seg(64,40))
            # Gathered cropped cuffs have separate top/low ribs and real seams.
            def cuff(u,v):
                z=lerp(bottom-.015,bottom+.036,u);t=TAU*v;p=L(s,max(bottom,z),t,.0055+.0016*sin(18*t));p.z=z*self.h
                return p
            cc=a.grid('rolled and ribbed cargo cuff',a.seg(11,8),a.seg(48,32),cuff,self.pantsDark,self.leg_weight,'bottoms',loop=True);a.solid(cc,.003)
            a.seam('cuff upper rolled lip',[cuff(.94,i/32) for i in range(33)],.0025,self.pantsLight,self.leg_weight,'bottoms')
    def shoes(self):
        a=self.a;f=self.f
        # A forefoot-shaped footprint: front longer and wider, heel rounded.
        rows=[(.0015,.063,.124,.056,-.020),(.012,.066,.130,.058,-.020),(.023,.072,.138,.061,-.022),(.043,.072,.136,.061,-.023),(.055,.066,.124,.055,-.024),(.073,.064,.119,.051,-.022),(.092,.059,.100,.049,-.018),(.112,.049,.066,.045,-.005),(.146,.038,.033,.043,.006),(.158,.032,.031,.037,.006)]
        footScale=1.05 if f else 1.13
        for s in (-1,1):
            cx=s*.162
            def shoe(z,t,offset=0):
                w,front,back,cy=interpolate(rows,z);co=cos(t);si=sin(t);w*=footScale;fr=(front if co>=0 else back)*footScale
                # broad toe-box rather than ellipsoid shoe.
                lx=(w+offset)*(1 if si>=0 else -1)*abs(si)**.85*(.90+.13*max(0,co)-.17*max(0,-co));ly=cy-(fr+offset)*co;angle=s*.105;x=cx+lx*cos(angle)-ly*sin(angle);y=lx*sin(angle)+ly*cos(angle)
                # Low-top trail trainer: preserve the thick sole but expose
                # a natural ankle instead of a high-top boot silhouette.
                zz=z if z<=.075 else .075+(z-.075)*.82
                return self.P(x,y,zz)
            bind='foot'+('.L' if s>0 else '.R')
            skinA=self.P(cx,.005,.129);skinB=self.P(cx,.011,self.pantsBottom+.020)
            a.sweep('visible ankle skin',[skinA,skinA.lerp(skinB,.55),skinB],[(.034,.033),(.032,.032),(.035,.034)],self.skin,self.leg_weight,'skin',sides=a.seg(26,17),rows=a.seg(12,8))
            # A deliberately protected, watertight, explicitly triangulated
            # sole base. Decimating the previous merged sole/tread batch
            # produced missing dark bottoms and detached tread speckles on
            # true mobile WebGL. Preserve solid continuous rubber at all LODs.
            n=42 if not a.mobile else 26 if a.lod=='mobile' else 20;zrows=[.003,.010,.023,.036];verts=[];faces=[]
            for j,z in enumerate(zrows):
                for k in range(n):
                    t=TAU*k/n;delta=.002+(.0014*sin(12*t) if j<2 else .0005*sin(12*t));verts.append(shoe(z,t,delta))
            for j in range(len(zrows)-1):
                for k in range(n):
                    i=j*n+k;q=j*n+(k+1)%n;r=(j+1)*n+(k+1)%n;t0=(j+1)*n+k;faces.extend([(i,q,r),(i,r,t0)])
            for j in (0,len(zrows)-1):
                center=sum(verts[j*n:(j+1)*n],Vector((0,0,0)))/n;ci=len(verts);verts.append(center)
                for k in range(n):faces.append((ci,j*n+k,j*n+(k+1)%n) if j==0 else (ci,j*n+(k+1)%n,j*n+k))
            a.mesh('solid continuous dark tread sole protected',verts,faces,self.outsoleBase,bind,'shoes')
            a.grid('sand sculpted midsole',a.seg(10,7),a.seg(56,34),lambda u,v:shoe(lerp(.033,.058,u),TAU*v,lerp(-.0035,.0015,smooth(u/.25))),self.sole,bind,'shoes',loop=True)
            a.grid('original structured trainer upper mesh',a.seg(27,18),a.seg(56,34),lambda u,v:shoe(lerp(.058,.158,u),TAU*v),self.upper,bind,'shoes',loop=True)
            for zz in ((.033,.050,.061) if not a.mobile else (.050,)):
                a.seam('layered sole seam',[shoe(zz,TAU*k/32,.0021) for k in range(33)],.0016,self.outsole if zz<.04 else self.upperLight,bind,'shoes')
            # Outsole tread lugs wrapped along sidewalls: chunky but smooth.
            for k in range(15 if not a.mobile else 0):
                t=TAU*k/15
                p=shoe(.025,t,.003);e=Vector((sin(t),-cos(t),0))
                a.ellipsoid('molded outsole tread block',p+e*.002,(.0073,.0085,.0084),self.outsole,bind,'shoes',sides=9,rings=6)
            # Cream toe wrap, heel panel and angular dark textile side overlays.
            def toe(u,v):
                t=lerp(-1.13,1.13,v);z=lerp(.060,.092-.010*abs(2*v-1),u);return shoe(z,t,.0026)
            a.grid('cream toe guard panel',a.seg(10,7),a.seg(25,16),toe,self.upperLight,bind,'shoes')
            a.seam('stitched toe guard edge',[toe(.98,j/18) for j in range(19)],.0011,self.upperDark,bind,'shoes')
            for side in (-1,1):
                # Actual curved parametric suede patches hug the shoe upper.
                # The previous flat nonplanar n-gons became jagged and lifted
                # triangular plates after compact LOD reduction.
                def sidepanel(u,v):
                    theta=side*lerp(1.00,2.45,v);lo=.061+.010*sin(pi*v)+.003*cos(pi*v);hi=.087+.027*gauss(v,.34,.30)-.007*v
                    return shoe(lerp(lo,hi,u),theta,.0036)
                pp=a.grid('curved stitch-bound side suede panel',a.seg(14,10),a.seg(32,21),sidepanel,self.upperDark,bind,'shoes');
                if not a.mobile:a.solid(pp,.0008)
                for u in ((.02,.98) if not a.mobile else (.98,)):a.seam('fine curved side panel seam',[sidepanel(u,i/22) for i in range(23)],.00085,self.upperLight,bind,'shoes',rows=a.seg(38,25))
                for v in ((.01,.99) if not a.mobile else ()):a.seam('side panel turned seam',[sidepanel(i/8,v) for i in range(9)],.0007,self.upperLight,bind,'shoes')
                def support(u,v):
                    theta=side*lerp(1.16,1.91,v);lo=.064+.009*sin(pi*v);hi=.081+.026*gauss(v,.64,.29);return shoe(lerp(lo,hi,u),theta,.0042)
                sp=a.grid('curved diagonal contrasting support overlay',a.seg(12,9),a.seg(24,17),support,self.upperLight,bind,'shoes');
                if not a.mobile:a.solid(sp,.0007)
                a.seam('support panel fine upper stitch',[support(.95,i/14) for i in range(15)],.00065,self.upperDark,bind,'shoes')
            def heel(u,v):
                return shoe(lerp(.066,.134,u),lerp(2.25,4.03,v),.0035)
            a.grid('stitched rear heel counter',a.seg(15,10),a.seg(26,17),heel,self.upperDark,bind,'shoes')
            a.seam('heel support edge',[heel(.91,j/19) for j in range(20)],.0013,self.upperLight,bind,'shoes')
            for m in range(2):
                p=shoe(.055+(m*.010),pi,.005)
                a.ellipsoid('rust rubber heel accent',p,(.020,.004,.0066),self.rust,bind,'shoes',sides=14,rings=7)
            # actual tongue and lace crosses across the sloping instep.
            def tongue(u,v):
                z=lerp(.085,.153,u);t=lerp(-.48,.48,v);return shoe(z,t,.004)
            tt=a.grid('padded mesh tongue',a.seg(12,9),a.seg(14,10),tongue,self.upperDark,bind,'shoes');a.solid(tt,.0016)
            for v in (.05,.95):
                a.seam('tongue lace channel trim',[tongue(j/9,v) for j in range(10)],.0020,self.upperLight,bind,'shoes')
            for j in range(5):
                u=.12+j*.15;left=tongue(u,.12)+Vector((0,-.001,.001));right=tongue(u,.88)+Vector((0,-.001,.001));left2=tongue(min(.9,u+.13),.12)+Vector((0,-.003,.003));right2=tongue(min(.9,u+.13),.88)+Vector((0,-.003,.003))
                for p in (left,right):a.ellipsoid('small lace eyelet',p,(.003,.0018,.003),self.darkMetal,bind,'shoes',sides=9,rings=5)
                for p,q in ((left,right2),(right,left2)):
                    a.sweep('criss-cross woven lace',[p,p.lerp(q,.5)+Vector((0,-.003,.002)),q],[(.0019,.0024)]*3,self.laces,bind,'shoes',sides=8,rows=7)
            patch=[tongue(.75,.28)+Vector((0,-.003,.001)),tongue(.75,.72)+Vector((0,-.003,.001)),tongue(.94,.72)+Vector((0,-.003,.001)),tongue(.94,.28)+Vector((0,-.003,.001))]
            a.panel('small rust tongue tab',patch,self.rust,bind,'shoes',.0015)
            a.seam('collar suede binding',[shoe(.154,TAU*j/30,.002) for j in range(31)],.0037,self.upperLight,bind,'shoes')
    def accessories(self):
        a=self.a
        # Flat woven lanyard ribbon wraps the neck and drapes in a clean V.
        for s in (-1,1):
            p=[self.P(s*.035,.034,1.525),self.P(s*.058,-.043,1.490),self.P(s*.081,-.086,1.43),self.P(s*.062,-.112,1.385),self.P(s*.039,-.117,1.305),self.P(s*.012,-.112,1.247),self.P(s*.005,-.112,1.237)]
            def ribbon(u,v):
                t=u*(len(p)-1);i=min(len(p)-2,int(t));f=t-i;c=p[i].lerp(p[i+1],f);d=(p[i+1]-p[i]).normalized();side=Vector((d.z,0,-d.x)).normalized();return c+(v*2-1)*.0075*side
            strip=a.grid('flat woven park collector lanyard',a.seg(30,19),a.seg(5,3),ribbon,self.lanyard,self.torso_weight,'lanyard');a.solid(strip,.0015)
            for v in (.06,.94):
                a.seam('lanyard bound blue printed edge',[ribbon(j/17,v)+Vector((0,-.001,0)) for j in range(18)],.0007,self.lanyardEdge,self.torso_weight,'lanyard')
            for j in range(5):
                pp=ribbon(.40+j*.09,.5)+Vector((0,-.0017,0))
                a.ellipsoid('tiny woven diamond motif',pp,(.0017,.0008,.0021),self.pinCream,self.torso_weight,'lanyard',sides=8,rings=4)
        p=self.P(0,-.117,1.229)
        a.seam('lanyard bronze attachment ring',[p+Vector((.005*cos(TAU*i/16),0,.008*sin(TAU*i/16))) for i in range(17)],.0016,self.gold,self.torso_weight,'lanyard')
        if self.f:
            a.ellipsoid('round collector medallion bronze',self.P(0,-.121,1.200),(.025,.004,.031*self.h),self.gold,self.torso_weight,'lanyard',sides=a.seg(35,24),rings=9)
            a.ellipsoid('blue enamel medallion',self.P(0,-.126,1.200),(.020,.002,.026*self.h),self.pinNavy,self.torso_weight,'lanyard',sides=a.seg(32,22),rings=8)
        else:
            pp=[self.P(x,-.122,z) for x,z in [(-.023,1.171),(.023,1.171),(.024,1.219),(.014,1.225),(-.014,1.225),(-.024,1.219)]]
            a.panel('rounded visitor card bronze frame',pp,self.gold,self.torso_weight,'lanyard',.0034)
            pp=[self.P(x,-.127,z) for x,z in [(-.018,1.177),(.018,1.177),(.019,1.216),(.012,1.220),(-.012,1.220),(-.019,1.216)]]
            a.panel('visitor enamel card centre',pp,self.pinNavy,self.torso_weight,'lanyard',.0016)
        # Original non-branded castle/star badge art, geometry over enamel.
        for k in (-1,0,1):
            x=.007*k;z=1.199+(.008 if k==0 else 0);
            a.panel('tiny golden castle motif',[self.P(x-.0028,-.129,z-.008),self.P(x+.0028,-.129,z-.008),self.P(x+.0028,-.129,z+.003),self.P(x,-.129,z+.008),self.P(x-.0028,-.129,z+.003)],self.pinCream,self.torso_weight,'lanyard',.0005)
        # Two/three little sample enamel keepsakes attach to actual jacket front.
        J=self.jacketPoint
        for j,(u,v,rm,pm) in enumerate([(.68,.91,.019,self.pinBlue),(.55,.895,.016,self.pinOrange),(.62,.855,.013,self.pinCream)] if not self.f else [(.70,.91,.018,self.pinBlue),(.55,.895,.016,self.pinOrange)]):
            p=J(u,v)+Vector((0,-.009,0))
            a.ellipsoid('enamel sample pin edge',p,(rm,.0031,rm),self.gold,self.torso_weight,'lanyard',sides=a.seg(25,17),rings=8)
            a.ellipsoid('glazed enamel sample pin',p+Vector((0,-.0031,0)),(rm*.84,.0019,rm*.84),pm,self.torso_weight,'lanyard',sides=a.seg(23,16),rings=7)
            rr=rm*.48;poly=[]
            for k in range(8):
                t=TAU*k/8;r=rr*(1 if k%2==0 else .37);poly.append(p+Vector((r*sin(t),-.0051,r*cos(t))))
            a.panel('handmade pin star graphic',poly,self.pinCream if pm!=self.pinCream else self.pinNavy,self.torso_weight,'lanyard',.0006)
    def build(self):
        self.make_rig();self.torso();self.arms_and_hands();self.trousers();self.shoes();self.accessories()
