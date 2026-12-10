# Streamline Lagos illustrations: recolour to the LegalConsult palette, trace to SVG, set on cream covers.
# Usage, from the site folder: python3 art/lagos.py  (needs: pip install vtracer pillow)
# Sources are in art/lagos/src/ (400x400 PNG from Streamline).
import sys, vtracer, re
from PIL import Image
SRC = {(255,229,93):'#F2B266', (255,180,59):'#E8731F', (75,16,16):'#2C2E22', (255,255,255):'#FCF8F2'}
src = list(SRC)
def hexrgb(h): return tuple(int(h[i:i+2],16) for i in (1,3,5))
def trace(inp, out, scale=4):
    im = Image.open(inp).convert('RGBA')
    im = im.resize((im.width*scale, im.height*scale), Image.LANCZOS)
    px = im.load(); W,H = im.size
    q = Image.new('RGBA', im.size, (0,0,0,0)); qp = q.load()
    for y in range(H):
        for x in range(W):
            r,g,b,a = px[x,y]
            if a < 140: continue
            c = min(src, key=lambda s:(s[0]-r)**2+(s[1]-g)**2+(s[2]-b)**2)
            qp[x,y] = hexrgb(SRC[c])+(255,)
    q.save(out.replace('.svg','.q.png'))
    vtracer.Config(clustering='color-cluster', hierarchical='stacked', mode='spline', filter_speckle=8, color_precision=8, layer_difference=8, corner_threshold=60, length_threshold=4.0, max_iterations=10, splice_threshold=45, path_precision=2).convert_file(out.replace('.svg','.q.png'), out)
    s = open(out).read(); print(out, len(s), len(re.findall('<path', s)))
for a,b in [('00769a47','samenea'),('ed980183','dosar'),('21bcec4a','acte')]:
    trace(f'art/lagos/src/{b}.png', f'art/lagos/{b}.svg')

# Set each traced illustration on a 1280x960 cream cover in public/assets/vector/.
def cover(src, out, title, W=1280, H=960, size=820):
    s = open(src).read()
    body = re.search(r'<svg[^>]*>(.*)</svg>', s, re.S).group(1)
    x, y = (W - size) / 2, (H - size) / 2
    open(f'public/assets/vector/{out}', 'w').write(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" role="img"><title>{title}</title>'
        f'<rect width="{W}" height="{H}" fill="#EFE6DA"/>'
        f'<svg x="{x}" y="{y}" width="{size}" height="{size}" viewBox="0 0 1600 1600">{body}</svg></svg>')
cover('art/lagos/dosar.svg', 'nota-1.svg', 'O mână scoate din dosar foaia cu răspunsul')
cover('art/lagos/samenea.svg', 'nota-2.svg', 'Două persoane îmbină piesele unui puzzle')
cover('art/lagos/acte.svg', 'nota-3.svg', 'Un dosar deschis cu actele de care aveți nevoie')
