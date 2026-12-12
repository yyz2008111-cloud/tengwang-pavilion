import React,{useEffect,useState,useRef,lazy,Suspense} from 'react'
import {createRoot} from 'react-dom/client'
import {ArrowRight,ChevronLeft,ChevronRight,Box,BookOpen,Share2,X,Scan,Minus,Plus,MoveHorizontal,Copy,Check,VolumeX,Volume2,RotateCcw,Info,Maximize,Minimize} from 'lucide-react'
import {shots,photo,number,historySource} from './shots'
import './style.css'

const Tour=lazy(()=>import('./Tour'))
const names={home:'序厅',tour:'三维漫游',gallery:'建筑图鉴'}
const parse=()=>{
 const [page,id]=location.hash.slice(1).split('/')
 return {page:Object.hasOwn(names,page)?page:'home',index:Math.max(0,shots.findIndex(x=>x.id===id))}
}
const path=(page,i)=>'#'+page+'/'+shots[i].id

function Sound(){
 const [on,toggle]=useState(false)
 const audio=useRef()
 useEffect(()=>()=>{audio.current?.close()},[])
 useEffect(()=>{
   if(!on)return
   const a=audio.current
   const out=a.createGain()
   out.gain.value=.18
   out.connect(a.destination)
   const notes=[62,69,71,76,74,null,69,66,64,null,59,62,66,69,71,null,74,76,81,78,76,null,71,69,66,64,62,null]
   let index=0
   function play(){
     if(document.hidden)return
     const i=index++%notes.length
     const tone=(note,level,delay)=>{
       const start=a.currentTime+delay
       for(const [k,v] of [[1,1],[2,.3],[3,.11],[4,.042]]){
         const osc=a.createOscillator(),envelope=a.createGain()
         osc.frequency.value=440*2**((note-69)/12)*k
         envelope.gain.setValueAtTime(0,start)
         envelope.gain.linearRampToValueAtTime(level*v,start+.017)
         envelope.gain.exponentialRampToValueAtTime(.0001,start+4/Math.sqrt(k))
         osc.connect(envelope).connect(out);osc.start(start);osc.stop(start+4.1)
       }
     }
     if(i%4===0)tone([38,43,47,45,38,43,45][i/4],.32,0)
     if(notes[i])tone(notes[i],.29,.12)
   }
   play()
   const timer=setInterval(play,800)
   return ()=>{clearInterval(timer);out.disconnect()}
 },[on])
 return <button className="icon" title={on?'关闭音乐':'开启音乐'} aria-pressed={on} onClick={()=>{
  if(!audio.current)audio.current=new AudioContext()
  audio.current.resume();toggle(!on)
 }}>{on?<Volume2/>:<VolumeX/>}</button>
}
function Share({close}){
 const url=location.href
 const [qr,setQR]=useState('')
 const [status,setStatus]=useState('')
 const input=useRef(null),dialog=useRef(null)
 useEffect(()=>{
   dialog.current.showModal()
   import('qrcode').then(q=>q.default.toDataURL(url,{margin:2,width:360,color:{dark:'#102d2e',light:'#fffaf1'}})).then(setQR)
 },[])
 return <dialog ref={dialog} className="share" onCancel={close} onClick={e=>{if(e.target===dialog.current)close()}}>
  <div><button className="icon" onClick={close} title="关闭"><X/></button>
   <h2>分享此景</h2><p>用微信扫一扫，在手机上打开</p>
   {qr&&<img src={qr} alt="当前展馆链接二维码"/>}
   <div className="copy"><input ref={input} readOnly aria-label="页面链接" value={url}/><button onClick={async()=>{
     try{await navigator.clipboard.writeText(url);setStatus('链接已复制')}catch{input.current.select();setStatus('请长按或按 Ctrl+C 复制链接')}
   }} title="复制链接">{status==='链接已复制'?<Check/>:<Copy/>}</button></div>
   <small role="status">{status}</small>
   {navigator.share&&<button className="primary" onClick={()=>navigator.share({title:document.title,url}).catch(()=>{})}>系统分享<Share2 size={16}/></button>}
  </div>
 </dialog>
}
function Header({page,index,go}){
 const [share,setShare]=useState(false)
 return <header><a className="logo" href="#home/overview" onClick={e=>{e.preventDefault();go('home',0)}}><img src="./pavilion.svg" alt=""/><strong>滕王阁</strong><span>数字展馆</span></a>
 <nav>{Object.entries(names).map(([k,v])=><a key={k} href={path(k,index)} aria-current={page===k?'page':undefined} onClick={e=>{e.preventDefault();go(k,k==='home'?0:index)}}>{v}</a>)}</nav>
 <div className="tools"><Sound/><button title="分享" className="icon" onClick={()=>setShare(true)}><Share2/></button></div>
 {share&&<Share close={()=>setShare(false)}/>}</header>
}
function Strip({shot,select}){
 const list=useRef(null)
 useEffect(()=>{
   const b=list.current.children[shot.index]
   list.current.scrollTo({left:b.offsetLeft-list.current.clientWidth/2+b.offsetWidth/2,behavior:'smooth'})
 },[shot])
 return <div className="strip">
  <div className="pager">
   <button title="上一景" className="ring" onClick={()=>select(shot.index-1)}><ChevronLeft/></button>
   <span>{number(shot.index+1)} <i/> <small>08</small></span>
   <button title="下一景" className="ring" onClick={()=>select(shot.index+1)}><ChevronRight/></button>
  </div>
  <div className="rail" ref={list}>{shots.map(s=><button aria-label={s.label} aria-pressed={shot===s} key={s.id} onClick={()=>select(s.index)}><img src={photo(s,'thumb')} alt=""/><span>{s.label}</span></button>)}</div>
 </div>
}
function Home({shot,go}){
 const first=!shot.index
 const src=photo(shot)
 return <section className="home">
   <div className="art" key={shot.id}>
    <div className="wash" style={{backgroundImage:'url('+src+')'}}/>
    <img fetchPriority="high" className="facade" src={src} alt={'滕王阁 · '+shot.label}/>
    <div className="shade"/>
    {first&&<svg className="birds" viewBox="0 0 164 76" aria-hidden="true"><path id="wing" d="M0 0q15 1 22 10Q32 5 44 9q-14-1-23 6Q14 6 0 0Z"/><use href="#wing" transform="translate(61 25) scale(.67) rotate(-14)"/><use href="#wing" transform="translate(96 8) scale(.47) rotate(-28)"/><use href="#wing" transform="translate(130 34) scale(.38) rotate(-20)"/></svg>}
   </div>
   <div className="intro" key={'text'+shot.id}>
     <div className="eyebrow"><b/> {first?'江西 · 南昌':'建筑图鉴　/　'+number(shot.index+1)}</div>
     <div className="title"><h1 className={shot.title.length>3?'compact':''}>{shot.title}</h1>{first&&<span className="seal">豫章</span>}</div>
     {first?<p className="verse">落霞与孤鹜齐飞，秋水共长天一色。</p>:<p className="summary">{shot.detail}</p>}
     <div className="actions">
      <button className="primary" onClick={()=>go(first?'tour':'gallery',shot.index)}>{first?<Box/>:<Scan/>}{first?'进入三维漫游':'查看高清大图'}<ArrowRight/></button>
      <button className="secondary" onClick={()=>go(first?'gallery':'tour',shot.index)}>{first?<BookOpen/>:<Box/>}{first?'浏览图鉴':'三维定位'}</button>
     </div>
   </div>
   <button className="expand ring" title="放大查看" onClick={()=>go('gallery',shot.index)}><Maximize size={17}/></button>
   <Strip shot={shot} select={i=>go('home',i,true)}/>
 </section>
}

