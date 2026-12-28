# Une capturas en una sola lámina: python3 tests/sheet.py salida.png a.png b.png ...
import sys; from PIL import Image
f=sys.argv[2:]; c=min(4,len(f)); S=Image.new('RGB',(c*480,-(-len(f)//c)*985))
for i,n in enumerate(f): S.paste(Image.open(n).convert('RGB').resize((480,985)),(i%c*480,i//c*985))
S.save(sys.argv[1])
