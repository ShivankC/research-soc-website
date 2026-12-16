// A short brass tap, uneven runner friction, then the resonant wooden stop.
export function drawerSound(context:AudioContext, closing:boolean) {
  const rate=context.sampleRate
  const stop=closing ? .4 : .71
  const buffer=context.createBuffer(1, Math.ceil((stop+.42)*rate),rate)
  const out=buffer.getChannelData(0)
  const tau=Math.PI*2
  let grain=0,low=0
  for(let i=0;i<stop*rate;i++){
    const t=i/rate, u=t/stop
    const speed=Math.sin(Math.PI*u)**1.3
    const distance=u-Math.sin(tau*u)/tau
    const roughness=.74+.18*Math.sin(83*distance)+.08*Math.sin(247*distance)
    grain+=((Math.random()*2-1)-grain)*(1-Math.exp(-tau*(470+1450*speed)/rate))
    low+=(grain-low)*(1-Math.exp(-tau*165/rate))
    out[i]=speed*roughness*((grain-low)*.36+.025*Math.sin(tau*(119*t+13*distance)))
  }
  function knock(at:number,level:number,brass=false){
    const modes=brass ? [937,1610,2580,3950] : [88,156,247,436]
    const offset=Math.round(at*rate)
    for(let i=offset;i<out.length;i++){
      const t=(i-offset)/rate
      let value=(Math.random()*2-1)*Math.exp(-230*t)*.54
      for(let j=0;j<modes.length;j++){
        value+=Math.sin(tau*modes[j]*t)*Math.exp(-(19+j*12)*t)/(1+j)
      }
      out[i]+=level*value
    }
  }
  knock(.006,.078,true)
  knock(.034,.09)
  knock(stop*.33,.043)
  knock(stop*.69,.038)
  knock(stop,closing ? .38 : .22)
  knock(stop+.026,.056,true)
  knock(stop+.07,closing ? .066 : .04)
  const source=context.createBufferSource()
  source.buffer=buffer
  source.playbackRate.value=.985+Math.random()*.03
  source.connect(context.destination)
  source.start()
  return source
}
