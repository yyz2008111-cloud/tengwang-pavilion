export const shots = [
  ['overview','阁影临江','滕王阁','唐永徽四年（653 年），滕王李元婴在洪州建阁。王勃的一篇《滕王阁序》，让赣江边的楼阁名传千载。如今的主阁于 1989 年落成。'],
  ['east','东立面','东立面','沿台阶中轴向上看，门洞、匾额与屋脊排成一线。层层屋檐向两边舒展，朱红栏杆把立面分出清晰的层次。'],
  ['roof','琉璃瓦','琉璃瓦','瓦垄从屋脊一路延伸到檐口，随屋面起伏。换到暖光，顺着亮边可以看清每一排瓦的弧度。'],
  ['corner','转角斗拱','转角斗拱','两面屋檐在角柱上相遇。顺着彩绘构件往上看，层层挑出的斗拱把视线引向飞檐。'],
  ['bay','补间铺作','补间铺作','两根柱子之间的这组斗拱，称为补间铺作。横枋上的卷草纹从构件后穿过，前后遮挡露出一段段蓝底金线。'],
  ['gilt','贴金彩画','贴金彩画','花心两侧的枝蔓向外卷起，金线勾出花瓣和叶缘。放大画面，看深蓝底色如何衬出花心的细线。'],
  ['window','朱漆廊柱','朱漆廊柱','廊柱迎光的一侧有一道细长的亮边。往里看，木格窗藏在深檐下，往外看，绿瓦下的柱列伸向转角。'],
  ['stone','白石台基','白石台基','台阶在中轴两侧展开，白石栏板沿着坡度逐级抬高。顺着中央石面看上去，正好是主阁门前的一片檐影。']
].map(([id,label,title,detail],index)=>({id,label,title,detail,index,late:['overview','roof','bay','window'].includes(id)}))
export const photo=(shot,mode='view')=>'./photos/'+shot.id+'-'+mode+'.webp'
export const number=v=>String(v).padStart(2,'0')
export const historySource='https://www.nc.gov.cn/ncszf/rwfg/202505/caef4edf190a44099b002d0891a3d0f8.shtml'
