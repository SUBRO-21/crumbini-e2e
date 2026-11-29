"""Export web SVGs from the owner's Illustrator artwork. Usage: extract.py <source.ai> <out-dir>"""
import pymupdf, sys, os

src, out = sys.argv[1], sys.argv[2]
page = pymupdf.open(src)[0]
ds = page.get_drawings()

# Snap converted CMYK values back to the palette printed on the same artboard.
PALETTE = {'#d12914': (0xd1,0x29,0x14), '#fad9e8': (0xfa,0xd9,0xe8), '#251e20': (0x25,0x1e,0x20), '#623932': (0x62,0x39,0x32)}
def colour(f):
    rgb = tuple(round(c*255) for c in f)
    for hexv, ref in PALETTE.items():
        if sum(abs(a-b) for a,b in zip(rgb,ref)) <= 8: return hexv
    return '#%02x%02x%02x' % rgb

def n(v): 
    s = f'{v:.2f}'.rstrip('0').rstrip('.')
    return '0' if s in ('-0','') else s

def path_d(g, ox, oy):
    parts, cur, start = [], None, None
    def pt(p): return f'{n(p.x-ox)} {n(p.y-oy)}'
    def move(p):
        nonlocal cur, start
        if cur is None or abs(cur.x-p.x) > 0.001 or abs(cur.y-p.y) > 0.001:
            if parts: parts.append('Z')
            parts.append('M' + pt(p)); start = p
    for it in g['items']:
        k = it[0]
        if k == 'l':
            move(it[1]); parts.append('L' + pt(it[2])); cur = it[2]
        elif k == 'c':
            move(it[1]); parts.append(f'C{pt(it[2])} {pt(it[3])} {pt(it[4])}'); cur = it[4]
        elif k == 're':
            r = it[1]; parts.append(f'{"Z" if parts else ""}M{n(r.x0-ox)} {n(r.y0-oy)}H{n(r.x1-ox)}V{n(r.y1-oy)}H{n(r.x0-ox)}'); cur = None
        elif k == 'qu':
            q = it[1]; parts.append(f'{"Z" if parts else ""}M{pt(q.ul)}L{pt(q.ur)}L{pt(q.lr)}L{pt(q.ll)}'); cur = None
    parts.append('Z')
    return ''.join(parts)

def union(ids):
    r = pymupdf.Rect(ds[ids[0]]['rect'])
    for i in ids: r |= ds[i]['rect']
    return r

def write(name, ids, size=None, box=None, fill=None, pad=0.5):
    r = box or union(ids)
    if not box: r = pymupdf.Rect(r.x0-pad, r.y0-pad, r.x1+pad, r.y1+pad)
    if size and not box:
        # Centre the art in a box with exactly the delivery aspect ratio.
        target = size[0] / size[1]
        cx, cy = (r.x0+r.x1)/2, (r.y0+r.y1)/2
        bw, bh = max(r.width, r.height*target), max(r.height, r.width/target)
        r = pymupdf.Rect(cx-bw/2, cy-bh/2, cx+bw/2, cy+bh/2)
    w, h = size or (round(r.width), round(r.height))
    body = []
    for i in ids:
        g = ds[i]
        if g.get('fill') is None: continue
        rule = ' fill-rule="evenodd"' if g.get('even_odd') else ''
        body.append(f'<path fill="{fill or colour(g["fill"])}"{rule} d="{path_d(g, r.x0, r.y0)}"/>')
    path = os.path.join(out, name)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w', encoding='utf-8', newline='\n') as fh:
        fh.write(f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {n(r.width)} {n(r.height)}">' + ''.join(body) + '</svg>\n')
    print(name, 'source ratio', round(r.width/r.height,3), 'size', w, h, 'paths', len(body))

# Full logo: head, "Ms." and lettering (the "Bakehouse" line, 636-644, is not part of it).
logo      = list(range(616,636))
logo_pink = list(range(713,733))
write('logo.svg', logo, size=(178,66))
write('logo-pink.svg', logo_pink, size=(178,66))
# Lettering only: "Ms." (623, 624) and the red lettering with its bite crumbs.
write('wordmark.svg', [623,624]+list(range(625,636)), size=(178,45), fill='#000000')
write('sweet-things.svg', list(range(666,713)), size=(208,134), pad=1)

# Mascot grid: 4 x 4. One drawing per name.
names = {(0,0):'shush',(0,1):'kiss',(0,2):'laugh',(0,3):'grumpy',
         (1,0):'cupcake',(1,1):'whisk',(1,2):'munch',(1,3):'shades',
         (2,2):'treat',(3,2):'wink'}
cells = {}
for i,g in enumerate(ds):
    r = g['rect']; cx, cy = (r.x0+r.x1)/2, (r.y0+r.y1)/2
    if cx > 775 or cy > 600 or i < 2: continue
    col = sum(cx > b for b in (232,405,575)); row = sum(cy > b for b in (195,335,470))
    cells.setdefault((row,col), []).append(i)
for key,name in names.items():
    write(f'mascot/{name}.svg', cells[key], fill='#000000', pad=1)

# Favicon: pink circle with the red bitten "C" (C = 632, crumbs 625-627).
ids = [625,626,627,632]
r = union(ids); side = max(r.width, r.height) * 1.5
box = pymupdf.Rect((r.x0+r.x1-side)/2, (r.y0+r.y1-side)/2, (r.x0+r.x1+side)/2, (r.y0+r.y1+side)/2)
write('favicon.svg', ids, size=(64,64), box=box, fill='#d12914')
p = os.path.join(out,'favicon.svg'); s = open(p,encoding='utf-8').read()
c = n(box.width/2)
s = s.replace('><path', f'><circle cx="{c}" cy="{c}" r="{c}" fill="#fad9e8"/><path', 1)
open(p,'w',encoding='utf-8',newline='\n').write(s)
