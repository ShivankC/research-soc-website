import {
  AmbientLight, BufferAttribute, BufferGeometry, CanvasTexture, DirectionalLight,
  DoubleSide, DynamicDrawUsage, InstancedMesh, Mesh, MeshBasicMaterial, MeshPhongMaterial, Object3D,
  PerspectiveCamera, PlaneGeometry, Scene, SRGBColorSpace, WebGLRenderer,
} from 'three'

type Flight = {sheet:HTMLElement; source:DOMRect; returning:boolean; duration:number}
const eventName='desk-flight'

// The texture stays attached to the paper coordinates while the cover bends.
function binding(host:HTMLElement,grain:HTMLImageElement,seal:HTMLImageElement) {
  const canvas=document.createElement('canvas')
  const w=canvas.width=1024
  const h=canvas.height=Math.round(w*host.clientHeight/host.clientWidth)
  const ctx=canvas.getContext('2d')!
  ctx.fillStyle=getComputedStyle(host).getPropertyValue('--folder-color').trim() || '#571427'
  ctx.fillRect(0,0,w,h)
  if(grain.naturalWidth){
    ctx.globalCompositeOperation='soft-light'
    ctx.fillStyle=ctx.createPattern(grain,'repeat')!
    ctx.fillRect(0,0,w,h)
    ctx.globalCompositeOperation='source-over'
  }
  const foil=ctx.createLinearGradient(0,0,w,h)
  for(const [i,c] of ['#986131','#ffe8a0','#b07835','#fff2c4','#c58d4a'].entries()) foil.addColorStop(i/4,c)
  ctx.strokeStyle=ctx.fillStyle=foil
  for(const inset of [20,34,41]){
    ctx.lineWidth=inset===34?3:1.6
    ctx.setLineDash(inset===20?[6,5]:[])
    ctx.strokeRect(inset,inset,w-2*inset,h-2*inset)
  }
  const r=Math.min(106,h*.15)
  ctx.translate(w/2,h*.4)
  for (const radius of [r+6,r+14]) {
    ctx.beginPath();ctx.arc(0,0,radius,0,Math.PI*2);ctx.stroke()
  }
  if(seal.naturalWidth){
    ctx.save();ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.clip()
    ctx.drawImage(seal,-r,-r,r*2,r*2);ctx.restore()
  }
  ctx.textAlign='center'
  ctx.font='bold 62px Georgia,serif'
  ctx.fillText(host.querySelector('h2')?.textContent || '',0,h*.30,w*.82)
  ctx.font='24px Georgia,serif'
  ctx.fillText('G I I S    R E S E A R C H    S O C I E T Y',0,h*.40)
  const map=new CanvasTexture(canvas)
  map.colorSpace=SRGBColorSpace
  return map
}

