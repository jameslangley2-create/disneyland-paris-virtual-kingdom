"""Original 24-bar score for Virtual Kingdom's whimsical fortune-teller shop.
No source recordings, sampled music, or outside melodies. Deterministic additive
synthesis and circular room reverb. Run with Python 3 + NumPy, SciPy + ffmpeg.
"""
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
import subprocess
from pathlib import Path

SR=44100
BEAT=2/3   # 90 bpm, three beats in a bar
N=round(24*3*BEAT*SR)
rng=np.random.default_rng(281226)
mix=np.zeros((N,2),dtype=np.float64)
NOTE={'C':0,'C#':1,'D':2,'D#':3,'E':4,'F':5,'F#':6,'G':7,'G#':8,'A':9,'Bb':10,'B':11}
def midi(name):
    return 12*(int(name[-1])+1)+NOTE[name[:-1]]
def freq(n): return 440*2**((midi(n)-69)/12)
def env(t,atk,dec,tail):
    return (1-np.exp(-t/atk))*np.exp(-t/dec)*np.clip((t[-1]-t)/tail,0,1)
def synth(note,dur,kind):
    f=freq(note); t=np.arange(max(2,round(dur*SR)))/SR
    p=2*np.pi*f*t
    if kind=='celesta':
        # Quiet, warm bell/piano hybrid: tuned fundamental, short overtones, body.
        v=(np.sin(p)*.76 + .24*np.sin(2.002*p)*np.exp(-t/.43)
           + .13*np.sin(3.006*p)*np.exp(-t/.15)+.09*np.sin(4.11*p)*np.exp(-t/.085)
           + .11*np.sin(.998*p+.7))*env(t,.008,.39,.11)
    elif kind=='harp':
        v=(.75*np.sin(p)+ .25*np.sin(2.002*p)*np.exp(-t/.22)
           + .12*np.sin(3.001*p)*np.exp(-t/.14)+.08*np.sin(4.005*p)*np.exp(-t/.095))*env(t,.009,.26,.08)
    elif kind=='bass':
        v=(.82*np.sin(p)+.35*np.sin(2*p)*np.exp(-t/.21)+.09*np.sin(3*p)*np.exp(-t/.16)
           +.035*np.sin(4*p)*np.exp(-t/.09))*env(t,.017,.54,.10)
    elif kind=='woodwind':
        # Breath and smooth odd harmonics, sparse legato countermelody.
        vib=.015*np.sin(2*np.pi*4.8*t)*(1-np.exp(-t/.35))
        v=(.77*np.sin(p+vib)+.19*np.sin(3*p+vib)*.95+.038*np.sin(5*p+vib))*env(t,.10,3.5,.22)
        v+=.014*sosfilt(butter(2,1700,fs=SR,output='sos'),rng.normal(size=len(t)))*env(t,.12,3,.15)
    else: raise ValueError(kind)
    return v
def play(note,beat,dur,kind,amp,pan):
    # Slight deterministic touch variation; notes and ambience wrap exactly.
    offset=round((beat*BEAT+rng.uniform(-.009,.009))*SR)
    mono=synth(note,dur*BEAT,kind)*amp*rng.uniform(.93,1.07)
    ix=(np.arange(len(mono))+offset)%N
    left=np.cos((pan+1)*np.pi/4);right=np.sin((pan+1)*np.pi/4)
    np.add.at(mix[:,0],ix,mono*left);np.add.at(mix[:,1],ix,mono*right)

