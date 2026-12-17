import { playPost } from './postSound'
import { drawerSound } from './drawerSound'
import { SpeakerHighIcon } from '@phosphor-icons/react/dist/csr/SpeakerHigh'
import { SpeakerSlashIcon } from '@phosphor-icons/react/dist/csr/SpeakerSlash'
import { useEffect, useRef, useState } from 'react'
import * as Toggle from '@radix-ui/react-toggle'
import { Tool } from './DeskTools'

// Shape a short burst of filtered noise into paper rustle or nib friction.
function play(context: AudioContext, writing: boolean, rub = false) {
  const duration = rub ? .18 : writing ? .085 + Math.random()*.078 : .32
  const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * duration), context.sampleRate)
  const samples = buffer.getChannelData(0)
  for (let i = 0; i < samples.length; i++) {
    const phase = i / samples.length
    const grain = .5 + .5 * Math.sin(phase * (rub ? 17 : writing ? 12 : 36))
    samples[i] = (Math.random() * 2 - 1) * (.5 + grain) * Math.sin(Math.PI * phase)
  }
  const noise = context.createBufferSource()
  noise.buffer = buffer
  const filter = context.createBiquadFilter()
  filter.type = 'bandpass'
  const now = context.currentTime
  filter.frequency.setValueAtTime(rub ? 950 : writing ? 2700 + Math.random()*1600 : 950, now)
  filter.frequency.exponentialRampToValueAtTime(rub ? 520 : writing ? 1250 + Math.random()*1400 : 3700, now + duration)
  const gain = context.createGain()
  gain.gain.value = rub ? .105 : writing ? .053 : .095
  noise.connect(filter).connect(gain).connect(context.destination)
  noise.start()
}

export function DeskSound() {
  const audio = useRef<AudioContext | null>(null)
  const explicitlyMuted = useRef(false)
  const [enabled, setEnabled] = useState(false)
  useEffect(() => {
    let lastStroke = 0
    let slide:AudioBufferSourceNode | undefined
    function getAudio(){
      if(explicitlyMuted.current || !window.AudioContext)return
      if(!audio.current){
        audio.current=new AudioContext()
        setEnabled(true)
      }
      void audio.current.resume()
      return audio.current
    }
    function onPost(event:Event){
      const ctx=getAudio()
      if(ctx)playPost(ctx,(event as CustomEvent).detail)
    }
    function onSlide(event:Event){
      const ctx=getAudio()
      if(!ctx)return
      slide?.stop()
      slide=drawerSound(ctx,(event as CustomEvent).detail.close)
    }
    document.addEventListener('paper-post',onPost)
    document.addEventListener('drawer-slide',onSlide)
    function sound(event: Event) {
      if (!(event.target instanceof Element)) return
      if(event.target.closest('.catalogue-cover,.catalogue-close,.drawer-lip'))return
      const notebook = event.target.matches('#notes-field,.journal-title')
      if (event.type === 'input' && notebook && !audio.current && !explicitlyMuted.current && window.AudioContext) {
        audio.current = new AudioContext()
        void audio.current.resume()
        setEnabled(true)
      }
      const context = audio.current
      if (!context) return
      if (event.type === 'input') {
        if ((!notebook && !event.target.matches('textarea')) || event.timeStamp - lastStroke < 52) return
        lastStroke = event.timeStamp
        play(context, true, event instanceof InputEvent && event.inputType.startsWith("delete"))
      } else if (event.target.closest('.desk-stage button, .focus-toggle')) {
        play(context, false)
      }
    }
    document.addEventListener('click', sound, true)
    document.addEventListener('input', sound)
    return () => {
      document.removeEventListener('paper-post',onPost)
      document.removeEventListener('drawer-slide',onSlide)
      document.removeEventListener('click', sound, true)
      document.removeEventListener('input', sound)
      void audio.current?.close()
      audio.current = null
    }
  }, [])

  function toggle() {
    if (audio.current) {
      void audio.current.close()
      audio.current = null
    } else {
      audio.current = new AudioContext()
      void audio.current.resume()
      play(audio.current, false)
    }
    explicitlyMuted.current = !audio.current
    setEnabled(Boolean(audio.current))
  }

  if (!window.AudioContext) return null
  return (
    <Tool hint={enabled ? 'Mute desk sounds' : 'Enable desk sounds'}>
      <Toggle.Root className="quiet-button sound-toggle" aria-label="Desk sounds" pressed={enabled} onPressedChange={toggle}>
        {enabled ? <SpeakerHighIcon size={21} weight="duotone" /> : <SpeakerSlashIcon size={21} weight="duotone" />}
      </Toggle.Root>
    </Tool>
  )
}
