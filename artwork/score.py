"""Run python3 artwork/score.py from the repo root with ffmpeg installed."""
from array import array
from math import sin,cos,exp,pi,tanh
from random import Random
from subprocess import run

rate=44100
n=rate*9
mix=[array('f',[0])*n for _ in range(2)]
rng=Random(2026)
tau=2*pi

def voice(start,length,pan,fn):
    offset=int(start*rate)
    left,right=cos((pan+1)*pi/4),sin((pan+1)*pi/4)
    for i in range(min(int(length*rate),n-offset)):
        t=i/rate
        v=fn(t)*min(1,(length-t)*10)
        mix[0][offset+i]+=v*left
        mix[1][offset+i]+=v*right

def chime(start,f,vol,pan,decay):
    def bell(t):
        a=t*tau*f
        return vol*(1-exp(-t*190))*exp(-t*decay)*(sin(a)+.32*sin(2.004*a)+.13*sin(4.17*a)*exp(-5*t))
    voice(start,3.6,pan,bell)

def air(start,duration,pan,gain,cut):
    low=slow=0
    def wind(t):
        nonlocal low,slow
        low+=(rng.uniform(-1,1)-low)*cut
        slow+=(low-slow)*cut*.28
        return (low-slow)*gain*sin(pi*t/duration)**2
    voice(start,duration,pan,wind)

# Bowed D and A, a widening rush of air and glass overtones.
for i,f in enumerate([73.416,110,146.83,220,277.18,329.63]):
    voice(0,7.9,(-1)**i*.38,lambda t: .066/(1+i*.22)*min(1,t/.83)*exp(-max(0,t-3.48)*.66)*
          (sin(tau*f*t)+.52*sin(tau*(f+.44)*t))*(.68+.32*sin(t*.92-1.44)))
for i,f in enumerate([587.33,880,1108.73,1318.51,1760]):
    chime(.38+i*.51,f,.042,(-1)**i*.64,2.3)
    air(i*.46,1.54,(-1)**i*.73,.23,.055+i*.013)
air(2.52,.97,0,.33,.24)
# The nib seats, then a warm chord rings out over the pen strokes.
voice(3.43,1.25,0,lambda t:.39*exp(-t*5.4)*sin(tau*(54*t+2.9*(1-exp(-t*41)))))
air(3.422,.044,0,.45,.94)
for i,f in enumerate([293.66,440,587.33,739.99,1174.66]):
    chime(3.437+i*.021,f,.105/(1+.32*i),(-1)**i*.27,1.22)
for i in range(19):
    air(4.03+i*.116,.08+rng.random()*.12,i/25-.35,.043,.74)
air(6.64,1.05,-.48,.28,.105)
air(6.88,.78,.4,.19,.3)
chime(7.38,880,.048,-.36,3.6)
# Three downstrokes and a lighter feather return, mirrored in stereo.
for beat in range(3):
    t=beat*2.93/(3*.87)
    for side in [-1,1]:
        air(t+.03,.5,side*.75,.37,.085)
        air(t+.13,.29,side*.65,.15,.24)
        air(t+.58,.32,side*.56,.14,.15)
# Four separate nib contacts as the date is written.
for digit in range(4):
    t=(.45+digit*.435)/.87
    pan=(digit-1.5)*.22
    air(t,.054,pan,.096,.82)
    air(t,.24,pan,.065,.74)
    air(t+.18,.21,pan,.059,.65)
# Short stereo reflections.
for channel,signal in enumerate(mix):
    for delay,gain in [(.081,.2),(.138,.17),(.243,.13)]:
        d=int(rate*(delay+.009*channel))
        for i in range(d,n):
            signal[i]+=signal[i-d]*gain
samples=array('h',(int(29000*tanh(v*1.5)*min(1,(n-i)/rate)) for i,pair in enumerate(zip(*mix)) for v in pair))
run(['ffmpeg','-loglevel','error','-y','-f','s16le','-ar',str(rate),'-ac','2','-i','-','-b:a','160k','public/assets/assembly.mp3'],input=samples.tobytes(),check=True)
