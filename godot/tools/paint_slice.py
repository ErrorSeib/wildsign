"""Rasterize the authored Alder Hollow layout and sprite drawings at game scale."""
from pathlib import Path
import json
import math
import random

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
ART = ROOT / "assets"
random.seed(417)
world = Image.new("RGB", (768, 416), "#536743")
d = ImageDraw.Draw(world)


def poly(points, color):
    d.polygon(points, fill=color)


def box(x, y, w, h, color):
    d.rectangle((x, y, x+w-1, y+h-1), fill=color)


def line(points, color, width=1):
    d.line(points, fill=color, width=width)


def oval(x, y, w, h, color):
    d.ellipse((x, y, x+w-1, y+h-1), fill=color)


def grass(x, y, color):
    line([(x-3,y-3),(x,y),(x,y-5)], color)
    line([(x,y),(x+3,y-4)], color)


def rock(x, y, w, h, moss=False):
    poly([(x,y+h-2),(x+2,y+3),(x+w//3,y),(x+w-4,y+1),(x+w,y+h-4),
          (x+w-2,y+h),(x+4,y+h+1)], '#283c3b')
    poly([(x+1,y+h-4),(x+4,y+3),(x+w//3,y+1),(x+w-5,y+2),
          (x+w-2,y+h-5),(x+w//2,y+h-3)], '#7d8575' if moss else '#767b75')
    line([(x+4,y+3),(x+w//3,y+1),(x+w-6,y+2)], '#a6a38a')
    line([(x+4,y+h-2),(x+w//2,y+h-1),(x+w-3,y+h-3)], '#515b55')
    if moss:
        line([(x+2,y+h-1),(x+6,y+h-1),(x+8,y+h-3)], '#a2a65e', 2)


def leaves(x, y, w, h, shade, lit, tip):
    poly([(x-w,y+1),(x-w+3,y-h//2),(x-w//2,y-h+2),(x+3,y-h),
          (x+w-3,y-h//2),(x+w,y-1),(x+w-5,y+4),(x+1,y+6),
          (x-w+6,y+4)], shade)
    poly([(x-w+2,y-1),(x-w+6,y-h//2-1),(x-w//2,y-h+2),(x+3,y-h),
          (x+w-4,y-h//2-1),(x+w-6,y-2),(x+3,y+1),(x-w+9,y+1)], lit)
    line([(x-w+5,y-h//2),(x-w//2,y-h+2),(x+1,y-h+1)], tip)


def tree(x, y, large=1, golden=False):
    s = large
    oval(x-14*s,y-7*s,54*s,19*s,'#354c3e')
    poly([(x-8*s,y+4*s),(x-3*s,y-14*s),(x-4*s,y-32*s),(x+4*s,y-36*s),
          (x+6*s,y-13*s),(x+11*s,y+4*s),(x+2*s,y+1*s),(x-2*s,y+5*s)], '#443d33')
    line([(x-4*s,y+1*s),(x,y-9*s),(x-1*s,y-24*s)], '#8c6646', 2)
    palette = ('#4c4b37','#777247','#ae9255') if golden else ('#26443c','#41634a','#708053')
    leaves(x,y-21*s,25*s,24*s,*palette)
    leaves(x-14*s,y-24*s,17*s,18*s,*palette)
    leaves(x+13*s,y-25*s,18*s,22*s,*palette)
    leaves(x-7*s,y-37*s,19*s,18*s,*palette)
    leaves(x+10*s,y-42*s,13*s,17*s,*palette)
    for _ in range(23*s):
        lx = x + random.randrange(-17*s,19*s)
        ly = y + random.randrange(-49*s,-24*s)
        if abs(lx-x) + abs(ly-(y-35*s)) < 26*s:
            line([(lx,ly),(lx+2*s,ly)], random.choice(palette))


def lamp_glow(x, y, radius=21):
    # Several flat bands keep the falloff on the pixel grid.
    target = world if d is world_draw else arena
    glow = Image.new('RGBA', target.size)
    for r in range(radius, 0, -2):
        strength = int(41 * (1-r/(radius+1))**1.6)
        ImageDraw.Draw(glow).ellipse((x-r,y-r,x+r,y+r), fill=(255,183,91,strength))
    target.paste(glow, (0,0), glow)


def lamp(x, y):
    lamp_glow(x, y-15)
    box(x-1,y-17,3,19,'#3c4133')
    box(x,y-17,1,17,'#aa8456')
    poly([(x-5,y-20),(x,y-24),(x+6,y-20),(x+5,y-11),(x-4,y-11)], '#342e2b')
    box(x-3,y-19,7,7,'#e0a959')
    box(x-1,y-18,3,5,'#ffe4a0')
    box(x-4,y-12,9,1,'#9f7748')


def blooms(x, y, color='#dfad71'):
    for dx,dy in ((0,0),(4,2),(-4,4),(1,5),(-2,-3)):
        line([(x+dx,y+dy),(x+dx+1,y+dy+4)], '#424e37')
        box(x+dx,y+dy,2,1,color)


def house(x, y, width, roof, workshop=False):
    """x is the door center, y is the sill."""
    l, r = x-width//2, x+width//2
    poly([(l-7,y-14),(r+2,y-24),(r+30,y-7),(r+29,y+9),
          (l+18,y+14),(l-10,y+3)], '#394839')
    box(l,y-44,width,45,'#5b5347')
    box(l+2,y-44,width-14,42,'#b8996d')
    box(r-12,y-42,11,42,'#7c7057')
    for row in range(y-38,y,7):
        line([(l+3,row),(r-3,row)], '#99815d')
        for col in range(l+8+(row%3)*3,r-6,17):
            box(col,row-5,1,5,'#a48962')
    for col in (l+3,l+22,r-15,r-4):
        box(col,y-42,3,42,'#614f3d')
        box(col,y-42,1,41,'#d0a675')
    for row in (y-40,y-2):
        box(l-1,row,width+2,4,'#554f46')
        box(l-1,row,width+2,1,'#9c926f')
    # The slate roof exposes a lit row on its upper edge and a shaded hip.
    dark, mid, light, ridge = roof
    poly([(l-9,y-35),(l+12,y-76),(r-19,y-76),(r+9,y-43),(r+9,y-34)], dark)
    poly([(l-8,y-39),(l+12,y-74),(r-20,y-74),(r-9,y-40)], mid)
    poly([(r-20,y-74),(r+8,y-43),(r-9,y-40)], dark)
    for i in range(6):
        yy = y-70+i*6
        start = l+12-i*3
        end = r-20+i*4
        line([(start,yy),(end,yy)], dark)
        for xx in range(start+5+(i%2)*4,end-5,10):
            line([(xx,yy-4),(xx-2,yy-1)], dark)
            box(xx+1,yy-4,random.randrange(2,7),1,random.choice([light,mid]))
    line([(l-7,y-39),(r-9,y-40),(r+8,y-43)], light, 2)
    line([(l+10,y-74),(r-20,y-74)], ridge, 2)
    box(r-23,y-83,12,23,'#575c57')
    box(r-22,y-81,5,19,'#878175')
    for yy in (y-77,y-73,y-69,y-65):
        box(r-22,yy,10,1,'#a29a82')
    box(r-25,y-85,16,4,'#b2a285')
    # Lit panes, crossbars, sill, and the hand-painted shop board.
    for xx in (l+11,r-34):
        box(xx-2,y-32,15,19,'#523f37')
        box(xx,y-30,11,14,'#efbb72')
        box(xx+5,y-30,1,14,'#845c42')
        box(xx,y-24,11,1,'#845c42')
        box(xx+1,y-29,3,3,'#ffdda1')
        box(xx-2,y-16,15,2,'#d0a574')
        lamp_glow(xx+4,y-23,15)
    box(x-8,y-25,16,24,'#3c3935')
    box(x-6,y-23,12,22,'#80533c')
    for xx in (x-4,x,x+4):
        box(xx,y-22,1,20,'#aa7550')
    box(x+2,y-12,2,2,'#e6bb65')
    box(x-11,y-1,23,5,'#6b6a56')
    box(x-10,y,21,2,'#b6a17a')
    if workshop:
        box(x-19,y-36,35,8,'#4b4135')
        box(x-18,y-35,33,1,'#d7b583')
        line([(x-14,y-32),(x-10,y-32),(x-10,y-30),(x-7,y-30),
              (x-7,y-33),(x-2,y-33),(x-2,y-30),(x+5,y-30),
              (x+5,y-33),(x+10,y-33)], '#e2bb7a')
        # Exterior wheel catches the millrace under the west wall.
        oval(l-19,y-15,40,39,'#3b4135')
        oval(l-17,y-13,36,35,'#a17349')
        oval(l-13,y-9,28,27,'#554936')
        for a in range(0,360,45):
            dx,dy = round(math.cos(math.radians(a))*17), round(math.sin(math.radians(a))*16)
            line([(l+1,y+4),(l+1+dx,y+4+dy)], '#bb8a53', 2)
        oval(l-3,y,8,8,'#deae70')


world_draw = d
colliders = []
# Ground uses a few broad, authored shapes before adding small texture clusters.
poly([(0,0),(768,0),(768,99),(641,86),(510,95),(359,77),(258,94),(126,125),(0,111)], '#3c5845')
poly([(0,271),(128,251),(225,273),(321,265),(463,290),(656,280),(768,293),
      (768,416),(0,416)], '#475c43')
poly([(28,252),(117,232),(233,239),(333,229),(401,247),(535,222),(638,251),
      (610,291),(471,309),(372,288),(223,290),(121,277),(44,283)], '#687648')
for _ in range(6400):
    x,y = random.randrange(768),random.randrange(416)
    length = random.choice([1,1,2,3,5,7])
    color = random.choice(['#4b6446','#587049','#61754a','#536948','#71804e'])
    box(x,y,length,1,color)

# A shaded riverbed, pale banks and individually interrupted current marks.
river_top = [(0,160),(64,154),(128,162),(192,173),(256,171),(320,161),
             (384,157),(448,160),(512,170),(576,171),(640,165),(704,150),(768,145)]
river_bottom = [(0,214),(64,211),(128,222),(192,219),(256,218),(320,205),
                (384,205),(448,213),(512,226),(576,226),(640,218),(704,204),(768,196)]
poly([(x,y-5) for x,y in river_top]+[(x,y+7) for x,y in river_bottom[::-1]], '#9b9166')
poly(river_top+river_bottom[::-1], '#245354')
poly([(x,y+4) for x,y in river_top]+[(x,y-9) for x,y in river_bottom[::-1]], '#28676a')
poly([(x,y+12) for x,y in river_top]+[(x,y-17) for x,y in river_bottom[::-1]], '#307277')
line([(x,y+1) for x,y in river_top], '#679084')
line([(x,y-1) for x,y in river_bottom], '#77a299')


def banks(x):
    i = min(x//64, 11)
    q = (x-i*64)/64
    return tuple(round(edge[i][1]*(1-q)+edge[i+1][1]*q)
                 for edge in (river_top,river_bottom))


for _ in range(1250):
    x = random.randrange(768)
    top,bottom = banks(x)
    y = random.randrange(top+3,bottom-2)
    box(x,y,random.choice([1,2,3,5,8,13]),1,
        random.choice(['#347980','#2a6065','#275b60','#3d8584','#4e918c']))
for x in range(0,768,8):
    t,b = banks(x+4)
    if not 376 <= x < 416:
        colliders.append([x,t+3,8,b-t-5])
for _ in range(90):
    x = random.randrange(768)
    t,b = banks(x)
    if 361 < x < 438:
        continue
    if random.random() < 0.48:
        rock(x,b-3,random.randrange(4,16),random.randrange(3,8),True)
    else:
        grass(x,t+1,random.choice(['#b5aa72','#738451','#465c41']))

# North lane, south track, and the bridge approach all meet under the same posts.
paths = [
    [(0,126),(105,117),(213,129),(318,122),(431,115),(545,127),(768,105)],
    [(0,268),(118,247),(227,261),(333,239),(397,231),(483,246),(579,262),(674,243),(767,250)],
    [(397,111),(395,153)], [(397,208),(397,244)], [(251,116),(251,151)],
    [(501,117),(501,150)], [(638,115),(638,146)]
]
for path in paths:
    line(path,'#857f58',23)
    for x,y in path:
        oval(x-11,y-11,23,23,'#857f58')
    line(path,'#a4986a',16)
    for x,y in path:
        oval(x-7,y-7,16,16,'#a4986a')
    for (x1,y1),(x2,y2) in zip(path,path[1:]):
        distance = math.dist((x1,y1),(x2,y2))
        for _ in range(round(distance*0.75)):
            p = random.random()
            xx,yy = round(x1+(x2-x1)*p), round(y1+(y2-y1)*p)+random.randrange(-9,10)
            box(xx,yy,random.randint(1,4),1,random.choice(['#b0a677','#93845e','#9d8d62']))

# Bridge shadows, joists, alternating plank faces, rails and caps.
poly([(372,150),(408,150),(431,205),(385,219),(368,210)], '#234c4e')
box(371,146,48,69,'#53493b')
box(378,147,34,68,'#946b4b')
for y in range(149,215,5):
    box(377,y,38,4,random.choice(['#bd8d58','#bd9160','#aa8057','#c39b65']))
    box(378,y,34,1,'#d5ae74')
    box(random.randrange(382,399),y+2,random.randrange(3,13),1,'#99714d')
for x in (371,414):
    box(x,145,5,70,'#694d3a')
    box(x,145,2,70,'#c79a68')
    for y in (146,169,193,215):
        box(x-2,y-5,8,12,'#5d4839')
        box(x-1,y-6,6,4,'#d1a772')
        box(x-1,y-2,2,8,'#9d744e')
colliders += [[371,148,6,65],[413,148,6,65]]

for x,y in [(20,154),(61,147),(108,149),(155,151),(322,149),(343,147),
            (449,147),(555,153),(585,145),(716,140),(750,132)]:
    for dx in range(0,19,6):
        box(x+dx,y-6,2,10,'#675641')
        box(x+dx,y-6,1,2,'#c29a68')
    box(x,y-4,20,2,'#9b7850')

for x,y in [(44,92),(80,87),(125,92),(163,104),(304,96),(329,92),(360,82),
            (425,79),(451,94),(555,93),(577,101),(686,86),(738,112),(27,234),
            (89,332),(137,358),(171,327),(204,351),(260,362),(304,348),(370,361),
            (460,374),(510,345),(559,359),(623,340),(695,334),(738,310)]:
    tree(x,y,1, x in (163,343,425,171,304,510,623))
    colliders.append([x-6,y-11,12,15])
for x,y in [(42,410),(97,409),(187,416),(239,413),(333,413),(406,412),(489,412),(587,415),(709,408)]:
    tree(x,y,1,x in (97,489,709))
for x,y,w in [(251,149,102),(494,142,97),(636,139,88)]:
    house(x,y,w,('#493b3b','#824f44','#aa6752','#d3966e') if x==251 else
          ('#34464a','#4b6266','#718182','#9c9d86'),x==251)
    colliders.append([x-w//2,y-73,w,74])
for x,y in [(201,156),(349,144),(433,144),(534,151),(608,148),(656,145),
            (348,228),(440,223),(573,278)]:
    lamp(x,y)
    colliders.append([x-3,y-4,6,7])
for x,y in [(104,282),(157,271),(185,236),(286,223),(309,252),(322,263),
            (440,263),(477,233),(514,252),(548,273),(645,268),(704,222),
            (260,155),(278,155),(468,149),(517,156)]:
    blooms(x,y,random.choice(['#dfad71','#dfc384','#c99283','#b3b975']))
for x,y,w,h in [(184,280,26,13),(265,315,32,16),(470,275,17,12),(530,236,23,12),
                (621,278,26,17),(688,251,18,10),(316,221,12,8),(305,225,12,6)]:
    rock(x,y,w,h,True)
    colliders.append([x,y+3,w,h-2])
# Bent notice board and little ferry mooring.
box(316,230,3,15,'#514939')
colliders.append([314,238,7,9])
box(308,226,20,9,'#514137')
box(309,227,18,6,'#c49a66')
line([(311,229),(324,229)],'#805c43')
line([(311,231),(318,231)],'#805c43')
box(566,216,40,11,'#624f3c')
for x in range(566,605,5):
    box(x,217,4,8,'#b69060')
    box(x,217,1,9,'#d2ab72')
for x in (565,605):
    box(x,214,4,13,'#5f4f3c')
    box(x,213,4,2,'#c8a273')
world.save(ART/'alder_hollow.png')
layout = {'size':[768,416],'collision':colliders,'spawn':[334,232],
          'encounter':{'species':[1,31],'sourceZone':'millrace_path',
                       'intro':'Crabble holds a gleaming shard between its claws.'},
          'actors':[
              {'id':'town_sign','position':[317,243],'art':'none'},
              {'id':'merrit','position':[291,117],'art':'merrit'},
              {'id':'pip','position':[472,247],'art':'pip'},
              {'id':'crabble','position':[581,259],'art':'crabble'}]}
(ROOT/'content'/'alder_hollow.json').write_text(json.dumps(layout,separators=(',',':'))+'\n')

# An oblique view down the same river keeps the exploration and battle palettes related.
arena = Image.new('RGB',(512,288),'#c0816b')
d = ImageDraw.Draw(arena)
for y in range(115):
    colors = ['#535969','#676675','#85737b','#a28381','#c69183','#e2ad8c','#eac198']
    box(0,y,512,1,colors[min(6,y//16)])
oval(91,36,52,52,'#f3c793')
for y,x,w in [(34,41,157),(44,114,104),(49,0,90),(64,147,134),(57,323,164),(30,264,113),(68,31,194)]:
    poly([(x,y),(x+16,y-4),(x+w-12,y-4),(x+w,y),(x+w-21,y+2),(x+4,y+2)], '#bd9087')
    box(x+8,y+1,w-24,1,'#e0ab91')
poly([(0,96),(34,77),(63,84),(106,69),(154,88),(186,80),(218,93),
      (249,86),(294,67),(335,82),(365,65),(407,83),(455,63),(511,82),(511,145),(0,145)], '#627471')
poly([(0,103),(36,91),(78,93),(100,84),(129,91),(145,90),(181,100),(206,104),
      (254,93),(280,95),(319,84),(372,102),(417,94),(450,87),(478,88),(511,97),(511,150),(0,153)], '#4e6663')
for x in range(0,512,5):
    y=107+round(8*math.sin(x*.014))+random.randint(-4,2)
    h=random.randint(5,17)
    w=random.randint(3,7)
    poly([(x-w,y),(x-2,y-h//2),(x,y-h),(x+1,y-h//2),(x+w,y)], random.choice(['#3b5b57','#46635c','#3f5b54']))
    box(x,y,1,4,'#43574e')
poly([(0,114),(120,121),(234,112),(349,117),(512,106),(512,188),(0,183)], '#476f70')
poly([(0,123),(155,128),(256,118),(398,121),(512,116),(512,156),(0,175)], '#51817d')
for _ in range(760):
    x = random.randrange(512)
    y = random.randrange(121,176)
    box(x,y,random.randrange(1,16),1,random.choice(['#64918a','#709890','#497775','#426e6e','#597f7c']))
poly([(0,172),(67,166),(124,173),(199,156),(259,146),(308,146),
      (351,132),(401,125),(452,124),(511,114),(511,288),(0,288)], '#9e9168')
poly([(0,177),(62,171),(111,177),(170,170),(223,157),(272,151),(320,150),
      (366,140),(424,132),(468,129),(511,121),(511,288),(0,288)], '#697851')
poly([(0,190),(53,182),(117,184),(176,179),(226,165),(286,157),
      (326,156),(375,146),(439,140),(511,131),(511,288),(0,288)], '#788155')
poly([(0,225),(60,213),(123,218),(153,225),(248,211),(328,195),(405,190),
      (468,172),(511,171),(511,288),(0,288)], '#51674b')
for x0,y0,w,h in [(119,174,108,22),(320,138,96,18)]:
    oval(x0,y0,w,h,'#69724d')
    oval(x0+4,y0,w-6,h-4,'#a09668')
    oval(x0+10,y0+1,w-23,h-6,'#a99c72')
for _ in range(2400):
    x = random.randrange(512)
    y = random.randrange(141,220)
    if y < 179 - x*.102:
        continue
    color = random.choice(['#798456','#87905c','#9b9968','#68764f','#a69e70'])
    box(x,y,random.randrange(1,5),1,color)
for x,y,w,h in [(13,176,23,12),(61,175,18,9),(86,197,31,12),(241,156,24,9),
                (282,153,31,11),(420,139,25,10),(471,132,23,11),(481,172,26,13),(404,181,32,10)]:
    rock(x,y,w,h,True)
for x,y in [(40,192),(64,181),(98,181),(206,176),(229,185),(256,182),(276,171),
            (314,169),(407,166),(438,151),(461,160),(503,147),(476,192)]:
    for i in range(5):
        grass(x+i*3,y+random.randint(-3,4),random.choice(['#b8a56b','#526d4e','#9b9b62']))
    blooms(x,y-3,'#d4a17a')
tree(23,194,1,True)
tree(504,163)
arena.save(ART/'millrace_battle.png')

# Creature silhouettes are drawn piece by piece with shared darkest inks.
def spriglet(frame):
    global d
    im=Image.new('RGBA',(80,63))
    d=ImageDraw.Draw(im)
    ink='#253335'
    # Four feet and a raised, hooked bramble tail.
    poly([(16,32),(9,26),(6,19),(7,13),(11,19),(16,20),(20,28),(27,29),(25,36)],ink)
    poly([(15,27),(9,21),(8,17),(12,22),(16,22),(22,30),(18,32)],'#78945c')
    poly([(19,39),(35,44),(36,54),(31,57),(25,56),(25,50),(19,47)],ink)
    poly([(26,44),(33,45),(33,53),(29,54),(27,51)],'#948051')
    poly([(42,39),(57,43),(58,53),(63,55),(62,58),(52,58),(47,53)],ink)
    poly([(47,45),(55,45),(55,54),(59,55),(53,56),(50,52)],'#7c6946')
    poly([(14,33),(19,26),(30,24),(38,27),(45,32),(58,33),(61,45),(56,52),
          (42,54),(29,51),(19,48),(14,43)],ink)
    poly([(16,34),(21,28),(31,27),(38,29),(45,35),(56,35),(58,43),(55,49),
          (42,51),(29,49),(20,46),(16,41)],'#587b50')
    poly([(18,34),(23,29),(31,28),(37,31),(42,35),(35,40),(28,41),(20,38)],'#8da663')
    poly([(19,40),(31,42),(43,41),(52,38),(55,43),(53,48),(43,50),(32,48),(22,46)],'#475c46')
    poly([(18,42),(27,45),(25,53),(24,58),(18,59),(14,56),(18,51)],ink)
    poly([(20,45),(25,46),(23,53),(22,56),(17,56),(20,51)],'#af925a')
    poly([(40,43),(49,44),(49,51),(45,55),(46,58),(42,60),(36,59),(35,55),(39,51)],ink)
    poly([(41,45),(47,45),(46,51),(42,55),(44,57),(38,57),(41,52)],'#c4aa67')
    # Split collar, seed-case forehead, cheeks and muzzle.
    poly([(33,28),(38,25),(41,30),(47,26),(55,28),(62,25),(61,33),(66,39),
          (66,45),(61,49),(51,50),(43,46),(38,49),(40,43),(34,42),(38,37)],ink)
    poly([(37,30),(42,33),(48,29),(56,30),(60,28),(59,34),(64,39),(64,44),
          (59,47),(51,47),(44,44),(41,45),(42,41),(37,40),(41,37)],'#91a85c')
    poly([(43,35),(49,32),(55,32),(60,35),(61,38),(57,41),(48,40),(44,42)],'#afbc73')
    poly([(54,41),(61,38),(65,40),(64,44),(60,47),(52,46),(49,44)],'#debb7b')
    poly([(56,36),(60,35),(61,36),(60,40),(57,40),(56,39)],ink)
    if frame!=2:
        box(58,36,1,2,'#ffe2a5')
    else:
        box(57,36,4,2,'#afbc73')
    box(64,40,2,2,'#514340')
    line([(60,45),(62,45),(63,44)],'#7c6047')
    # Two blunt antler buds, angled ears and new leaves.
    shift = 1 if frame==1 else 0
    poly([(43,31),(38,23),(37,16-shift),(40,12-shift),(46,13-shift),(49,17),(48,27),
          (51,32)],ink)
    poly([(44,28),(40,22),(39,16-shift),(42,14-shift),(46,15-shift),(47,18),(46,24),(47,28)],'#b48355')
    line([(41,17-shift),(44,16-shift),(45,18),(44,23)],'#dfaa68',2)
    poly([(52,31),(51,24),(53,16),(57,13-shift),(63,15-shift),(64,19),(61,23),(58,25),(56,31)],ink)
    poly([(54,27),(54,23),(56,16),(59,15-shift),(62,16-shift),(62,19),(57,22),(56,27)],'#d49b60')
    poly([(43,30),(37,32),(32,28),(28,22),(34,21),(40,24),(43,27)],ink)
    poly([(41,29),(36,30),(32,26),(31,23),(36,24)],'#789957')
    line([(33,24),(37,26),(39,28)],'#b6b96e')
    for x,y in [(24,32),(27,34),(30,31),(54,33),(50,37)]:
        box(x,y,2,1,'#d3c47a')
    return im


def crabble(frame):
    global d
    im=Image.new('RGBA',(80,63))
    d=ImageDraw.Draw(im)
    ink='#26373b'
    # Jointed copper legs and a high claw that braces its prize.
    for points in [[(48,42),(61,37),(68,42),(68,45),(61,42),(54,47)],
                   [(48,45),(62,45),(68,50),(67,53),(61,49),(52,50)],
                   [(44,47),(56,50),(61,56),(58,57),(53,53),(46,53)],
                   [(30,43),(22,45),(18,50),(21,52),(27,48),(36,49)],
                   [(33,48),(26,51),(24,57),(28,57),(31,53),(40,53)]]:
        poly(points,ink)
        line(points[:3],'#b17654',2)
    poly([(45,38),(47,30),(51,25),(56,27),(57,35),(53,43)],ink)
    poly([(48,37),(50,30),(54,28),(55,34),(52,39)],'#b76f51')
    lift = 1 if frame == 1 else 0
    poly([(49,29),(46,23-lift),(47,17-lift),(52,12-lift),(55,14-lift),(54,20-lift),
          (58,22-lift),(63,18-lift),(67,18-lift),(67,25-lift),(62,31-lift),(54,34)],ink)
    poly([(51,28),(48,22-lift),(49,18-lift),(52,15-lift),(52,21-lift),(57,25-lift),
          (62,22-lift),(65,20-lift),(64,25-lift),(60,29-lift),(54,31)],'#c88060')
    line([(50,20-lift),(50,23-lift),(54,27-lift),(58,27-lift),(63,23-lift)],'#e7a06d')
    # Body and the heaped slate and bottle-glass carapace.
    poly([(23,37),(30,32),(43,30),(57,34),(61,41),(56,49),(49,53),(35,52),(26,48),(21,43)],ink)
    poly([(23,40),(28,35),(42,33),(54,35),(58,41),(54,47),(48,51),(36,50),(27,46)],'#a06651')
    poly([(31,41),(40,38),(51,38),(53,43),(49,47),(35,47),(29,44)],'#cf9168')
    poly([(26,37),(27,30),(34,23),(43,22),(46,16),(50,17),(53,23),(59,25),(62,31),
          (61,39),(53,42),(42,39),(34,41)],ink)
    poly([(28,36),(30,30),(37,26),(43,24),(47,18),(50,19),(52,25),(58,27),(60,32),
          (59,37),(53,39),(44,36),(36,39)],'#5b7068')
    poly([(30,33),(34,28),(40,26),(43,29),(39,34),(34,36)],'#96967e')
    poly([(41,29),(46,23),(48,19),(49,21),(49,29),(45,33)],'#64a99b')
    poly([(45,28),(47,22),(48,19),(49,21),(48,27)],'#b4d5ac')
    poly([(49,30),(54,26),(57,28),(58,32),(53,36),(48,35)],'#5d9d90')
    line([(51,31),(55,28),(56,28)],'#b3cbae',2)
    poly([(32,38),(36,35),(40,35),(43,37),(38,39)],'#7ba78d')
    # Eye stalks, asymmetrical boxing claw and two light reflections.
    line([(31,42),(28,34)],ink,3)
    line([(36,43),(35,34)],ink,3)
    oval(24,31,8,7,ink)
    oval(32,31,7,8,ink)
    if frame!=2:
        box(26,32,2,2,'#ffe0a0')
        box(34,33,2,2,'#ffe0a0')
    poly([(25,39),(21,33),(15,30),(10,32),(9,39),(5,43),(6,48),(12,51),
          (22,50),(28,46)],ink)
    poly([(24,39),(20,34),(15,32),(12,34),(11,39),(15,41),(11,44),(8,44),
          (8,47),(13,49),(20,48),(25,45)],'#ca805f')
    poly([(12,35),(15,33),(19,35),(21,39),(18,41),(16,38),(13,38)],'#e6a777')
    line([(11,46),(16,47),(21,45)],'#a36152',2)
    for x,y in [(15,34),(19,45),(34,28),(55,35),(45,46)]:
        box(x,y,2,1,'#f0bf89')
    return im


for name, draw in [('spriglet',spriglet),('crabble',crabble)]:
    for frame in range(3):
        draw(frame).save(ART/f'{name}_{frame}.png')


def person(direction, step, coat, hair):
    global d
    image=Image.new('RGBA',(24,32))
    d=ImageDraw.Draw(image)
    ink='#28333a'
    oval(2,26,21,5,'#344a3c')
    if direction=='left':
        return person('right',step,coat,hair).transpose(Image.Transpose.FLIP_LEFT_RIGHT)
    bob = step%2
    stride = (0,2,0,-2)[step]
    poly([(5,20-bob),(9,17-bob),(16,17-bob),(20,22-bob),
          (17,26),(16,27),(16+stride,30),(12+stride,30),(12,27),
          (10-stride,30),(6-stride,30),(6,26),(4,25)],ink)
    box(8,25,8,3,'#48525a')
    box(7-stride,28,4,1,'#ab8b65')
    box(13+stride,28,3,1,'#ab8b65')
    poly([(6,20-bob),(9,18-bob),(15,18-bob),(18,21-bob),(17,25),(7,25)],coat)
    box(8,20-bob,7,1,'#e0b57a')
    box(11,22-bob,2,3,'#e0b57a')
    poly([(4,12-bob),(6,6-bob),(10,4-bob),(16,4-bob),(20,8-bob),(20,14-bob),
          (17,18-bob),(9,19-bob),(5,16-bob)],ink)
    poly([(6,11-bob),(8,7-bob),(11,6-bob),(16,6-bob),(19,9-bob),(18,14-bob),
          (16,17-bob),(9,17-bob),(6,15-bob)],hair)
    box(8,8-bob,7,1,'#aa8368')
    if direction!='up':
        box(9 if direction=='down' else 13,12-bob,8 if direction=='down' else 6,4,'#d9a77e')
        box(10 if direction=='down' else 16,13-bob,1,2,ink)
        if direction=='down':
            box(15,13-bob,1,2,ink)
    else:
        box(8,14-bob,9,2,hair)
        box(9,23-bob,7,3,'#654b48')
    return image


atlas = Image.new('RGBA',(96,128))
for row,direction in enumerate(['down','left','right','up']):
    for step in range(4):
        atlas.paste(person(direction,step,'#a8574f','#634842'), (step*24,row*32))
atlas.save(ART/'player.png')
person('left',0,'#4c7185','#b7a890').save(ART/'pip.png')
person('right',0,'#638080','#d3c6a8').save(ART/'merrit.png')
