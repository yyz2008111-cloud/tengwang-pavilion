import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'

const presets=[
 [[-53,30,-127],[0,26,0],33],
 [[0,28.5,-130],[0,28.5,0],33],
 [[-29,80,-69],[0,50,0],36],
 [[-22.08,20.54,-18.95],[-18.65,21.42,-15.42],23],
 [[-15.05,20.8,-19.93],[-13.71,21.54,-15.17],23],
 [[-22.906,21.785,10.32],[-17,21.785,10.32],23],
 [[-23.4,16.2,-37.2],[-14.3,18.6,-13],35],
 [[0,8,-92],[0,7,-27],41]
]
const moods=[
 [0x538abc,0xe0ebeb,0xa59f99,0xfff7e9,1.82,0xfff1d5,2.55,[-60,96,-62]],
 [0x58608c,0xffdbaf,0xcbad8b,0xffdbc0,1.49,0xffad5e,3.9,[-90,39,-56]],
 [0x071126,0x213150,0x454860,0x95adf2,.7,0xffbf6d,1.92,[55,78,-35]]
]
const V=T.Vector3
export function exhibition(host,events){
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'})
 const canvas=renderer.domElement
 host.prepend(canvas)
 canvas.setAttribute('aria-label','滕王阁三维模型，拖动旋转，滚轮缩放')
 canvas.tabIndex=0
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(33,1,.1,1050)
 const orbit=new OrbitControls(camera,canvas)
 orbit.enableDamping=true
 orbit.dampingFactor=.09
 orbit.maxDistance=335
 orbit.minDistance=1.2
 orbit.maxPolarAngle=Math.PI*.62
 orbit.autoRotateSpeed=.75
 orbit.zoomSpeed=.85
 const touch=matchMedia('(pointer:coarse)').matches
 renderer.setPixelRatio(Math.min(devicePixelRatio,touch?1.4:1.8))
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFShadowMap
 renderer.shadowMap.autoUpdate=false
 const hemi=new T.HemisphereLight(),sun=new T.DirectionalLight()
 sun.castShadow=true
 sun.shadow.mapSize.setScalar(touch?1024:2048)
 Object.assign(sun.shadow.camera,{left:-85,right:85,top:75,bottom:-75,near:.5,far:270})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.normalBias=.052
 sun.shadow.bias=-.00032
 scene.add(sun,hemi)
 const lamps=[]
 for(const x of [-18,18]) for(const z of [-29,29]){
   const l=new T.PointLight(0xffad55,0,86,2)
   l.position.set(x,26,z)
   lamps.push(l);scene.add(l)
 }
 const ground=new T.Mesh(new T.CircleGeometry(440,128),new T.MeshStandardMaterial({roughness:1}))
 ground.rotation.x=-Math.PI/2
 ground.position.y=-.04
 ground.receiveShadow=true
 scene.add(ground)
 // 只让接近地面的视角看到铺地方格。
 const tiles=new T.GridHelper(480,240,0x626661,0x565952)
 tiles.material.transparent=true
 tiles.material.opacity=.1
 tiles.position.y=-.028
 scene.add(tiles)
 const sky=new T.Mesh(new T.SphereGeometry(620,40,24),new T.ShaderMaterial({
   side:T.BackSide,depthWrite:false,uniforms:{high:{value:new T.Color()},low:{value:new T.Color()}},
   vertexShader:'varying vec3 ray; void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
   fragmentShader:`varying vec3 ray;uniform vec3 high,low;
    void main(){
      vec3 r=normalize(ray);
      float t=smoothstep(0.0,.35,max(0.0,r.y));
      gl_FragColor=vec4(mix(low,high,t),1.0);
      #include <colorspace_fragment>
    }`}))
 scene.add(sky)
 let live=true,walk=false,model,raf=0,prev=0,moving=false,current=0,down=null,look=null,yaw=0,pitch=0,dirty=true
 const keys=new Set()
 const pointer=new T.Vector2(),ray=new T.Raycaster(),forward=new V(),right=new V(),delta=new V()
 const signal=new AbortController()
 function listen(target,type,fn){target.addEventListener(type,fn,{signal:signal.signal})}
 const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
 const release=o=>{o.traverse(m=>{
   m.geometry?.dispose()
   if(m.material){
     for(const v of Object.values(m.material))if(v?.isTexture)v.dispose()
     m.material.dispose()
   }
 })}
 loader.load('./model/pavilion.glb',g=>{
   if(!live){release(g.scene);return}
   model=g.scene
   model.traverse(m=>{
     if(!m.isMesh)return
     m.castShadow=m.receiveShadow=true
     if(m.material.map)m.material.map.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy())
   })
   scene.add(model)
   renderer.shadowMap.needsUpdate=true
   redraw();events.ready()
 },p=>{if(live&&p.total)events.progress(Math.round(100*p.loaded/p.total))},e=>{if(live)events.fail(e)})
 listen(canvas,'webglcontextlost',e=>{e.preventDefault();events.fail(new Error('WebGL 上下文中断'))})
 function redraw(){
   dirty=true
   if(live&&!raf)raf=requestAnimationFrame(tick)
 }
 function light(index){
   const [high,low,base,ambient,power,tint,watt,pos]=moods[index]
   sky.material.uniforms.high.value.set(high)
   sky.material.uniforms.low.value.set(low)
   scene.fog=new T.Fog(low,258,435)
   hemi.color.set(ambient)
   hemi.groundColor.set(index===2?0xc19488:0xd2c6b6)
   hemi.intensity=power
   ground.material.color.set(base)
   sun.color.set(tint);sun.intensity=watt;sun.position.fromArray(pos)
   lamps.forEach(l=>l.intensity=index===2?705:0)
   renderer.shadowMap.needsUpdate=true;redraw()
 }
 function resize(){
   const w=host.clientWidth,h=host.clientHeight
   if(!w||!h)return
   camera.aspect=w/h
   renderer.setSize(w,h,false)
   const bh=camera.aspect<.9?(current===0||current===1?1.56:1.37):.98
   camera.fov=walk?69:presets[current][2]*bh
   camera.updateProjectionMatrix()
   redraw()
 }
 const ro=new ResizeObserver(resize);ro.observe(host)
 function view(i){
   current=i
   keys.clear()
   orbit.enabled=true
   orbit.autoRotate=false
   orbit.enableDamping=false
   orbit.update()
   orbit.enableDamping=true
   const [pos,target]=presets[i]
   camera.position.fromArray(pos)
   orbit.target.fromArray(target)
   if(i<3&&camera.aspect<.9)camera.position.sub(orbit.target).multiplyScalar(Math.min(1.65,.66/camera.aspect)).add(orbit.target)
   orbit.minDistance=i<3?26:1.2
   orbit.maxDistance=i<3?360:175
   orbit.update();resize()
 }
 function first(enable){
   walk=enable
   keys.clear();look=null;down=null
   if(!walk){view(current);return}
   orbit.enabled=false
   orbit.autoRotate=false
   camera.position.set(-12,1.7,-82)
   yaw=.14;pitch=.29
   camera.rotation.set(pitch,Math.PI+yaw,0,'YXZ')
   resize()
 }
 function travel(seconds){
    forward.set(Math.sin(yaw),0,Math.cos(yaw))
    right.set(-forward.z,0,forward.x)
    delta.copy(forward).multiplyScalar(+keys.has('w')-Number(keys.has('s')))
    delta.addScaledVector(right,+keys.has('d')-Number(keys.has('a')))
    delta.normalize().multiplyScalar(seconds*(keys.has('shift')?15:7))
    const p=camera.position
    const allowed=(x,z)=>Math.abs(x)<141&&Math.abs(z)<144&&
      (Math.abs(x)>80||z>37||z< -33&& (Math.abs(x)>15||z< -53))
    if(allowed(p.x+delta.x,p.z))p.x+=delta.x
    if(allowed(p.x,p.z+delta.z))p.z+=delta.z
 }
 function tick(t){
   raf=0
   if(!live||document.hidden)return
   const seconds=Math.max(0,Math.min(.05,(t-prev)/1000));prev=t
   if(walk&&keys.size){travel(seconds);dirty=true}
   moving=!walk&&orbit.update(seconds)
   if(!walk&&camera.position.y<.45){camera.position.y=.45;dirty=true}
   if(moving||dirty){
      sky.position.copy(camera.position)
      renderer.render(scene,camera);dirty=false
   }
   if((moving||keys.size||orbit.autoRotate)&&!raf)raf=requestAnimationFrame(tick)
 }
 orbit.addEventListener('change',redraw)
 listen(document,'visibilitychange',()=>{keys.clear();redraw()})
 listen(window,'blur',()=>keys.clear())
 const direction=k=>({arrowup:'w',arrowdown:'s',arrowleft:'a',arrowright:'d'})[k]||k
 listen(window,'keydown',e=>{
  if(!walk||document.querySelector('dialog[open]')||e.ctrlKey||e.altKey||e.metaKey)return
  const k=direction(e.key.toLowerCase())
  if(['w','a','s','d','shift'].includes(k)){keys.add(k);e.preventDefault();redraw()}
 })
 listen(window,'keyup',e=>keys.delete(direction(e.key.toLowerCase())))
 listen(canvas,'pointerdown',e=>{
   if(walk){look=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)}
   else if(!e.isPrimary)down=null
   else down=[e.clientX,e.clientY]
 })
 listen(canvas,'pointermove',e=>{
   if(!look||!walk)return
   yaw-=(e.clientX-look[0])*.004
   pitch=T.MathUtils.clamp(pitch-(e.clientY-look[1])*.004,-1.3,1.4)
   look=[e.clientX,e.clientY];camera.rotation.set(pitch,Math.PI+yaw,0,'YXZ');redraw()
 })
 listen(canvas,'pointercancel',()=>{look=null;down=null})
 listen(canvas,'pointerup',e=>{
   look=null
   if(walk||!model||!down||Math.hypot(down[0]-e.clientX,down[1]-e.clientY)>5)return
   down=null
   const box=canvas.getBoundingClientRect()
   pointer.set((e.clientX-box.left)/box.width*2-1,1-2*(e.clientY-box.top)/box.height)
   ray.setFromCamera(pointer,camera)
   const hit=ray.intersectObject(model,true)[0]
   if(!hit){events.pick(null);return}
   const {x,y,z}=hit.point
   const name=hit.object.material.name
   const index=y<12?7:/瓦|Roof|Tile|Ridge|Glaze/i.test(name)||y>51?2:
    /paint|gilt|彩画/i.test(name)?5:y>20&&y<23.5?Math.abs(x)>16?3:4:y<20?6:1
   events.pick(index)
 })
 light(0);resize();view(0)
 return {
   light,view,first,
   rotate(flag){orbit.autoRotate=flag;redraw()},
   zoom(factor){camera.position.sub(orbit.target).multiplyScalar(factor).add(orbit.target);orbit.update();redraw()},
   key(k,press){if(press)keys.add(k);else keys.delete(k);redraw()},
   dispose(){live=false;signal.abort();ro.disconnect();cancelAnimationFrame(raf);orbit.removeEventListener('change',redraw);orbit.dispose();release(scene);sun.shadow.dispose();renderer.dispose();canvas.remove()}
 }
}
