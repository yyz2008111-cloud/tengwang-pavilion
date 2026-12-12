import React,{useEffect,useRef,useState} from 'react'
import {Sun,Moon,Sunset,RotateCcw,Footprints,Orbit,Plus,Minus,ChevronUp,ChevronDown,ChevronLeft,ChevronRight,X,ArrowRight,BookOpen} from 'lucide-react'
import {shots,photo} from './shots'
import {exhibition} from './scene'
import './tour.css'

export default function Tour({shot,go}){
 const viewport=useRef(),api=useRef()
 const [ready,loaded]=useState(false),[fail,error]=useState(false),[progress,update]=useState(0)
 const [time,lighting]=useState(0),[auto,rotating]=useState(false),[walk,walking]=useState(false)
 const [pick,select]=useState(null),[attempt,retry]=useState(0)
 useEffect(()=>{
   function problem(e){console.warn('三维展示不可用',e.message);error(true)}
   try{
    api.current=exhibition(viewport.current,{ready:()=>loaded(true),progress:update,fail:problem,pick:select})
   }catch(e){problem(e)}
   return ()=>api.current?.dispose()
 },[attempt])
 useEffect(()=>{
   api.current?.first(false);api.current?.view(shot.index)
   api.current?.light(time);walking(false);rotating(false);select(null)
 },[shot,attempt])
 useEffect(()=>{
   const handler=e=>{
    if(e.key!=='Escape'||document.querySelector('dialog[open]'))return
    if(pick!==null)select(null)
    else if(walk)walkMode()
    else go('home',shot.index)
   }
   window.addEventListener('keydown',handler);return ()=>window.removeEventListener('keydown',handler)
 },[shot,walk,pick])
 function walkMode(){api.current.first(!walk);walking(!walk);rotating(false);select(null)}
 function reset(i){
   if(walk){walking(false);api.current.first(false)}
   rotating(false);select(null)
   if(i===shot.index)api.current.view(i)
   else go('tour',i,true)
 }
 return <section className="tour">
  <div className="viewport" ref={viewport}/>
  {(!ready||fail)?<div className="loading">
    <img className="backdrop" src={photo(shot)} alt=""/>
    {fail?<><h2>三维场景加载失败</h2><p>请检查网络，或用支持 WebGL 2 的浏览器打开。</p><div className="actions"><button className="primary" onClick={()=>{loaded(false);error(false);update(0);retry(attempt+1)}}>重新加载</button><button onClick={()=>go('gallery',shot.index)}>查看高清图鉴</button></div></>:
      <><img className="loading-logo" src="./pavilion.svg" alt=""/><p>{progress===100?'正在准备场景':'正在加载滕王阁　'+progress+'%'}</p><progress value={progress} max="100"/></>}
  </div>:<>
   <div className="lightset glass">{[[Sun,'日光'],[Sunset,'黄昏'],[Moon,'夜景']].map(([Icon,t],i)=><button key={t} aria-pressed={i===time} onClick={()=>{lighting(i);api.current.light(i)}}><Icon/>{t}</button>)}</div>
   <div className="tourtools glass">
    {!walk&&<><button title="放大" onClick={()=>api.current.zoom(.8)}><Plus/></button><button title="缩小" onClick={()=>api.current.zoom(1.25)}><Minus/></button>
    <button title="自动环绕" aria-pressed={auto} onClick={()=>{api.current.rotate(!auto);rotating(!auto)}}><Orbit/></button></>}
    <button title="重置视角" onClick={()=>reset(0)}><RotateCcw/></button>
    <button title="查看图鉴" onClick={()=>go('gallery',shot.index)}><BookOpen/></button>
   </div>
   <button className="walkmode glass" aria-pressed={walk} onClick={walkMode}><Footprints/>{walk?'退出步行':'第一人称'}</button>
   {walk?<div className="dpad">{[[ChevronUp,'w','前进'],[ChevronLeft,'a','向左'],[ChevronDown,'s','后退'],[ChevronRight,'d','向右']].map(([Icon,k,label])=>
    <button key={k} title={label} className="glass" onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);api.current.key(k,true)}} onLostPointerCapture={()=>api.current.key(k,false)} onPointerUp={()=>api.current.key(k,false)}><Icon/></button>)}</div>:
   <div className="locations glass">{shots.map(s=><button key={s.id} aria-pressed={shot===s} onClick={()=>reset(s.index)}>{s.index?s.label:'全景'}</button>)}</div>}
   {pick!==null&&<aside className="pick glass"><button className="icon" title="关闭介绍" onClick={()=>select(null)}><X/></button>
     <img src={photo(shots[pick],'thumb')} alt=""/><h2>{shots[pick].label}</h2><p>{shots[pick].detail}</p>
     <button className="textLink" onClick={()=>go('gallery',pick)}>查看高清图鉴<ArrowRight/></button>
   </aside>}
   <small className="guide">{walk?'拖动环顾 · 方向键或 WASD 在阁外行走':'拖动旋转 · 滚轮或双指缩放 · 点选建筑看细节'}</small>
  </>}
 </section>
}