function Gallery({shot,go}){
 const [mode,setMode]=useState('hd'),[full,expand]=useState(false),[info,setInfo]=useState(false)
 const [zoom,setZoom]=useState(1),[pan,move]=useState([0,0]),[cut,split]=useState(44),[bad,failed]=useState(false)
 const container=useRef(),drag=useRef(new Map()),last=useRef(null)
 function reset(){setZoom(1);move([0,0]);split(44);last.current=null;drag.current.clear()}
 useEffect(()=>{reset();failed(false);if(!shot.late&&mode==='late')setMode('hd')},[shot,mode,full])
 const changeZoom=z=>{setZoom(Math.min(5,Math.max(1,z)));if(z<=1)move([0,0])}
 useEffect(()=>{
  const handler=e=>{if(e.key==='Escape'&&!document.querySelector('dialog[open]'))full?expand(false):go('home',shot.index)}
  window.addEventListener('keydown',handler);return()=>window.removeEventListener('keydown',handler)
 },[full,shot])
 const compare=mode==='early',current=mode==='late'&&shot.late?'late':'hd'
 const adjust=e=>{
   const positions=drag.current
   if(!positions.has(e.pointerId))return
   const prev=positions.get(e.pointerId)
   positions.set(e.pointerId,[e.clientX,e.clientY])
   if(positions.size===2){
    const [a,b]=[...positions.values()]
    const distance=Math.hypot(a[0]-b[0],a[1]-b[1])
    if(last.current)changeZoom(zoom*distance/last.current)
    last.current=distance
   }else if(zoom>1){
     const rect=container.current.getBoundingClientRect()
     move(pan.map((p,i)=>{
       const limit=(zoom-1)*(i?rect.height:rect.width)*.5
       return Math.max(-limit,Math.min(limit,p+[e.clientX,e.clientY][i]-prev[i]))
     }))
   }
 }
 const release=e=>{drag.current.delete(e.pointerId);last.current=null}
 return <section className={'gallery '+(full?'full':'')}>
  <div className="exhibit">
   <div className="frame" ref={container} onWheel={e=>changeZoom(zoom-e.deltaY*.0025)}
    onPointerDown={e=>{if(e.target.tagName==='INPUT')return;e.currentTarget.setPointerCapture(e.pointerId);drag.current.set(e.pointerId,[e.clientX,e.clientY])}}
    onPointerMove={adjust} onPointerCancel={release} onPointerUp={release} onDoubleClick={()=>changeZoom(zoom===1?2:1)}>
    <div className="print" style={{'--split':cut+'%','--scale':zoom,'--left':pan[0]+'px','--top':pan[1]+'px'}}>
     <img className="plate" src={photo(shot)} alt=""/>
     <img className="plate" key={shot.id+current} src={photo(shot,current)} alt={shot.label} onError={()=>failed(true)}/>
     {compare&&<><div className="clip"><img className="plate" src={photo(shot,'early')} alt="原材质"/></div>
     <span className="split"><MoveHorizontal/></span><span className="tag old">原材质</span><span className="tag new">写实材质</span>
     <input type="range" min="0" max="100" value={cut} onChange={e=>split(+e.target.value)} aria-label="对照分界线"/></>}
    </div>
    {bad&&<span className="tag old">高清图加载失败，已保留预览</span>}
   </div>
   <div className="lens">{[[-.5,Minus,'缩小'],[.5,Plus,'放大'],[0,RotateCcw,'重置缩放'],[null,full?Minimize:Maximize,full?'退出全屏':'全屏看图']].map(([v,Icon,label])=><button key={label} title={label} onClick={()=>v===null?expand(!full):v?changeZoom(zoom+v):reset()}><Icon/></button>)}</div>
   <div className="details"><span className="eyebrow"><b/> 第 {number(shot.index+1)} 景</span>
    <h2>{shot.label}<button className="mobileInfo" title="图鉴说明" aria-expanded={info} onClick={()=>setInfo(!info)}><Info/></button></h2>
    <p className={info?'show':''}>{shot.detail}{!shot.index&&<a href={historySource} target="_blank" rel="noreferrer">南昌市政府 · 阁史</a>}</p>
    <div className="tabs">{[['hd','日光'],...(shot.late?[['late','暖光']]:[]),['early','材质对照']].map(([id,text])=><button key={id} aria-pressed={mode===id} onClick={()=>setMode(id)}>{text}</button>)}</div>
    <button className="textLink" onClick={()=>go('tour',shot.index)}><Box/> 在三维中查看 <ArrowRight/></button>
   </div>
  </div>
  {!full&&<Strip shot={shot} select={i=>{setInfo(false);go('gallery',i,true)}}/>}
 </section>
}

