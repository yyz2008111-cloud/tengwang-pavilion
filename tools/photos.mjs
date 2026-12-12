import sharp from 'sharp'
import {mkdir, stat} from 'node:fs/promises'
import {resolve} from 'node:path'
const source=process.argv[2]
if(!source)throw Error('请指定 v7.7 的 renders 目录')
const shots=['overview','east','roof','corner','bay','gilt','window','stone']
const out=resolve("public/photos")
await mkdir(out,{recursive:true})
const collage=[]
for (const [idx,key] of shots.entries()){
 const original=resolve(source,'final',key+'.png')
 const layers=[['thumb',360,83],['view',1650,87],['hd',3600,90]]
 for (const [kind,width,quality] of layers) {
 const img=sharp(original).resize(width).webp({quality,effort:4})
 await img.toFile(out+'/'+key+'-'+kind+'.webp')
 }
 await sharp(resolve(source,'before',key+'.png')).resize(1600).webp({quality:85}).toFile(out+'/'+key+'-early.webp')
 if(['overview','window','roof','bay'].includes(key)){
 await sharp(resolve(source,'late',key+'.png')).resize(1920).webp({quality:88}).toFile(out+'/'+key+'-late.webp')
 }
 console.log(key,(await stat(out+'/'+key+'-view.webp')).size)
 collage.push({input:out+'/'+key+'-thumb.webp',left:idx%3*360,top:Math.floor(idx/3)*270})
}
collage.push({input:await sharp(out+'/overview-late.webp').resize(360).toBuffer(),left:720,top:540})
await sharp({create:{width:1080,height:810,channels:3,background:'black'}}).composite(collage).png().toFile('qa/sheet.png')
