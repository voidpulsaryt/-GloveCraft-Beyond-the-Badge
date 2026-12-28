#!/usr/bin/env python3
"""Draws the site's pixel art: page icons, type icons, area scenes, the footer town and a Gate for each page.
Run from the repo root: python3 tools/art.py  (needs Pillow)"""
import math,os,random,json
from PIL import Image,ImageDraw
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); IMG=ROOT+'/img/'
hx=lambda c:tuple(int(c[i:i+2],16) for i in(1,3,5))+(255,)
PAL={k:hx(v) for k,v in {'g':'#ffc24b','G':'#a8681a','y':'#ffe9b0','t':'#35d3bd','T':'#157a6e','w':'#f6f1ff','s':'#a99bcb','d':'#4b3a78','k':'#1c0f3d','v':'#8f63ee','V':'#5a2eb3','r':'#e8574a','R':'#96302c','b':'#5aa2f0','B':'#2a5cae','n':'#9a6236','N':'#5f3a1e','l':'#66c552','L':'#2f7d33'}.items()}
ICON={
'map':'....rrrr.......rrrrrr......rrwwrr......rrwwrr...yy.rrrrrr.yyyly.rrrr.ybyyll..rr..ybyyly..rr.ybbyyyyyynyybbyyyynyyyyybyyyynnnyyybbyyyyy.yyy.yyy.y',
'me':'...NNNNNN.....NNNNNNNN....NNyyyyNN....NykyykyN....yyyyyyyy....yyyrryyy.....yyyyyy.....vvvyyvvv...vvvvvvvvvv..vvvvttvvvv..yvvvvvvvvy..yVVVVVVVVy.',
'live':'.gggggggggg.gg.gyyggg.ggg..gyyggg..gg..gyyggg..ggg.gyyggg.gg.gggyygggGG....gyyggG.......gggG.........gG..........gG........NNNNNN.....NNNNNNNN..',
'start':'...gggggg.....gGGGGGGg...gGnnNnnnGg..gGnnNnnnGg..gGnnNnnnGg..gGnnNnnnGg..gGnnNnynGg..gGnnNnnnGg..gGnnNnnnGg..gGnnNnnnGg..gGnnNnnnGg.ssssssssssss',
'pokedex':'....gggg......ggwwwwgg...gwwbbbbwwg..gwbbbbbbwg.gwbbwbbbbbwggwbwbbbbbbwg.gwbbbbbbwg..gwwbbbbwwg...ggwwwwggn.....gggg.nnn..........nN...........N',
'hunt':'...gggggg....ggwwwwwwgg.ggwwwwrrwwggggwwwwrrwwgggwwwwrrrwwwgwwwwkkrrwwwgwwwbbkkwwwwggwwbbbwwwwwggggwbbwwwwgggggwwwwwwwwgg.ggwwwwwwgg....gggggg...',
'areas':'yyyy.yyy.yyyylly.yyy.ybbyllyyyyyyybbyyyyyylyybbyyyNyyylyybbyyNNNyyyybbyyyyyyyyyybbyyyyryryybbyyyyyyryyybbyyyyyryrybbyyyyyyyy.ybb.yyyyyy...yy..yy',
'lists':'.....gg..........gg.........gyyg........gyyg....gggggyyggggggyyyyyyyyyyg.gyyyyyyyyg...gyyyyyyg....gyyyyyyg...gyyyggyyyg..gyyg..gyyg..ggg....ggg.',
'story':'.............wwwww.wwwwwwwwwwwwwwwwwwssswwwwssswwwwwwwswwwwwwssswwswssswwwwwwwswwwwwwsswwwswwsswwwwwwwswwwwwVwwwwwswwwwVVVVVVVVVVVVV.....VV.....',
'quests':'.yyyyyyyyy..ynyyyyyyyyy.yNynnnnnnyy..Nyyyyyyyyy...yynnnnyyy...yyyyyyyyy...yynnnnnyy...yyyyyyyyy...yyrryyyyynyyyyrryyyyNy.yyyyyyyyyN...yyyyyyyy..',
'places':'...ggggg......gGGGGGg....gGvvvvv....gGvvVvvv..s.gGvVvvvvv.ssgGvvvVvvvGs.sGvVvvvvvGg.sGvvvVvvvGs.sGvvvvVvvGsssGvVvvvvvGssdddddddddddddddddddddddd',
'heroes':'.........www........wwsw.......wwsww......wwsww......wwsww......wwsww....g.wwsww.....gggsww.......ggww........nggg.......nn..gg.....nn..........',
'money':'...gggggg....ggyyyyyygg.ggyggggggyggggyggGGggygggyggGggGggyggyggGggggggggyggGggggggggyggGggGgggGggyggGGgggGgggGgggggGGg.ggGGGGGGgg....gggggg...',
'towns':'.....rr.........rrrr.......rrrrrr.....rrrrrrrr...rrrrrrrrrr.rrrrrrrrrrrr.wwwwwwwwww..wggwwwwggw..wggwNNwggw..wwwwNNwwww..wwwwNywwww..wwwwNNwwww.',
'travel':'.ss.........ssss.kk......ss..kk.rrrr.....kk.rbbr..rrrrrrrbbr.rrrrrrrrrrrgrrrrrrrrrrrggggggggggRRRRRRRRRRRRRR.kkkkkkkkkk.kwwk.kwk.kwkkwwk.kkk.kkk',
'help':'....gggg.......gggggg.....ggg..ggg....gg....gg..........gg.........ggg........ggg........ggg.........gg.....................gg..........gg.....',
'commands':'dddddddddddddkkkkkkkkkkddkkkkkkkkkkddktkkkkkkkkddkttkkkkkkkddkkttkkkkkkddkttkkkkkkkddktkkgggggkddkkkkkkkkkkddkkkkkkkkkkddddddddddddd............',
'rules':'gggggggggggggvvvvvVVVVVggvvwwvVVVVVggvvwwwVVVVVggvvvwwwVVVVggvvvvwwwVVVggvvvwwwVVVVg.gvvwwwVVVg..gvvwwvVVVg...gvvvVVVg.....gvvVVg........gggg....',
'journal':'...gggggg....ggVVttVVgg.gVVVttVVVg.gVVkkkkkkVVggttkggggkttggttkgvvgkttggVVkgvvgkVVggVVkgvvgkVVg.gVVkkkkVVg..gVVVttVVVg...ggVttVgg......gggg....',
'recipes':'nnnnnnnnnnnnnNNnnNNnnNNnnNNnnNNnnNNnnnnnnnnnnnnnnNNnnNNnnNNnnNNnnNNnnNNnnnnnnnnnnnnnnNNnnNNnnNNnnNNnnNNnnNNnnnnnnnnnnnnnNNNNNNNNNNNNNNNNNNNNNNNN',
'mods':'.....ss.......s.ss.s....ssssssssss...ssddddss...ssdk..kdss.sssd....dssssssd....dsss.ssdk..kdss...ssddddss...ssssssssss....s.ss.s.......ss.....',
'changelog':'...gggggg....ggwwwwwwgg.ggwwwkwwwwggggwwwkwwwwggwwwwwkwwwwwwgwwwwkwwwwwggwwwwkkkkwwggwwwwwwwwwwggwwwwwwwwwwg.gwwwwwwwwg..ggwwwwwwgg....gggggg...',
'breeding':'.....ww.........wwww.......wwwwww.....wwttwwww....wwttwwww...wwwwwwwvww..wwwwwwvvww..wwwwwwwwww..wwttwwwwws..wwttwwwwss...wwwwwsss......ssss....',
'drops':'...nnnnnn......nggggn........gggg.......nnnnnn.....nnnnnnnn...nnyynnnnnn..nnyynttnnn..nnnnnttnnn..nnrrnnnnnn..nnrrnnvvnn...nnnnnvvn.....nnnnnn...',
'chat':'.............gggggggggg.ggwwwwwwwwgggwwwwwwwwwwggwvvwvvwvvwggwvvwvvwvvwggwwwwwwwwwwgggwwwwwwwwgg.gggwwgggggg...gwggg.......ggg.........g........',
'shops':'.............rrwwrrwwrr..rrwwrrwwrr.rrrwwrrwwrrrrr.ww..ww.rr.nn......nn..nn.yy.t.nn..nnyyyytttn..nnnnnnnnnn..ssssssssss..ssnnnnnnss..ssssssssss.',
'trainers':'gggggggggggggVVVVVVVVVVggVkkkkVVVVVVggVkyykVwwwVggVkyykVVVVVggVkyykVwwVVggVkvvkVVVVVggVvvvvVwwwVggVVVVVVVVVVggVttVttVttVggVVVVVVVVVVgggggggggggg',
'player':'................nnnn.......nnnnnn......nwwwwn......wtwwtw......wwwwww.......wwww......vvvvvvvv...vvvvggvvvv..vv.vggv.vv..ww.vvvv.ww.....vvvv....',
}
ICON={k:(v+'.'*144)[:144] for k,v in ICON.items()}; ICON['404']=ICON['help']; ORDER=list(ICON)
def grid(s,w): return [s[i:i+w] for i in range(0,len(s),w)]
def icons():
    A=Image.new('RGBA',(12*len(ORDER),12))
    for n,k in enumerate(ORDER):
        for y,r in enumerate(grid(ICON[k],12)):
            for x,c in enumerate(r):
                if c in PAL: A.putpixel((n*12+x,y),PAL[c])
    A.save(IMG+'icons.png')