export function installScene(){
  const canvas=document.createElement('canvas')
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'})
  if(!gl) return
  const renderer=new WebGLRenderer({canvas,context:gl,alpha:true})
  canvas.className='desk-flight'
  canvas.setAttribute('aria-hidden','true')
  const grain=new Image(),seal=new Image()
  grain.src='/assets/leather.webp'
  seal.src='/assets/society-seal.jpg'
  const camera=new PerspectiveCamera(32,1,.1,8000)
  const scene=new Scene()
  const sun=new DirectionalLight(0xffedcf,1.8)
  sun.position.set(-1,2,4)
  scene.add(sun,new AmbientLight(0xfff2e7,1.62))
  const rows=44,cols=20
  const leather=new MeshPhongMaterial({side:DoubleSide,shininess:26,specular:0x44301a})
  const cover=new Mesh(new PlaneGeometry(1,1,cols,rows),leather)
  cover.frustumCulled=false
  const pos=cover.geometry.attributes.position as BufferAttribute
  pos.setUsage(DynamicDrawUsage)
  const flake=new BufferGeometry()
  flake.setAttribute('position',new BufferAttribute(new Float32Array([0,1,0,-.5,0,0,0,-1,0,.5,0,0]),3))
  flake.setIndex([0,1,2,0,2,3])
  const gold=new MeshPhongMaterial({side:DoubleSide,color:0xffc464,specular:0xfff1b3,shininess:15,transparent:true,depthWrite:false})
  const flecks=new InstancedMesh(flake,gold,54)
  flecks.frustumCulled=false
  const point=new Object3D()
  // A tapered strip follows the leading edge of the turn. Its width is
  // defined in world units so it softens as it falls away from the camera.
  const thread=new Mesh(new PlaneGeometry(1,1,48,1),new MeshBasicMaterial({
    color:0xffde90,side:DoubleSide,transparent:true,depthWrite:false
  }))
  thread.frustumCulled=false
  const edge=thread.geometry.attributes.position
  scene.add(cover,flecks,thread)
  let frame=0
  let hinge:HTMLElement|null=null
  let progress=0
  function clear(){
    cancelAnimationFrame(frame)
    canvas.remove()
    hinge?.classList.remove('mesh-active')
    hinge=null
    leather.map?.dispose()
    leather.map=null
  }
  function run(event:Event){
    if(renderer.getContext().isContextLost()) return
    const {sheet,source,returning,duration}=(event as CustomEvent<Flight>).detail
    const mount=sheet.querySelector<HTMLElement>('.cover-hinge')
    const start=mount && hinge===mount ? progress : returning?1:0
    clear()
    if(returning && !mount) return
    hinge=mount
    const page=sheet.matches('.paper-reading,.month-leaf')
    const dialog=sheet.closest('dialog')
    const host=mount || dialog || document.body
    const fixed=!mount && !dialog
    const w=fixed?innerWidth:host.clientWidth,h=fixed?innerHeight:host.clientHeight
    if(!w || !h) return
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.5,(mount?1350:1080)/Math.max(w,h)))
    renderer.setSize(w,h,false)
    camera.aspect=w/h
    camera.position.z=h/(2*Math.tan(camera.fov*Math.PI/360))
    camera.updateProjectionMatrix()
    canvas.style.position=fixed?'fixed':'absolute'
    host.append(canvas)
    cover.visible=!!mount
    thread.visible=!mount && !sheet.matches('.casebook')
    sun.position.x=-1
    if(mount){
      leather.map=binding(sheet,grain,seal)
      leather.needsUpdate=true
    }
    const dir=source.x+source.width/2>innerWidth/2 ? 1:-1
    const originX=fixed||dialog?.matches('.catalogue-dialog,.yearbook-dialog') ? source.x+source.width/2-w/2 : dir*w*.37
    const originY=fixed||dialog?.matches('.catalogue-dialog,.yearbook-dialog') ? h/2-source.y-source.height/2 : -h*.28
    const dest=sheet.getBoundingClientRect()
    const endX=fixed?dest.left+dest.width/2-w/2:0
    const endY=fixed?h/2-dest.top-dest.height/2:0
    const span=Math.min(w,h)
    const travel=mount ? 1560 : page ? duration*1.12 : Math.max(870,duration*1.42)
    let time=performance.now()
    function render(now:number){
      if(!host.isConnected || (dialog && !dialog.open) || renderer.getContext().isContextLost()){clear();return}
      const t=Math.min(1,Math.max(0,now-time)/(returning?duration*.9:travel))
      if(mount){
        const u=returning?t:Math.max(0,Math.min(1,(t-.4)/.54))
        progress=start+((returning?0:1)-start)*u*u*(3-2*u)
        // Integrate the tangent along each column so the leather can't stretch.
        for(let i=0;i<=cols;i++){
          let y=-h/2,z=0
          const x=i/cols-.5
          for(let j=rows;j>=0;j--){
            pos.setXYZ(j*(cols+1)+i,x*w,y,z)
            const a=progress*1.81+Math.sin(progress*Math.PI)*(.62*(.5-j/rows)+x*.37)
            y+=Math.cos(a)*h/rows
            z+=Math.sin(a)*h/rows*.52
          }
        }
        pos.needsUpdate=true
        cover.geometry.computeVertexNormals()
        sun.position.x=-2+progress*5
      }
      if(thread.visible){
        const head=Math.min(1,t*1.5),tail=Math.max(0,(t-.26)/.74)
        for(let i=0;i<=48;i++){
          const f=tail+(head-tail)*i/48
          const wave=Math.sin(f*Math.PI)
          const x=originX*(1-f)+endX*f-dir*wave*span*.08
          const y=originY*(1-f)+endY*f+span*.23*wave
          const half=Math.sin(i*Math.PI/48)*1.45
          edge.setXYZ(i,x,y+half,wave*span*.07)
          edge.setXYZ(i+49,x,y-half,wave*span*.07)
        }
        edge.needsUpdate=true
        thread.material.opacity=Math.sin(Math.PI*t)*(page ? .44 : .8)
      }
      gold.opacity=Math.sin(Math.PI*t)*(page ? .61 : .96)
      for(let i=0;i<flecks.count;i++){
        const seed=i*2.39996
        const f=Math.max(0,Math.min(1,(t-(i%7)*.021)*1.22))
        const arc=Math.sin(f*Math.PI)
        const spread=(.3+(i%9)/12)*Math.min(w,h)*arc
        point.position.set(
          originX*(1-f)+endX*f+spread*.42*Math.cos(seed),
          originY*(1-f)+endY*f+spread*(.32+.29*Math.sin(seed))-f*f*h*.18,
          arc*(.08+.08*Math.cos(i))*h)
        point.rotation.set(seed+f*4,seed*.5+f*5,f*3+seed)
        point.scale.setScalar(arc*(2.1+i%5*.78))
        point.updateMatrix()
        flecks.setMatrixAt(i,point.matrix)
      }
      flecks.instanceMatrix.needsUpdate=true
      renderer.render(scene,camera)
      mount?.classList.add('mesh-active')
      if(t<1) frame=requestAnimationFrame(render)
      else clear()
    }
    // Start both the cover and the CSS lift after the first shader compilation.
    render(time)
    time=performance.now()
  }
  window.addEventListener(eventName,run)
  canvas.addEventListener('webglcontextlost',clear)
  return ()=>{
    window.removeEventListener(eventName,run)
    canvas.removeEventListener('webglcontextlost',clear)
    clear()
    thread.geometry.dispose();thread.material.dispose()
    cover.geometry.dispose();leather.dispose();flake.dispose();gold.dispose();flecks.dispose();renderer.dispose()
  }
}
