import { SpeakerHighIcon } from '@phosphor-icons/react/dist/csr/SpeakerHigh'
import { SpeakerSlashIcon } from '@phosphor-icons/react/dist/csr/SpeakerSlash'
import { useEffect, useRef, useState } from 'react'
import * as Toggle from '@radix-ui/react-toggle'
import { Tool } from './DeskTools'

// Shape a short burst of filtered noise into paper rustle or nib friction.
function play(context: AudioContext, writing: boolean) {
  const duration = writing ? .055 : .32
  const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * duration), context.sampleRate)
  const samples = buffer.getChannelData(0)
  for (let i = 0; i < samples.length; i++) {
    const phase = i / samples.length
    const grain = .5 + .5 * Math.sin(phase * (writing ? 15 : 36))
    samples[i] = (Math.random() * 2 - 1) * (.5 + grain) * Math.sin(Math.PI * phase)
  }
  const noise = context.createBufferSource()
  noise.buffer = buffer
  const filter = context.createBiquadFilter()
  filter.type = 'bandpass'
  const now = context.currentTime
  filter.frequency.setValueAtTime(writing ? 3800 : 950, now)
  filter.frequency.exponentialRampToValueAtTime(writing ? 2300 : 3700, now + duration)
  const gain = context.createGain()
  gain.gain.value = writing ? .045 : .095
  noise.connect(filter).connect(gain).connect(context.destination)
  noise.start()
}

export function DeskSound() {
  const audio = useRef<AudioContext | null>(null)
  const [enabled, setEnabled] = useState(false)
  useEffect(() => {
    let lastStroke = 0
    function sound(event: Event) {
      const context = audio.current
      if (!context || !(event.target instanceof Element)) return
      if (event.type === 'input') {
        if (!event.target.matches('textarea') || event.timeStamp - lastStroke < 65) return
        lastStroke = event.timeStamp
        play(context, true)
      } else if (event.target.closest('.desk-stage button, .focus-toggle')) {
        play(context, false)
      }
    }
    document.addEventListener('click', sound, true)
    document.addEventListener('input', sound)
    return () => {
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