TYPES={'normal':'..###...#...#.#..#..##.###.##..#..#.#...#...###..','fire':'...#......##....###...####.######.##..##..####..','water':'...#.....#.#....###...#####..#####..#####...###..','electric':'...###...##....##....#####....##....##.....#.....','grass':'.....##...####..#####.#####..#####..###...#......','ice':'...#...#..#..#.#.#.#...###...#.#.#.#..#..#...#...','fighting':'.##.##..##.##.####################.######..####..','poison':'..###...#####.##.#.########..#####...#.#...#.#...','ground':'...........#......###....#####..#####.###########','flying':'##.....###....#####..######..#####...####....##..','psychic':'..###...#...#.#..#..##.#.#.##..##..#......####...','bug':'.#...#...#.#....###...#####.#.###.#.#####..###...','rock':'..###...#####.###.##.##.#########.#####...###....','ghost':'..###...#####.##.#.####.#.########################.#.#.#','dragon':'#.....###...##.#####..#.#.#..#####...###.....#...','dark':'..####..####...###....###....###.....####....####','steel':'..###...#####.##...####...####...##.#####...###..','fairy':'...#......#.....###..#######..###....###...#...#.'}
def types():
    A=Image.new('RGBA',(7*18,7))
    for n,(k,v) in enumerate(TYPES.items()):
        for i,c in enumerate(v[:49]):
            if c=='#': A.putpixel((n*7+i%7,i//7),(255,255,255,255))
    A.save(IMG+'types.png')
# ---------------------------------------------------------------- area scenes, 96 x 24, each one repeats sideways
W,H=96,24
DAY=['#3f7fd0','#5b9be0','#86bdf0','#b4dcf6'];DUSK=['#3a2a6e','#6a3d86','#b3597f','#f09a6a'];COLD=['#5b7fb5','#83a6cf','#b0cbe4','#dbe9f4'];PINK=['#6f8fd8','#9db0e8','#d3bdec','#f7cfe2'];WARM=['#d8874a','#e6a35c','#f0c07a','#f8dba4'];DIM=['#2f4256','#41586a','#5a7378','#7d9184'];CAVE=['#17131f','#1c1826','#221d2e','#282236'];SEA=['#7ec8ee','#3f8fd4','#2f74bd','#235a9c']
SC={ # sky, top block, body block, feature, feature colours
'Plains':(DAY,'#6fbf4b','#8a5f3b','oak',2),'Sunflower Plains':(DAY,'#7ac64f','#8a5f3b','sun',9),'Forest':(DAY,'#5cab42','#7d5636','oak',8),'Flower Forest':(DAY,'#66b84a','#7d5636','flower',12),'Dark Forest':(DIM,'#3c6b2f','#5f452e','dark',9),'Cherry Grove':(PINK,'#7cc464','#85603f','cherry',6),'Meadow':(DAY,'#79c763','#85603f','tuft',16),'Grove':(COLD,'#eef4fa','#8b7d78','snowspruce',7),'Savanna':(WARM,'#b9a848','#8f6238','acacia',4),'Swamp':(DIM,'#5c7a3c','#4e4030','swamp',5),'Jungle':(DAY,'#46a02f','#6d4d30','jungle',7),'Bamboo Jungle':(DAY,'#53ab35','#6d4d30','bamboo',16),'Taiga':(COLD,'#5c8a55','#6f5139','spruce',8),'Mushroom Fields':(DUSK,'#8a7391','#6f5139','shroom',6),
'Windswept Hills':(COLD,'#7b9a72','#7f7f86','peak',4),'Mountain Peaks':(COLD,'#f2f6fb','#7f7f86','bigpeak',4),'Stony Shore':(COLD,'#8d8d95','#6f6f78','shore',3),'Badlands':(WARM,'#c8652f','#a34a28','mesa',4),'Desert':(WARM,'#ecd592','#d9bd74','cactus',6),'Snowy Plains':(COLD,'#f2f6fb','#c9d6e6','tuftsnow',5),'Snowy Slopes':(COLD,'#f2f6fb','#a9b7cb','bigpeak',3),'Snowy Taiga':(COLD,'#f2f6fb','#8b6b52','snowspruce',9),'Ice Spikes':(COLD,'#eaf5ff','#a8cdf0','spike',7),'Beach':(DAY,'#ecdba0','#dcc684','shore',2),'Snowy Beach':(COLD,'#f2f6fb','#dcc684','shore',2),
'River':(DAY,'#6fbf4b','#8a5f3b','river',0),'Frozen River':(COLD,'#eef4fa','#8a7a70','ice',0),'Ocean':(SEA,'#6b6f7d','#565a68','kelp',9),'Warm Ocean':(['#9fe6ef','#45c5d6','#33aecb','#2795bd'],'#ecd9a0','#d9c382','coral',11),'Lukewarm Ocean':(['#8edcf0','#3fa9dc','#308fc9','#2676b0'],'#e0cd96','#cbb678','kelp',12),'Cold Ocean':(['#9cc4dc','#3f74a8','#325f90','#274c78'],'#6b6f7d','#565a68','kelp',5),'Frozen Ocean':(['#d3e6f3','#4a7fb4','#3a6699','#2d517f'],'#6b6f7d','#565a68','berg',4),
'Overworld caves':(CAVE,'#6d6d76','#55555e','ore',9),'Lush Caves':(['#16231f','#1a2b25','#1f342b','#253f32'],'#6aa53a','#4d5a45','lush',10),'Dripstone Caves':(['#1f1714','#281d18','#31241d','#3b2b22'],'#8f6b56','#735443','drip',12),'Deep Dark':(['#070b12','#091019','#0c1622','#0f1d2c'],'#0f3b46','#0a1f29','sculk',10),
'Nether Wastes':(['#2a0808','#3c0d0b','#52120f','#6b1a13'],'#8a3030','#6a2222','lava',4),'Crimson Forest':(['#2a0610','#400a17','#590f1f','#701628'],'#a3222e','#6a2222','crimson',7),'Warped Forest':(['#06201f','#0a302e','#0f423f','#155450'],'#1f8f83','#6a2222','warped',7),'Soul Sand Valley':(['#0d1c26','#132a37','#1a3a49','#244c5c'],'#6b5443','#53402f','soul',6),'Basalt Deltas':(['#1d1a20','#2a262d','#39343b','#4b444b'],'#4a4a52','#37373f','basalt',9),'The End':(['#0a0613','#100a1f','#160e2b','#1c1338'],'#e3e4a4','#c6c585','end',5)}
def scene(name):
    sky,topc,body,feat,n=SC[name]; R=random.Random(name); A=Image.new('RGBA',(W,H)); P=A.load()
    def px(x,y,c):
        if 0<=y<H: P[int(x)%W,int(y)]=hx(c)
    def shade(c,f): r=hx(c); return '#%02x%02x%02x'%tuple(max(0,min(255,int(v*f))) for v in r[:3])
    wet=feat in('kelp','coral','berg')
    for y in range(H):
        for x in range(W):
            b=y/H*4.4+(.35 if (x+y)%2 else 0); px(x,y,sky[min(3,int(b))])
    if wet:
        for x in range(W):
            for y in range(3): px(x,y,shade(sky[0],1.08))
            px(x,3 if (x//3)%4 else 2,'#ffffff')
    cave=name in('Overworld caves','Lush Caves','Dripstone Caves','Deep Dark') or feat in('lava','crimson','warped','soul','basalt')
    if not wet and not cave and feat!='end':
        moon=sky is DUSK or sky is DIM; cx=R.randrange(8,88)
        for a in range(4):
            for b in range(4): px(cx+a,3+b,'#fff4c4' if not moon else '#e6e2f5')
        if feat!='mesa':
            for k in range(3):
                x0=R.randrange(W);y0=R.randrange(2,8)
                for a in range(R.randrange(6,13)): px(x0+a,y0,'#ffffff'); (1<a<6) and px(x0+a,y0-1,'#ffffff')
        f1,f2=R.random()*6,R.random()*6 # far hills
        for x in range(W):
            h=int(13+2.2*math.sin(2*math.pi*2*x/W+f1)+1.3*math.sin(2*math.pi*5*x/W+f2))
            for y in range(h,H): px(x,y,shade(sky[2],.78))
    if feat=='end':
        for k in range(26): px(R.randrange(W),R.randrange(15),R.choice(['#6a4a9a','#a98be0','#3d2b63']))
    p1=R.random()*6; amp={'bigpeak':1,'peak':1.5,'mesa':.6}.get(feat,1.1)
    G=[int(round(18.5+amp*math.sin(2*math.pi*x//4*4/W*1+p1)+.7*math.sin(2*math.pi*3*(x//4*4)/W))) for x in range(W)]
    def ground():
        for x in range(W):
            for y in range(G[x],H): px(x,y,shade(topc,1 if (x*7+y*3)%5 else .92) if y<G[x]+2 else shade(body,.9 if (x*5+y*11)%7<2 else 1))
    def rect(x,y,w,h,c):
        for a in range(w):
            for b in range(h): px(x+a,y+b,shade(c,.88) if (a*3+b*5+x)%7==0 else c)
    if feat in('peak','bigpeak'):
        for k in range(n):
            cx=k*W//n+R.randrange(8); hgt=R.randrange(9,14) if feat=='bigpeak' else R.randrange(6,10)
            for a in range(-hgt,hgt+1):
                t=20-(hgt-abs(a))-(R.random()<.3)
                for y in range(int(t),H): px(cx+a,y,'#f7fbff' if y<t+(4 if feat=='bigpeak' else 1) else shade(body,.8 if a>0 else 1))
    if feat=='mesa':
        for k in range(n):
            x=k*W//n+R.randrange(6);w=R.randrange(9,15);h=R.randrange(6,11)
            for b in range(h+3): rect(x,19-h+b,w,1,['#b5502a','#d2803c','#8f3d24','#e0a35a','#b5502a'][b%5])
    ground()
    xs=[int((k+.15+R.random()*.6)*W/max(1,n)) for k in range(n)]; g=lambda x:G[x%W]
    for x in xs:
        y=g(x); k=R.random()
        if feat in('oak','cherry','dark','flower') and (feat!='flower' or k<.35):
            c,t={'oak':('#3f8f35','#6b4a2a'),'flower':('#4b9c3b','#d8d2c4'),'cherry':('#f3a6c8','#4a2b38'),'dark':('#24501f','#3d2917')}[feat]; h=R.randrange(3,5); rect(x,y-h,1+(feat=='dark'),h,t); rect(x-3,y-h-3,7,3,c); rect(x-2,y-h-5,5,2,shade(c,1.12))
            if feat=='cherry': [px(x+R.randrange(-5,6),y-R.randrange(0,4),'#ffd0e2') for _ in range(4)]
        elif feat=='flower': px(x,y-1,'#3f8f35');px(x,y-2,R.choice(['#ff5f6d','#ffd84d','#d77bff','#ffffff']))
        elif feat=='sun': rect(x,y-4,1,4,'#3f8f35');rect(x-1,y-6,3,3,'#ffcf3a');px(x,y-5,'#7a4a1e')
        elif feat in('tuft','tuftsnow'): px(x,y-1,'#4f9a40' if feat=='tuft' else '#9fb6cf');px(x+1,y-2,R.choice(['#7fd0ff','#ffe36a','#ffffff']) if feat=='tuft' else '#c9d6e6')
        elif feat in('spruce','snowspruce'):
            rect(x,y-2,1,2,'#4a321d')
            for b in range(8): w=b//2+(b%2); rect(x-w,y-10+b,2*w+1,1,'#f2f6fb' if feat=='snowspruce' and b%3==0 else '#2c5a3d')
        elif feat=='acacia': rect(x,y-5,1,5,'#8a5a3a');rect(x+1,y-6,1,2,'#8a5a3a');rect(x-4,y-8,10,2,'#6f9436');rect(x-2,y-9,6,1,'#82a743')
        elif feat=='swamp': rect(x,y-6,2,6,'#4a3623');rect(x-4,y-9,10,3,'#4a6b2d');[rect(x-4+3*a,y-6,1,R.randrange(1,4),'#3b5a26') for a in range(4)]
        elif feat=='jungle': h=R.randrange(7,12);rect(x,y-h,2,h,'#6a4a24');rect(x-4,y-h-3,10,4,'#2f8a24');rect(x-2,y-h-4,6,1,'#49a838');rect(x-3,y-h+1,1,R.randrange(2,6),'#2f8a24')
        elif feat=='bamboo': h=R.randrange(7,15);rect(x,y-h,1,h,'#7fbf3c');px(x+1,y-h,'#4d9a2a');px(x-1,y-h+2,'#4d9a2a')
        elif feat=='shroom': h=R.randrange(4,8);c=R.choice(['#cc3a34','#9a6b4a']);rect(x,y-h,2,h,'#e6dccb');rect(x-3,y-h-2,8,2,c);rect(x-2,y-h-3,6,1,c);c=='#cc3a34' and (px(x-1,y-h-2,'#fff'+'fff'),px(x+3,y-h-3,'#ffffff'))
        elif feat=='cactus': h=R.randrange(3,7);rect(x,y-h,2,h,'#3f8a3a');k<.5 and (rect(x-2,y-h+1,2,1,'#3f8a3a'),px(x-2,y-h,'#3f8a3a'))
        elif feat=='spike': h=R.randrange(6,14);[rect(x-(b*3//h),y-h+b,1+2*(b*3//h),1,'#9fd2ff' if b%4 else '#d6eeff') for b in range(h)]
        elif feat=='kelp': h=R.randrange(4,11);[px(x+(b//2)%2,y-b,'#4f8f3a' if b%3 else '#79b04a') for b in range(h)]
        elif feat=='coral': c=R.choice(['#ff6fa3','#ffb03a','#b45cff','#ff5a4d','#4d7dff']);h=R.randrange(2,6);rect(x,y-h,1,h,c);rect(x-1,y-h+1,3,1,c);px(x+2,y-h,c);px(x-2,y-h,c)
        elif feat=='berg': w=R.randrange(8,15);rect(x,1,w,3,'#ffffff');rect(x+1,4,w-2,4,'#bfe0f7');rect(x+3,8,max(1,w-6),2,'#94c4ea')
        elif feat=='ore': rect(x,y-R.randrange(0,2)+3,2,1,R.choice(['#7ff0ea','#f2c94c','#e8a07a','#e8574a','#3a3a40']));rect(x+20,0,R.randrange(3,8),R.randrange(2,6),body)
        elif feat=='lush': rect(x,0,R.randrange(3,7),R.randrange(2,4),'#4d5a45');h=R.randrange(3,9);rect(x,3,1,h,'#5f9a34');px(x,3+h,'#ffb84a');k<.5 and (rect(x+4,y-2,1,2,'#5f9a34'),rect(x+3,y-3,3,1,'#ff8fc0'))
        elif feat=='drip': h=R.randrange(3,9);[rect(x-(h-b)//4,b,1+2*((h-b)//4),1,'#8f6b56') for b in range(h)];h=R.randrange(2,7);[rect(x+4-(b//3),y-h+b,1+2*(b//3),1,'#a07a63') for b in range(h)]
        elif feat=='sculk': px(x,y,'#35e0e6');px(x+3,y+2,'#1f9fb0');k<.4 and (rect(x,y-2,3,2,'#0f3b46'),px(x,y-3,'#6ff5f5'),px(x+2,y-3,'#6ff5f5'));rect(x+7,0,R.randrange(4,9),R.randrange(2,6),'#0a1f29')
        elif feat=='lava': rect(x,0,3,g(x),'#ff8a2a');rect(x+1,0,1,g(x),'#ffd25a');rect(x-4,y,12,2,'#ff8a2a');rect(x+12,0,9,R.randrange(3,6),'#5a1c1c')
        elif feat in('crimson','warped'): h=R.randrange(5,10);c,s=('#b0202c','#6b2440') if feat=='crimson' else ('#1fa396','#2f5f66');rect(x,y-h,2,h,s);rect(x-3,y-h-2,8,3,c);rect(x-1,y-h-3,4,1,c);px(x-2,y-h,'#ffbf5a')
        elif feat=='soul': k<.5 and [rect(x+a*2,y-R.randrange(3,7),1,7,'#d9d4c3') for a in range(3)];k>=.5 and (rect(x,y-2,2,2,'#4fe3f0'),px(x,y-3,'#b5fbff'))
        elif feat=='basalt': h=R.randrange(5,16);rect(x,y-h,3,h,'#55555e');rect(x,y-h,3,1,'#77777f');k<.4 and rect(x+4,y,4,1,'#ff8a2a')
        elif feat=='end': h=R.randrange(6,14);k<.45 and (rect(x,y-h,4,h,'#241a38'),rect(x+1,y-h-2,2,2,'#ff9df2'));k>=.45 and (rect(x,y-5,1,5,'#8a5f8f'),rect(x-1,y-6,3,1,'#c79bd0'),px(x+2,y-7,'#e9d0ee'))
        elif feat=='shore': rect(x,y-1,3,1,'#9a9aa3')
    if feat in('river','ice','shore'):
        a,b=(26,70) if feat!='shore' else (40,95); c='#4f97dd' if feat!='ice' and name!='Snowy Beach' else '#a9d3f5'
        for x in range(a,b):
            for y in range(19,H): px(x,y,c if (x//3+y)%5 else shade(c,1.2))
        if feat=='river': [rect(x,g(x)-4,1,4,'#5c9a42') for x in(20,23,72,76)]
    return A
def areas():
    N=sorted(SC); A=Image.new('RGBA',(W,H*len(N)))
    for i,n in enumerate(N): A.paste(scene(n),(0,i*H))
    A.convert('P',palette=Image.ADAPTIVE,colors=256).save(IMG+'areas.png'); return N
# ---------------------------------------------------------------- the footer: a town at night, a train and a plane
def town():
    w,h=320,44; A=Image.new('RGBA',(w,h)); D=ImageDraw.Draw(A); R=random.Random(4)
    for x in range(w):
        a=int(20+5*math.sin(2*math.pi*2*x/w)+3*math.sin(2*math.pi*5*x/w+1)); D.line((x,a,x,h),fill=hx('#1c1140'))
        a=int(29+3*math.sin(2*math.pi*3*x/w+2)); D.line((x,a,x,h),fill=hx('#171034'))
    for i in range(30): 
        x=R.randrange(w);t=R.randrange(5,9);y=34
        for b in range(t): D.line((x-b//2,y-t+b,x+b//2,y-t+b),fill=hx('#1f3b3a'))
    for x,bw,bh,roof in((24,16,11,'#5b2f8f'),(44,12,15,'#7a4a1e'),(60,18,9,'#2f6f73'),(150,14,12,'#7a4a1e'),(168,20,16,'#5b2f8f'),(192,13,10,'#2f6f73'),(262,18,12,'#5b2f8f')):
        D.rectangle((x,35-bh,x+bw,35),fill=hx('#2d2154')); 
        for b in range(5): D.line((x-2+b,35-bh-b,x+bw+2-b,35-bh-b),fill=hx(roof))
        for wx in range(x+2,x+bw-2,5):
            for wy in range(35-bh+3,33,5): D.rectangle((wx,wy,wx+1,wy+2),fill=hx(R.choice(['#ffc24b','#ffe2a3','#ffc24b','#4a3a78'])))
    # the Gate on the hill
    D.rectangle((100,14,120,35),fill=hx('#352a55')); D.rectangle((103,18,117,35),fill=hx('#ffc24b')); D.rectangle((105,20,115,35),fill=hx('#8f63ee')); D.rectangle((107,11,113,14),fill=hx('#352a55')); D.rectangle((109,12,111,13),fill=hx('#35d3bd'))
    D.rectangle((0,36,w,h),fill=hx('#2a6b3c')); D.rectangle((0,36,w,36),fill=hx('#4fa85a')); D.rectangle((0,39,w,h),fill=hx('#0f0820'))
    for x in range(0,w,4): D.rectangle((x,38,x+1,39),fill=hx('#6b4a2a'))
    D.rectangle((0,37,w,37),fill=hx('#a99bcb')); A.crop((0,0,w,41)).save(IMG+'town.png')
    # train, 96 x 14
    T=Image.new('RGBA',(100,15)); D=ImageDraw.Draw(T); q=lambda *a:D.rectangle(a[:4],fill=hx(a[4]))
    for i,c in enumerate(('#2f8f86','#c98a22','#5a2eb3')):
        x=i*24; q(x,4,x+21,11,c); q(x,3,x+21,3,'#f6f1ff'); [q(x+2+k*5,6,x+4+k*5,8,'#ffe2a3') for k in range(4)]; [q(x+k,12,x+k+2,13,'#0f0820') for k in(3,16)]; [q(x+k+1,12,x+k+1,12,'#a99bcb') for k in(3,16)]; q(x+22,10,x+23,10,'#4b3a78')
    q(72,1,80,11,'#96302c'); q(71,0,81,1,'#4b3a78'); q(74,3,78,6,'#ffe2a3'); q(81,5,95,11,'#e8574a'); q(81,7,95,7,'#ffc24b'); q(89,1,91,4,'#1c0f3d'); q(88,0,92,0,'#4b3a78'); q(84,3,86,4,'#ffc24b'); q(96,7,97,8,'#ffe9b0'); q(96,10,98,11,'#a99bcb'); [q(k,12,k+3,14,'#0f0820') for k in(73,83,90)]; [q(k+1,13,k+2,13,'#a99bcb') for k in(73,83,90)]
    for i in range(3): [q(i*24+k,12,i*24+k+2,14,'#0f0820') for k in(3,16)]
    T.save(IMG+'train.png')
    B=Image.new('RGBA',(28,13)); D=ImageDraw.Draw(B); q=lambda *a:D.rectangle(a[:4],fill=hx(a[4]))
    q(2,5,23,9,'#e8574a'); q(4,9,20,9,'#96302c'); q(0,2,3,7,'#ffc24b'); q(23,6,25,8,'#4b3a78'); q(26,3,26,11,'#a99bcb'); q(13,3,16,5,'#bfe6ff'); q(6,1,19,1,'#ffc24b'); q(8,2,8,5,'#a99bcb'); q(18,2,18,5,'#a99bcb'); q(7,10,18,10,'#ffc24b'); q(9,11,11,12,'#0f0820'); q(17,11,19,12,'#0f0820'); B.save(IMG+'plane.png')
# ---------------------------------------------------------------- one Gate per page
GLASS={'violet':['#6d3fd6','#7d4fe0','#5a2eb3','#8f63ee','#6034c4'],'sky':['#2f6fd0','#3f86e4','#2a5cae','#5aa2f0','#3576d6'],'gem':['#157a6e','#1f9a8b','#126459','#2cb8a6','#1a8779'],'ember':['#a23a34','#bf4a3f','#83302c','#d8604f','#ab4038'],'leaf':['#2f7d33','#3c9440','#27672b','#54ad4f','#35863a'],'amber':['#a8681a','#c07c22','#8c5413','#d69434','#b3711e']}
LOOK=dict(trainers='violet',shops='amber',player='violet',chat='amber',breeding='amber',drops='leaf',start='violet',pokedex='ember',hunt='leaf',areas='leaf',lists='amber',story='violet',quests='amber',places='violet',heroes='ember',money='gem',towns='sky',travel='sky',help='gem',commands='gem',rules='sky',journal='gem',recipes='leaf',mods='sky',changelog='violet',map='leaf',me='violet',live='amber',**{'404':'violet'})
def gates():
    os.makedirs(IMG+'gate',exist_ok=True)
    for page,look in LOOK.items():
        R=random.Random(7); o={}; g=[]; add=lambda x,y,c,s=8,k=0:o.setdefault(c,[]).append(f'M{x} {y}h{s}v{s}h-{s}z')
        outer=lambda x,y:(x-8)**2+(y-8)**2<=8.6**2 if y<8 else abs(x-8)<=8
        inner=lambda x,y:(x-8)**2+(y-8)**2<=5.3**2 if y<8 else abs(x-8)<=5
        gone={(13,0),(14,1),(12,0),(14,2),(15,3),(15,4)}
        gl={}
        for y in range(18):
            for x in range(17):
                if not outer(x,y) or (x,y) in gone: continue
                if inner(x,y): gl.setdefault((R.choice(GLASS[look]),R.randrange(6)),[]).append(f'M{x*8} {y*8}h8v8h-8z')
                else: add(x*8,y*8,R.choice(['#ffc24b','#ffd274','#eda832']) if inner(x+1,y) or inner(x-1,y) or inner(x,y+1) else R.choice(['#2b2145','#352a55','#241b3b','#3d3161']))
        for x,y in((1,8),(15,8),(8,0),(1,14),(15,14),(3,3)): add(x*8,y*8,'#4fe0c9')
        for x in range(-1,18): add(x*8,144,R.choice(['#3d3161','#352a55']))
        s=''.join(f'<path fill="{c}" d="{"".join(d)}"/>' for c,d in o.items()); s+=''.join(f'<path class="g" style="animation-delay:-{k*.85:.2f}s" fill="{c}" d="{"".join(d)}"/>' for (c,k),d in gl.items())
        ic={}
        for y,r in enumerate(grid(ICON[page],12)):
            for x,c in enumerate(r):
                if c in PAL: ic.setdefault('#%02x%02x%02x'%PAL[c][:3],[]).append(f'M{32+x*6} {56+y*6}h6v6h-6z')
        allp=''.join(''.join(d) for d in ic.values())
        s+=f'<g class="i"><path d="{allp}" fill="#0f0820" stroke="#0f0820" stroke-width="8"/>'+''.join(f'<path fill="{c}" d="{"".join(d)}"/>' for c,d in ic.items())+'</g>'
        open(IMG+f'gate/{page}.svg','w').write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="-8 0 152 152" shape-rendering="crispEdges"><style>@media(prefers-reduced-motion:no-preference){.g{animation:s 5s steps(10) infinite}.i{animation:f 4s steps(8) infinite}@keyframes s{50%{filter:brightness(1.4)}}@keyframes f{50%{transform:translateY(-6px)}}}</style>'+s+'</svg>')
if __name__=='__main__':
    icons();types();N=areas();town();gates()
    json.dump(dict(areas=N,icons=ORDER,types=list(TYPES)),open(ROOT+'/data/art.json','w'),ensure_ascii=False)
    print('drew',len(N),'areas,',len(ORDER),'icons')
