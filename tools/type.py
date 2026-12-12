"""从本项目安装的 OFL 字体中提取展馆所需的中文字形。"""
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont
from shutil import copyfile
import re

out = Path("public/fonts")
out.mkdir(parents=True,exist_ok=True)
text = ''.join(p.read_text(encoding="utf8") for p in Path("src").glob("*") if p.suffix in (".js",".jsx"))
for font, family in (("ma-shan-zheng","Ink"), ("noto-serif-sc","Song")):
    root=Path("node_modules/@fontsource")/font
    f=TTFont(root/f"files/{font}-chinese-simplified-400-normal.woff2")
    chars="滕王阁东面琉璃瓦转角斗拱补间铺作贴金彩画朱漆廊柱白石台基豫章" if family=="Ink" else ''.join(re.findall('[\u3000-\u9fff，。]',text))
    print(family,"missing",set(chars)-{chr(i) for i in f.getBestCmap()})
    ss=subset.Subsetter()
    ss.populate(text=chars)
    ss.subset(f)
    f.flavor="woff2"
    f.save(out/(family+'.woff2'))
    copyfile(root/'LICENSE',out/(family+'-LICENSE.txt'))
