# The made-up kitchen's photos, out of clip 29's first picture in each language. The category's label is in them, so each language has its own
# set, only for the grid (where the app draws the same label on the same place); a recipe is shown scrolled past its photo.
import sys
from PIL import Image
O,D=sys.argv[1:3]; xs,ys=[42,282,522],[738,1168]; who=[6,5,1,2,3,7]
for l in ('en','he'):
    g=Image.open(f'{O}/29-{l}-grid0.png')
    for i,n in enumerate(who):
        x,y=xs[i%3 if l=='en' else 2-i%3],ys[i//3]; g.crop((x,y,x+216,y+216)).save(f'{D}/p{n}-{l}.jpg',quality=94)
