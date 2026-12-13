import { memo } from 'react'
import { OrthographicCamera, Vector3 } from 'three'
import { motion, useReducedMotion } from 'motion/react'

// Project a terrain mesh as engraved contours. Opaque fills occlude the
// lines behind the ridges without a second WebGL canvas on small devices.
function terrain(month: number) {
  const camera = new OrthographicCamera(-180,180,70,-70,.1,900)
  camera.position.set(0,96,340)
  camera.lookAt(0,0,0)
  camera.updateMatrixWorld()
  const point = new Vector3()
  const phase = month * .72
  return Array.from({ length: 46 }, (_, row) => {
    const z = row * 4 - 90
    let path = ''
    for (let x = -180; x <= 180; x += 2) {
      const distance = (cx: number, cz: number, size: number) =>
        Math.exp(-((x-cx)**2 + (z-cz)**2) / (size*size))
      const height = 51 * distance(86+22*Math.sin(phase), -20, 52)
        + 34 * distance(152, 19, 63) + 31 * distance(-114, 21, 72)
        + 5 * Math.sin(x*.062+z*.04+phase) + 2 * Math.sin(x*.16-z*.077)
        + Math.sin(x*.47+z*.1) - 31
      point.set(x,height,z).project(camera)
      path += (path ? 'L' : 'M') + (point.x*180+180).toFixed(1) + ' ' + (70-point.y*70).toFixed(1)
    }
    return path + 'V145H0Z'
  })
}

export default memo(function RangePlate({month}: {month: number}) {
  const reduced = useReducedMotion()
  return <svg className="range-plate" aria-hidden="true" viewBox="0 0 360 126" preserveAspectRatio="xMidYMax slice">
    <rect width="360" height="126" fill="#f4e5c6"/>
    <motion.circle cy="51" r="31" fill="#b4532e" animate={{cx: 265+23*Math.cos(month*.72)}} initial={false} transition={{duration:reduced ? 0 : .75}} />
    <g stroke="#5c412b" strokeWidth=".85" fill="#f4e5c6">
      {terrain(month).map((d,i)=><path d={d} key={i}/>)}
    </g>
  </svg>
})
