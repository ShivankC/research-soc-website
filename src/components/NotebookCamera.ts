import path from '../writing-camera.json'
import { useDesk } from '../store'

// Retarget Blender's orthographic dolly to the actual sheet at this viewport size.
export function approachBook(field: HTMLElement) {
  const sheet = field.closest<HTMLElement>('.notepad-stack')
  const { activePanel, focusMode } = useDesk.getState()
  if (!sheet || activePanel || focusMode) return
  const box = sheet.getBoundingClientRect()
  const dx = document.documentElement.clientWidth / 2 - box.left - box.width / 2
  const zoom = Math.max(0,Math.min(.23, (innerWidth - 18)/box.width - 1))
  // Pivot near the top so the tabs stay available for leaving the notebook.
  const frames = path.map(([x,y,z,pitch,roll]) => {
    const arc = Math.sin(z*Math.PI)
    return {
      transformOrigin:'50% 0%',
      transform:`perspective(1800px) translate3d(${dx*x}px,${8*y}px,0) rotateX(${pitch*arc*.62}deg) rotateZ(${roll*arc*.45}deg) scale(${1+zoom*z})`
    }
  })
  const camera = sheet.animate(frames,{duration:1200,fill:'forwards'})
  sheet.classList.add('writing-closeup')
  if (box.top < 0 || box.top > innerHeight*.3)
    window.scrollBy({top:box.top-58,behavior:'smooth'})
  return () => {
    sheet.classList.remove('writing-closeup')
    const through = Math.floor((camera.effect?.getComputedTiming().progress ?? 0)*(frames.length-1))
    camera.cancel()
    // Settle back onto the desk when leaving the editor.
    if (sheet.isConnected && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      sheet.animate(frames.slice(0,through+1).reverse(),{duration:470})
    }
  }
}
