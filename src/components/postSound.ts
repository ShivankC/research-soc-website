type Cue = 'paper' | 'fold' | 'wax' | 'stamp' | 'lift' | 'break' | 'flight'

export function postSound(cue:Cue) {
  document.dispatchEvent(new CustomEvent('paper-post',{detail:cue}))
}

// Fibre friction, short liquid impacts, and the brass and wood modes of the stamp.
export function playPost(context:AudioContext, cue:Cue) {
  const duration = {paper:.63,fold:.46,wax:.2,stamp:.58,lift:.35,break:.31,flight:2.35}[cue]
  const rate=context.sampleRate
  const buffer=context.createBuffer(1,Math.ceil(rate*duration),rate)
  const samples=buffer.getChannelData(0)
  const tau=2*Math.PI
  let smooth=0,low=0
  for(let i=0;i<samples.length;i++){
    const t=i/rate, u=t/duration
    const white=Math.random()*2-1
    smooth+=(white-smooth)*.36
    low+=(smooth-low)*.12
    const friction=(smooth-low)*(.65+.25*Math.sin(t*61)+.1*Math.cos(t*175))
    let v=0
    switch(cue){
      case 'paper':
      case 'fold':
        v=friction*.29*Math.sin(Math.PI*u)**1.5
        if(cue==='fold' && u>.72){
          const hit=t-duration*.72
          v+=(white*.22+Math.sin(tau*183*hit)*.16)*Math.exp(-55*hit)
        }
        break
      case 'flight': {
        const gust=Math.exp(-((t-.27)**2)/.035)+1.6*Math.exp(-((t-1.45)**2)/.18)
        v=(low*.44+friction*.09)*gust
        for(const [at,hz] of [[.8,1319],[1.19,1976],[1.47,2637],[1.68,3951]]){
          const a=t-at
          if(a>0)v+=.034*Math.sin(tau*hz*a)*Math.exp(-6*a)*Math.min(1,a*100)
        }
        break
      }
      case 'wax':
        v=.19*Math.sin(tau*(230*t+1600*t*t))*Math.exp(-36*t)+low*.4*Math.exp(-24*t)
        break
      case 'stamp':
        v=white*.42*Math.exp(-170*t)
        for(const hz of [92,147,264,1130,1895]){
          v+=Math.sin(tau*hz*t)*(hz>500?.043:.21)*Math.exp(-(hz>500?10:28)*t)
        }
        break
      case 'lift':
        v=.18*Math.sin(tau*(320*t-760*t*t))*Math.exp(-34*t)+friction*.12*Math.sin(Math.PI*u)
        break
      case 'break':
        for(const at of [0,.033,.091,.115]){
          const age=t-at
          if(age>=0)v+=(white*.2+Math.sin(tau*710*age)*.12)*Math.exp(-115*age)
        }
    }
    samples[i]=v*Math.min(1,(1-u)*12)
  }
  const node=context.createBufferSource()
  node.buffer=buffer
  node.connect(context.destination)
  node.start()
}