# Bass, three-note parlor accompaniment, in E minor with small major turns.
# Each bar's pitches and melody are individually authored; no reference score.
chords=[
 ('E2',['G3','B3','F#4']),('D#2',['A3','B3','F#4']),('G2',['B3','D4','E4']),('F#2',['A3','D4','F#4']),
 ('C3',['G3','B3','E4']),('A2',['E3','C4','F#4']),('F#2',['A3','C4','E4']),('B2',['A3','D#4','F#4']),
 ('E2',['G3','B3','E4']),('G#2',['B3','D4','E4']),('A2',['G3','C4','E4']),('D3',['A3','C4','F#4']),
 ('G2',['B3','D4','G4']),('C#3',['G3','Bb3','E4']),('C3',['G3','B3','E4']),('B2',['A3','D#4','F#4']),
 ('E2',['G3','B3','F#4']),('G2',['B3','D4','E4']),('A2',['G3','C4','E4']),('B2',['A3','D#4','F#4']),
 ('C3',['G3','B3','E4']),('A2',['G3','C4','E4']),('B2',['A3','D#4','F#4']),('E2',['G3','B3','F#4'])
]
melody=[
 [(0,'B4',.45),(.5,'F#5',.7),(1.5,'G5',.43),(2,'E5',.67)],
 [(0,'D#5',.78),(1.25,'B4',.32),(1.75,'A4',.45),(2.5,'F#5',.32)],
 [(0,'E5',.68),(1,'B5',.37),(1.5,'A5',.47),(2.25,'G5',.63)],
 [(0,'F#5',1.2),(1.75,'A4',.72)],
 [(0,'G4',.44),(.5,'E5',.48),(1,'F#5',.34),(1.5,'B4',.8),(2.5,'G4',.35)],
 [(0,'C5',.70),(1,'A4',.49),(1.5,'F#5',1.05)],
 [(0,'E5',.42),(.5,'C5',.45),(1.25,'A4',.8),(2.2,'C5',.57)],
 [(0,'D#5',.9),(1.5,'F#5',.45),(2,'B4',.62)],
 [(0,'E5',.95),(1.2,'G5',.56),(2,'B5',.62)],
 [(0,'G#5',.60),(1,'E5',.81),(2.2,'D5',.48)],
 [(0,'C5',.45),(.5,'E5',.65),(1.5,'G5',.47),(2.15,'A5',.76)],
 [(0,'F#5',.88),(1.5,'E5',.7),(2.5,'C5',.35)],
 [(0,'D5',.85),(1,'B4',.47),(1.5,'G5',1.1)],
 [(0,'E5',.58),(.8,'Bb4',.4),(1.4,'C#5',.9),(2.5,'G5',.33)],
 [(0,'G5',.48),(.5,'E5',.48),(1,'B4',.78),(2.1,'E5',.66)],
 [(0,'D#5',1.2),(1.6,'A4',.46),(2.15,'B4',.64)],
 [(0,'B4',.43),(.5,'F#5',.68),(1.5,'G5',.4),(2,'E5',.66)],
 [(0,'B5',.55),(.8,'A5',.39),(1.4,'G5',.71),(2.5,'E5',.34)],
 [(0,'C5',.6),(1,'A4',.41),(1.5,'C6',.52),(2.2,'B5',.65)],
 [(0,'A5',.4),(.5,'F#5',.7),(1.65,'D#5',1.1)],
 [(0,'E5',.68),(1,'G5',.42),(1.5,'B5',.7),(2.5,'G5',.33)],
 [(0,'A5',.50),(.75,'E5',.8),(1.8,'C5',.52),(2.5,'A4',.33)],
 [(0,'F#5',.63),(.85,'D#5',.62),(1.7,'B4',.83)],
 [(0,'E5',1.05),(1.4,'G4',.56),(2.12,'F#4',.60)]
]
# Sparse reed melody replies, an independently authored countermelody.
reeds={2:[(.2,'D4',1.7),(2,'E4',.85)],3:[(0,'F#4',1.45),(1.6,'A4',1.2)],
 6:[(.3,'C4',1.8)],7:[(0,'B3',1.8),(2,'D#4',.8)],
 10:[(.1,'E4',1.55),(1.85,'C4',.9)],11:[(0,'D4',1.7)],
 12:[(.1,'B4',1.25),(1.5,'D5',1.3)],13:[(0,'G4',1.55)],
 14:[(.2,'E4',1.4),(1.75,'G4',.9)],15:[(0,'F#4',1.75)],
 18:[(.25,'E4',1.3),(1.6,'G4',1.2)],19:[(0,'F#4',1.4),(1.65,'A4',1.15)],
 22:[(0,'D#4',1.8)],23:[(0,'E4',1.65)]}
for i,(bass,ch) in enumerate(chords):
    b=i*3
    play(bass,b,1.48,'bass',.195,-.10)
    if i%4 in [1,3]: play(bass,b+2.28,.64,'bass',.065,-.10)
    # Delicate offbeat plucked pattern, alternating voicings.
    for j,t in enumerate((1,1.12,1.26)):
        play(ch[j],b+t,1.25,'harp',(.066,.054,.048)[j],-.40+.36*j)
    for j,t in enumerate((2,2.09,2.18)):
        k=(j+1)%3
        play(ch[k],b+t,.82,'harp',(.053,.045,.038)[j],-.35+.31*j)
    for j,(off,n,d) in enumerate(melody[i]):
        play(n,b+off,max(d, .60)+.38,'celesta',.24 if j==0 else .205,.14)
        if (i in (8,12,16,20)) and j==0:
            # A tiny bell-like upper glimmer on four phrase starts.
            octave=n[:-1]+str(int(n[-1])+1)
            play(octave,b+off+.05,.85,'celesta',.037,.43)
    for off,n,d in reeds.get(i,[]):
        play(n,b+off,d+.22,'woodwind',.070,-.27)
# Circular stereo reflections: seamless room tail travels through loop boundary.
# Delays ring out over roughly 1.15 seconds and are intentionally unobtrusive.
dry=mix.copy()
for seconds,gain,cross in [(.034,.10,.3),(.073,.085,.34),(.118,.075,.55),(.174,.060,.5),(.239,.046,.55),(.333,.039,.62),(.467,.027,.65),(.611,.017,.72),(.837,.011,.7),(1.11,.006,.8)]:
    d=round(seconds*SR)
    mix+=gain*np.roll(dry*(1-cross)+dry[:,::-1]*cross,d,axis=0)
# Remove DC and gently control dynamic peaks. Preserve ample game ambience headroom.
mix-=mix.mean(axis=0)
rms=np.sqrt(np.mean(mix**2))
mix*=.098/rms   # about -20 dBFS RMS
mix=np.tanh(mix*1.15)/1.15
mix*=min(1,.66/np.max(np.abs(mix)))
# A 6ms near-silent seam taper prevents encoder/player click if seeking through loop.
n=int(SR*.006);mix[:n]*=np.linspace(0,1,n)[:,None];mix[-n:]*=np.linspace(1,0,n)[:,None]
tmp=Path('/tmp/vk-emporium-original.wav')
wavfile.write(tmp,SR,np.int16(np.clip(mix,-1,1)*32767))
target=Path(__file__).with_name('emporium-original-loop.mp3')
subprocess.run(['ffmpeg','-loglevel','error','-y','-i',str(tmp),'-map_metadata','-1','-c:a','libmp3lame','-b:a','96k',str(target)],check=True)
tmp.unlink()
print(f'{target}: {N/SR:.1f}s / {target.stat().st_size:,} bytes; original score')