function App(){
 const [view,update]=useState(parse)
 const {page,index}=view
 function go(next,i,replace=false){
   i=(i+shots.length)%shots.length
   const hash=path(next,i)
   if(location.hash!==hash)history[replace?'replaceState':'pushState'](null,'',hash)
   update({page:next,index:i})
 }
 useEffect(()=>{const pop=()=>update(parse());window.addEventListener('hashchange',pop);return()=>window.removeEventListener('hashchange',pop)},[])
 useEffect(()=>{
   document.title=(page==='home'&&index===0?'滕王阁':shots[index].label+' · '+names[page])+' | 滕王阁数字展馆'
   const key=e=>{
    if(page==='tour'||e.target.tagName==='INPUT'||document.querySelector('dialog[open]'))return
    if(['ArrowLeft','ArrowRight'].includes(e.key))go(page,index+(e.key==='ArrowLeft'?-1:1),true)
   }
   window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)
 },[page,index])
 const props={shot:shots[index],go}
 return <main className={'site '+page+'-page'}><Header {...view} go={go}/>
   {page==='home'?<Home {...props}/>:page==='gallery'?<Gallery {...props}/>:<Suspense fallback={<div className="loading">正在打开三维展厅…</div>}><Tour {...props}/></Suspense>}
 </main>
}
createRoot(document.getElementById('root')).render(<App/>)
