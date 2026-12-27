#!/usr/bin/env python3
"""Builds the site's HTML pages. Run from the repo root: python3 tools/build.py
Edit the server address, links and page text below, then run it again."""
import html,json,os,re
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IP='157.85.86.46:23094'
DISCORD='https://discord.gg/jb76gMHmyr'
SITE='https://voidpulsaryt.github.io/-GloveCraft-Beyond-the-Badge/'
VERSION='20.0.0'
load=lambda n:json.load(open(f'{ROOT}/data/{n}.json',encoding='utf-8'))
DEX,QUESTS,MODS=load('pokedex'),load('quests'),load('mods')
BY={p['id']:p for p in DEX}; e=html.escape
NAV=[('start','Start here'),('pokedex','Pokédex'),('lists','Lists'),('places','Places'),('quests','Quests'),('heroes','Bosses'),('towns','Towns'),('travel','Travel'),('commands','Commands'),('rules','Rules'),('mods','Mods')]

def table(head,rows,num=()):
    th=''.join(f'<th{" class=num" if i in num else ""}>{h}</th>' for i,h in enumerate(head))
    tr=''.join('<tr>'+''.join(f'<td data-l="{e(head[i])}"{" class=num" if i in num else ""}>{c}</td>' for i,c in enumerate(r))+'</tr>' for r in rows)
    return f'<div class="scroll"><table class="stack"><thead><tr>{th}</tr></thead><tbody>{tr}</tbody></table></div>'
def band(body,cls=''): return f'<section class="band {cls}"><div class="wrap">{body}</div></section>'
def head(title,lead,extra=''): return band(f'<h1>{title}</h1><p class="lead" style="margin-top:14px">{lead}</p>{extra}','violet')
def toc(items): return '<div class="toc">'+''.join(f'<a href="#{i}">{t}</a>' for i,t in items)+'</div>'
def page(name,title,desc,body,extra=''):
    nav=''.join(f'<a href="{n}.html"{" aria-current=page" if n==name else ""}>{t}</a>' for n,t in NAV)
    full='Cobblemon: Beyond the Badge' if name=='index' else f'{title} · Beyond the Badge'
    out=f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{full}</title><meta name="description" content="{e(desc)}">
<link rel="canonical" href="{SITE}{"" if name=="index" else name}"><meta property="og:url" content="{SITE}{"" if name=="index" else name}"><meta property="og:title" content="{full}"><meta property="og:description" content="{e(desc)}"><meta property="og:image" content="{SITE}img/share.jpg"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="img/icon.png"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;600;700&family=Jersey+10&display=swap"><link rel="stylesheet" href="assets/style.css"></head><body data-ip="{IP}">
<header><div class="wrap"><a class="brand" href="index.html"><img src="img/icon.png" alt="" width="36" height="36"><b>Beyond the Badge</b></a><a id="stat" href="index.html#status" aria-live="polite"><i></i><span>Checking</span></a><nav aria-label="Main">{nav}</nav></div></header>
<main>{body}</main>
<footer><div class="wrap"><img src="img/glovecraft.webp" alt="GloveCraft" width="110" height="110"><div><p>Cobblemon: Beyond the Badge is a community Minecraft server run by GloveCraft. <a href="{DISCORD}">Join the Discord</a> or read the <a href="changelog.html">changelog</a>.</p><p>A fan project. Not affiliated with or endorsed by Mojang, Microsoft, Nintendo, Game Freak, Creatures, The Pokémon Company or the Cobblemon team. Live status by <a href="https://mcstatus.io">mcstatus.io</a>.</p></div></div></footer>
<script>document.querySelector('nav [aria-current]')?.scrollIntoView({{inline:'center',block:'nearest'}})</script>
<script src="assets/status.js"></script>
{extra}</body></html>
'''
    # Clean links: GitHub Pages serves pokedex.html at /pokedex
    out=re.sub(r'href="index\.html','href="./',out); out=re.sub(r'href="([a-z]+)\.html',r'href="\1',out)
    open(f'{ROOT}/{name}.html','w',encoding='utf-8').write(out)

def one(v):
    n=100/v
    if n<1.5: return 'most spawns there'
    k=10**max(0,len(str(int(n)))-2); return f'1 in {round(n/k)*k:,}'
def best(p):
    if not p['w']: return None
    return p['w'][0]
def where(p):
    w=best(p)
    if w: return e(w[0])+(f', {w[1].lower()}' if w[1]!='Land' else '')+(f'<br><small>{e(w[4])}</small>' if w[4] else '')
    if p['f']: return 'Restore from '+e(p['f'][0])
    if p['pre']: return 'Evolve '+link(p['pre'])
    return 'Not available right now'
def link(i): return f'<a href="pokedex.html#{i}">{e(BY[i]["name"])}</a>'
def odds(p): return one(best(p)[2]) if best(p) else ''

COPY='''<script>{const b=document.getElementById('copy');b&&(b.onclick=()=>navigator.clipboard.writeText(b.dataset.ip).then(()=>b.textContent='Copied',()=>b.textContent='Select the address to copy it'))}</script>'''
PLACES=[('gate-ruin','Gate Ruin','Forests, plains, snow and deserts','A broken golden arch full of purple glass. Rare, and guarded by skeletons.','Two of the best chests in the Overworld','Unown, Golett, Baltoy'),
('watchtower','Watchtower','Forests, plains, snow and deserts','Four floors, with zombies and skeletons on the way up.','The best chest is on the roof','Skarmory, Honedge, Hoothoot'),
('end-observatory','The Observatory','The outer End islands','A purple dome with a telescope pointed at the dark.','Diamonds, gold coins, and a chance at a shulker shell','Elgyem, Beheeyem, Lunatone, Clefairy'),
('trainers-rest','Trainer’s Rest','Forests, plains and snow','A red-roofed cabin with beds, a PC and a Healing Machine.','Poké Balls, potions and candies','Happiny, Meowth, Herdier'),
('crashed-plane','Crashed Plane','Open country almost anywhere','Look for the smoke. Everybody walked away, even Gus.','Iron, rockets and aircraft parts','Drifloon, Magnemite, Starly'),
('forgotten-vault','Forgotten Vault','Deep underground, anywhere','Four monster spawners around a crystal. Bring armor and light.','Diamonds, enchanted books and gold coins','Golett, Bronzor, Sableye, Spiritomb'),
('abandoned-station','Abandoned Station','Forests, plains and deserts','An old platform beside broken track.','Rails, minecarts, coal and coins','Magnemite, Klink, Rolycoly'),
('market-stalls','Abandoned Market','Plains, savanna and light forest','Three striped stalls around a well. Back soon, says the sign.','Emeralds, coins and sometimes a Chisel','Meowth, Persian, Furfrou'),
('watchers-camp','Watcher’s Camp','Forests, plains and snow','Two tents and a fire that somebody still feeds.','Food, arrows, Poké Balls and coins','Growlithe, Hoothoot'),
('wayshrine','Wayshrine','Almost any land, with desert and snow versions','Four pillars around a glowing crystal.','Candies, lapis and amethyst','Natu, Solosis, Espeon')]

# ---------------------------------------------------------------- home
picks=''.join(f'<a class="shot" href="places.html#{i}"><img src="img/{i}.webp" alt="" loading="lazy"><b>{n}</b></a>' for i,n,*_ in PLACES[:6])
nq=sum(len(c['q']) for c in QUESTS)
page('index','Home','A Cobblemon server with towns, trains, planes, RPG stats, 386 story quests and a searchable Pokédex with real spawn odds.',f'''
<style>.hero{{position:relative;background:#160d30;color:#fff}}.hero img{{width:100%;height:min(74vh,46vw);min-height:560px;object-fit:cover;object-position:0 0}}.hero .over{{position:absolute;inset:auto 0 0;padding-block:120px 34px;background:linear-gradient(0deg,#160d30f2 45%,#160d3000)}}.hero h1{{font-size:clamp(40px,6vw,66px)}}.join{{display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin-top:20px}}.join code{{font-size:18px;background:#fff;color:#24134d;padding:10px 16px}}
.facts{{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:22px}}.facts b{{display:block;font:400 62px/1 "Jersey 10",sans-serif;color:var(--link)}}
.shots{{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(46%,170px),1fr));gap:18px;margin-top:26px}}.shot{{text-align:center;text-decoration:none;color:inherit}}.shot img{{height:150px;width:100%;object-fit:contain}}
.two{{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:40px}}@media(max-width:700px){{.hero img{{height:auto;min-height:0;aspect-ratio:1}}.hero .over{{position:static;padding-block:18px 34px;background:none}}}}</style>
<section class="hero"><picture><source media="(max-width:700px)" srcset="img/hero-small.webp"><img src="img/hero.webp" alt="Cobblemon: Beyond the Badge logo over a temple in a green valley" width="1920" height="1080"></picture>
<div class="over"><div class="wrap"><h1>Catch them, then build the world around them</h1><div class="join"><code>{IP}</code><button id="copy" data-ip="{IP}">Copy address</button><a class="btn quiet" href="start.html">How to join</a><a class="btn quiet" href="{DISCORD}">Discord</a></div></div></div></section>
{band('<div id="status"><h2>Checking the server</h2><p>One moment.</p></div>','violet')}
{band(f'<div class="facts"><div><b>{len(DEX):,}</b>Pokémon in the Pokédex</div><div><b>{nq}</b>quests with story and coins</div><div><b>10</b>structures made for this server</div><div><b>20</b>bosses with gold rewards</div></div>','tint')}
{band(f"""<div class="two"><div><h2>Find any Pokémon</h2><p class="lead" style="margin-top:12px">The Pokédex lists where each one spawns here, with the real odds from the server’s own spawn table. Pick a place to see what lives there, and tick off what you’ve caught.</p><p><a class="btn" href="pokedex.html">Open the Pokédex</a></p></div><div>{table(['Popular searches',''],[['<a href="pokedex.html?group=legend&sort=easy">Legendaries, easiest first</a>','94'],['<a href="pokedex.html?group=starter">Starters</a>','27'],['<a href="pokedex.html?group=ub">Ultra Beasts and Paradox</a>',str(sum(p['k'] in('ultra beast','paradox') for p in DEX))],['<a href="pokedex.html?place=The+End&sort=easy">What spawns in the End</a>',str(sum(any(w[0]=='The End' for w in p['w']) for p in DEX))]],(1,))}</div></div>""")}
{band(f'<h2>Ten places the maps forgot</h2><p class="lead" style="margin-top:12px">Each has its own loot, lore book and wild Pokémon.</p><div class="shots">{picks}</div><p style="margin-top:26px"><a class="btn" href="places.html">See all ten</a></p>','tint')}
{band('<div class="two"><div><h3>Build a town</h3><p>Found a town, claim land, rent it out, then join other towns as a nation. Run a shop in the Market Square while you’re away.</p><p><a href="towns.html">Towns, money and shops</a></p></div><div><h3>Fly it or rail it</h3><p>Start with a pedal-powered gyrodyne and end in a fighter jet. Or lay track between two towns and run the trains.</p><p><a href="travel.html">Planes and trains</a></p></div><div><h3>Become a hero</h3><p>Spend XP on Strength, Dexterity, Vitality and Endurance, hire guards, and work through Thorne’s list of bosses.</p><p><a href="heroes.html">Stats and bosses</a></p></div></div>')}''',COPY)

# ---------------------------------------------------------------- start
page('start','Start here','How to join Cobblemon: Beyond the Badge, what is in the starter kit and what to do on your first day.',head('Start here','From zero to your first catch, in about ten minutes of play.',toc([('join','Join'),('kit','Starter kit'),('first','First day'),('keys','Keys'),('help','Fix a problem')]))+
band(f'''<h2 id="join">Join the server</h2><ol><li>Install the CurseForge app and add the <b>Beyond the Badge {VERSION}</b> modpack. The link is on our <a href="{DISCORD}">Discord</a>.</li><li>Give Minecraft at least 6 GB of memory in CurseForge’s settings. 8 GB is better.</li><li>Press Play, then open Multiplayer. The server is already on the list.</li><li>Not there? Add it yourself with the address <code>{IP}</code></li></ol><p><button id="copy" data-ip="{IP}">Copy address</button></p>''')+
band('<h2 id="kit">Your starter kit</h2><p>Everyone gets this once, the first time they join.</p>'+table(['Kind','What you get'],[['Tools','Stone sword, pickaxe and axe'],['Armor','Leather chestplate and boots'],['Supplies','A backpack, a bed, 16 bread and 32 torches'],['Pokémon','10 Poké Balls, 3 Potions and a Revive'],['Money','5 iron coins'],['Reading','A welcome book from Prof. Maren Holloway']]),'tint')+
band('''<h2 id="first">Your first day</h2><ol><li>You start in the lobby. Walk through the gate to enter the world.</li><li>Pick your first partner Pokémon when the game asks.</li><li>Open the quest book from your inventory. The Welcome and Journey chapters teach the rest and pay you in coins.</li><li>Find a spot you like, or type <code>/rtp</code> to jump somewhere random.</li><li>Type <code>/sethome</code> so you can always get back, then <code>/claim here</code> to protect the land.</li><li>Type <code>/daily</code> every day. Day 7 pays a Legendary Key.</li></ol>''')+
band('<h2 id="keys">Keys worth knowing</h2>'+table(['Key','What it does'],[['<kbd>Y</kbd>','Open your stats and spend levels'],['<kbd>;</kbd>','Hire a guard'],['<kbd>\'</kbd>','Lock on to an enemy'],['<kbd>V</kbd>','Open your wallet, once you wear one'],['<kbd>K</kbd>','Turn shaders on or off'],['<kbd>R</kbd>','Get out of an aircraft']]),'tint')+
band(f'<h2 id="help">Fix a problem</h2><details><summary>The game is slow</summary><p>Press <kbd>K</kbd> to turn shaders off. Then lower render distance in Video Settings.</p></details><details><summary>It says my mods don’t match</summary><p>Update the modpack to {VERSION} in CurseForge. The server and your game need the same version.</p></details><details><summary>I lost my things when I died</summary><p>Type <code>/back</code> to return to where you died. If a friend is close, they can revive you before you bleed out.</p></details><details><summary>Something else</summary><p>Ask on <a href="{DISCORD}">Discord</a> and say what you were doing when it happened.</p></details>'),COPY)

# ---------------------------------------------------------------- pokedex
opt=lambda o:''.join(f'<option value="{v}">{t}</option>' for v,t in o)
sel=lambda i,l,o:f'<label>{l}<select id="{i}">{opt(o)}</select></label>'
page('pokedex','Pokédex','Search all Pokémon on the server by type, place, rarity and generation, with real spawn odds.',f'''
<style>.f{{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin-top:22px}}.f label{{font-weight:600;font-size:14.5px;display:grid;gap:5px}}.f input,.f select{{font:16px Figtree,sans-serif;min-height:46px;padding:8px 12px;border:0;border-radius:8px;width:100%;background:#fff;color:#1d1436;color-scheme:light}}.f .q{{grid-column:1/-1}}
.dex{{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,212px),1fr));gap:14px;margin-top:18px}}.mon{{display:grid;justify-items:start;align-content:start;gap:5px;text-align:left;background:var(--soft);color:var(--ink);padding:14px 16px;font-weight:400;font-size:14.5px;line-height:1.4;border-top:7px solid var(--c)}}.mon:hover{{background:var(--line)}}.mon b{{font:400 28px/1 "Jersey 10",sans-serif}}.mon i,.mon em{{font-style:normal;color:var(--dim)}}.bar{{display:flex;flex-wrap:wrap;gap:12px;justify-content:space-between;align-items:center}}.bar p{{margin:0;font-weight:700}}
dialog{{border:0;padding:0;border-radius:14px;width:min(640px,94vw);max-height:90vh;background:var(--bg);color:var(--ink)}}dialog::backdrop{{background:#0d0620c4}}.top{{background:var(--c);color:#fff;padding:20px 24px 14px}}.top form{{float:right}}.top i{{font-style:normal;font-weight:600}}.top p{{margin:10px 0 0}}.top .ty{{background:#0006}}.in{{padding:20px 24px 28px}}dl{{display:grid;grid-template-columns:auto 1fr;gap:6px 18px;margin:18px 0}}dt{{color:var(--dim)}}dd{{margin:0;font-weight:600}}.in h3{{margin:22px 0 8px}}.st{{display:grid;grid-template-columns:auto 1fr auto;gap:6px 12px;align-items:center}}.st u{{height:12px;background:var(--soft);border-radius:6px;overflow:hidden;text-decoration:none}}.st s{{display:block;height:100%;background:#7d4fe0}}</style>
{band(f"""<h1>Pokédex</h1><p class="lead" style="margin-top:12px">Every Pokémon on the server. Tap one for its spawns, evolutions and stats.</p><div class="f"><label class="q">Search by name or number<input id="q" type="search" placeholder="Try Eevee or 133" autocomplete="off"></label>{sel('place','Where',[('','Anywhere')])}{sel('type','Type',[('','Any type')])}{sel('group','List',[('','All Pokémon'),('legend','Legendary and mythical'),('ub','Ultra Beasts and Paradox'),('starter','Starters'),('fossil','Fossils and lab'),('evolve','Evolution only'),('alpha','Can be an alpha'),('none','Not available'),('caught','Caught by me'),('missing','Still missing')])}{sel('rarity','Rarity',[('','Any rarity'),('0','Common'),('1','Uncommon'),('2','Rare'),('3','Ultra-rare')])}{sel('gen','Generation',[('','Any')]+[(i,f'Generation {i}') for i in range(1,10)]+[('0','New to this server')])}{sel('sort','Sort by',[('n','Number'),('name','Name'),('easy','Easiest to find'),('hard','Hardest to find'),('stats','Strongest stats')])}</div>""",'violet')}
{band('<div class="bar"><p id="count" role="status">Loading the Pokédex</p><button id="clear" class="quiet">Clear filters</button></div><div id="dex" class="dex"></div><p style="margin-top:26px"><button id="more" hidden>Show more</button></p><noscript><p>The Pokédex needs JavaScript. The <a href="lists.html">lists</a> work without it.</p></noscript>')}
{band('<h2>How to read the odds</h2><p style="margin-top:12px">Each chance is for one wild spawn in that place, in clear weather. The game tries to spawn Pokémon around every player about once a second, so 1 in 1,000 is less than it sounds. For fishing, it’s the chance per catch.</p><p>Any wild Pokémon has a 1 in 8,192 chance of being shiny. The numbers come from the '+VERSION+' spawn table and change if the server’s settings do. Forms and regional variants are counted under the main species.</p>','tint')}
<dialog id="card" aria-label="Pokémon details"></dialog>''','<script src="assets/pokedex.js"></script>')

# ---------------------------------------------------------------- lists
ST='bulbasaur charmander squirtle chikorita cyndaquil totodile treecko torchic mudkip turtwig chimchar piplup snivy tepig oshawott chespin fennekin froakie rowlet litten popplio grookey scorbunny sobble sprigatito fuecoco quaxly'.split()
hard=lambda p:-(best(p)[2] if best(p) else -1)
L=[('legendary','Legendary Pokémon',[p for p in DEX if p['k']=='legendary'],'Easiest first.',True),('mythical','Mythical Pokémon',[p for p in DEX if p['k']=='mythical'],'Easiest first.',True),('ultra','Ultra Beasts',[p for p in DEX if p['k']=='ultra beast'],'Easiest first.',True),('paradox','Paradox Pokémon',[p for p in DEX if p['k']=='paradox'],'Easiest first.',True),('starters','Starters',[BY[i] for i in ST],'All 27, if you missed the one you wanted.',False),('fossils','Fossils and lab Pokémon',[p for p in DEX if p['f']],'Build a Fossil Analyzer and a Restoration Tank, then put these in.',False),('evolve','Only by evolving',[p for p in DEX if not p['w'] and p['pre']],'These never appear in the wild here.',False),('custom','New to this server',[p for p in DEX if p['n']>1025],'Three Pokémon that come with the Shopfront mod.',False),('missing','Not available right now',[p for p in DEX if not p['w'] and not p['pre'] and not p['f']],'No wild spawn, evolution or fossil leads to these.',False)]
body=''
for n,(i,t,P,note,srt) in enumerate(L):
    if srt: P=sorted(P,key=hard)
    if i=='fossils': tb=table(['Pokémon','Put in the tank','In the wild'],[[link(p['id']),'<br>'.join(e(f) for f in p['f']),(where(p) if p['w'] else 'No')] for p in P])
    elif i=='evolve': tb=table(['Pokémon','Evolves from','How'],[[link(p['id']),link(p['pre']),e(next((x[1] for x in BY[p['pre']]['ev'] if x[0]==p['id']),'')).capitalize()] for p in P])
    elif i in('missing','custom'): tb=table(['Pokémon','Type'],[[link(p['id']),' / '.join(p['t']).capitalize()] for p in P])
    else: tb=table(['Pokémon','Best place','Chance per spawn'],[[link(p['id']),where(p),odds(p)] for p in P],(2,))
    body+=band(f'<h2 id="{i}">{t} <small style="color:var(--dim)">{len(P)}</small></h2><p style="margin-top:8px">{note}</p>{tb}','tint' if n%2 else '')
page('lists','Lists','Legendary, mythical, Ultra Beast, Paradox, starter and fossil Pokémon with their best places and odds.',head('Lists','The Pokémon people ask about most, with the best place to look for each.',toc([(i,t) for i,t,*_ in L]))+body)

# ---------------------------------------------------------------- places
page('places','Places','Ten custom structures on the server: where they appear, what is inside and which Pokémon live there.',head('Ten places the maps forgot','They were built for this server and only appear in land nobody has explored yet. An Explorer’s Compass can search for each by name.')+
''.join(band(f'<div class="pl"><img src="img/{i}.webp" alt="{e(n)}" loading="lazy"><div><h2 id="{i}">{n}</h2><p class="lead" style="margin-top:10px">{d}</p><dl><dt>Where</dt><dd>{w}</dd><dt>Loot</dt><dd>{l}</dd><dt>Pokémon</dt><dd>{q}</dd></dl></div></div>','tint' if k%2 else '') for k,(i,n,w,d,l,q) in enumerate(PLACES))+
'<style>.pl{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:40px;align-items:center}.pl img{max-height:380px;width:100%;object-fit:contain}.pl dl{display:grid;grid-template-columns:auto 1fr;gap:8px 20px;margin:0}.pl dt{color:var(--dim)}.pl dd{margin:0;font-weight:600}</style>'+
band('<h2>Before you go</h2><p style="margin-top:12px">Stepping inside one completes its quest in the Explorer chapter and earns an advancement. Find all ten for 8 gold coins and an enchanted golden apple. Most chests are per player, so everyone in your group gets their own loot.</p>','violet'))

# ---------------------------------------------------------------- quests
DESC={'Welcome':'The basics, and who is who.','Journey':'The main story. Prof. Maren Holloway, her missing friend Corin, and the eight Seals.','Money':'Earn, bank and spend coins.','Town Life':'Homes, towns, nations and shops.','Planes and Trains':'Captain Wren flies. Gus swears by rails.','Heroes':'Stats, guards and Thorne’s list of bosses.','Explorer':'Find the ten forgotten places.','Medicine':'Potions, vitamins and battle items.','Berries':'Grow and use berries.','Evolutions':'Stones and evolution items.','Battle':'Held items for serious battles.','Mints':'Change how a Pokémon grows.','Mega Stones':'Mega Evolution.','Forms':'Alternate forms.','Legendary':'The stories behind the legends.'}
def qs(c):
    named=[q for q in c['q'] if q[0]]
    b=table(['Quest','Goal','Coins'],[[e(a),e(s if s and s!='Reward' else ''),r] for a,s,r in named],(2,)) if len(named)>len(c['q'])/2 else f'<p>{len(c["q"])} short quests, each for one item. Open the chapter in your quest book to see them.</p>'
    return f'<details><summary>{e(c["title"])} <small style="color:var(--dim);font-weight:600">{len(c["q"])} quests</small></summary><p>{DESC.get(c["title"],"")}</p>{b}</details>'
page('quests','Quests',f'All {nq} quests on the server by chapter, with goals and coin rewards.',head(f'{nq} quests, one long story','Every quest pays coins and tells a piece of the story. Open a chapter to see its quests. The names hold a few small spoilers.')+
band('<h2>Main chapters</h2>'+''.join(qs(c) for c in QUESTS if not c['group']))+band('<h2>Cobblemon chapters</h2>'+''.join(qs(c) for c in QUESTS if c['group']),'tint'))

# ---------------------------------------------------------------- heroes
hero={q[1]:q for c in QUESTS if c['title']=='Heroes' for q in c['q']}; jour=[q for c in QUESTS if c['title']=='Journey' for q in c['q']]
SEAL=['Amethyst Crab','Wadjet','Kobolediator','Netherite Monstrosity','Harbinger','Ancient Remnant','Ender Guardian','Scylla']
seal=sorted((q for q in jour if any(s in q[1] for s in SEAL)),key=lambda q:int(q[2].split()[0])); assert len(seal)==8,seal
BOSS=[('Frostmaw','Snowy lands, asleep'),('Umvuthi, the Sunbird','Savanna'),('Ferrous Wroughtnaut','Underground chamber. Hit it from behind'),('Night Lich','A tower in the cold'),('Warden','Ancient City'),('Nether Gauntlet','Nether arena'),('Void Blossom','A cave near the bottom of the world'),('Wither','Summon it with soul sand and skulls'),('Obsidilith','The End'),('The Leviathan','Sunken City on the ocean floor'),('Maledictus','Follow the Cursed Eye'),('Ignis','Follow the Flame Eye, in the Nether')]
page('heroes','Stats and bosses','RPG stats, hired guards and 20 bosses with their locations and gold coin rewards.',head('Stats, guards and bosses','Get stronger, bring help, then go looking for trouble.',toc([('stats','Stats'),('guards','Guards'),('seals','The eight Seals'),('list','Thorne’s list')]))+
band('<h2 id="stats">Stats</h2><p>Press <kbd>Y</kbd> to spend XP levels. The first point costs 2 levels and each one after costs a little more. Every stat stops at 20.</p>'+table(['Stat','Each point gives','At 20'],[['Strength','+0.15 attack damage','+3 damage'],['Dexterity','Faster swings and a little more speed','+0.4 attack speed'],['Vitality','+1 health','10 extra hearts'],['Endurance','+0.25 armor and some knockback resistance','+5 armor']]))+
band('<h2 id="guards">Guards</h2><p style="margin-top:12px">Press <kbd>;</kbd> to hire a guard for 5 gold coins a day. You can have two at once. If a friend goes down in a fight, stay close and revive them before they bleed out.</p>','tint')+
band('<h2 id="seals">The eight Seals</h2><p>These bosses are the main story. Beat them through the Journey chapter.</p>'+table(['Boss','Quest','Reward'],[[e(q[1]),e(q[0]),q[2]] for q in seal],(2,)))+
band('<h2 id="list">Thorne’s list</h2><p>Optional fights from the Heroes chapter. There are three paths, and each one gets harder.</p>'+table(['Boss','Where','Reward'],[[e(b),e(w),hero[b][2]] for b,w in BOSS],(2,)),'tint'))

# ---------------------------------------------------------------- towns
page('towns','Towns and money','How coins, wallets, land claims, towns, nations, shops and crates work.',head('Towns, money and shops','Coins run everything here. This is how to earn them and what to spend them on.',toc([('coins','Coins'),('claims','Land'),('town','Towns'),('shops','Shops'),('crates','Crates')]))+
band('<h2 id="coins">Coins</h2><p>Ten of one coin make one of the next: copper, iron, gold, emerald, diamond, netherite. Coins can’t be crafted. Earn them from quests, mobs, chests, daily rewards, votes and trading.</p>'+table(['Money tool','What it’s for'],[['Copper Wallet','Carries coins. Press <kbd>V</kbd> to open it'],['Iron Wallet','Also swaps coins for bigger ones'],['Gold Wallet','Also picks up coins for you'],['Netherite Wallet','Also reaches your bank account anywhere'],['ATM','Swaps coins and opens your bank account']]))+
band('<h2 id="claims">Protect your land</h2><p style="margin-top:12px">Stand in your base and type <code>/claim here</code>. Only you and people you trust can build or open chests there. More land costs 1 gold a chunk.</p>','tint')+
band('<h2 id="town">Towns and nations</h2>'+table(['What','Cost','Command'],[['Found a town','10 gold','<code>/town new &lt;name&gt;</code>'],['Claim the next chunk','1 gold from the town bank','<code>/town claim</code>'],['Claim an outpost','5 gold','<code>/town claim outpost</code>'],['Pay into the bank','','<code>/town deposit 5g</code>'],['Invite someone','Free','<code>/town invite &lt;player&gt;</code>'],['Found a nation','50 gold from the town bank','<code>/nation new &lt;name&gt;</code>']])+'<p style="margin-top:16px">A town starts with 8 chunks and gets 4 more for each resident after the mayor. Bigger towns earn better titles, bonus land and outposts.</p>')+
band('<h2 id="shops">Shops</h2><p style="margin-top:12px">Type <code>/market</code> to visit the Market Square. Rent a plot at the Plot Office, from 10 gold a week, then put a Trading Core on a counter and set your prices. It keeps selling while you’re offline. <code>/market directory</code> searches every shop and <code>/market wanted</code> shows what people want to buy.</p>','tint')+
band('<h2 id="crates">Crates</h2>'+table(['Crate','How to get a key','Best prizes'],[['Vote','Vote with <code>/vote</code>, or daily day 6','Lucky Egg, Legendary Key'],['Trainer','Daily days 3 and 6. Open it from <code>/crates</code>','Leftovers, Destiny Knot'],['Legendary','A 7-day streak of dailies or votes','Master Ball, Beacon, The Watcher’s Blade']])+'<p style="margin-top:16px">Left-click a crate in the lobby to see every prize and its exact odds.</p>'))

# ---------------------------------------------------------------- travel
page('travel','Planes and trains','Aircraft and railways on the server, from the gyrodyne to fighter jets and diesel locomotives.',head('Planes and trains','Captain Wren says fly. Gus says there’s no turbulence on a rail.')+
band('<h2>In the air</h2>'+table(['Aircraft','Good for','Good to know'],[['Gyrodyne','Your first flight','No fuel. You power it yourself'],['Airship','Learning to fly','Slow and easy to steer'],['Cargo Airship','Moving house','Carries a storage room, burns a lot of fuel'],['Biplane','Getting there fast','Needs a long runway'],['Bamboo Hopper','Landing on water','Three seats and floats'],['Economy and Scarlet planes','Cheap trips and showing off','From Man of Many Planes'],['Civilian planes and helicopters','Long trips','<kbd>G</kbd> moves the landing gear'],['Fighter jets','Speed','<kbd>H</kbd> moves the landing gear']])+'<p style="margin-top:16px">Every aircraft starts with a Hull, and most need an Engine. Engines burn furnace fuel like coal. Press <kbd>R</kbd> to get out.</p>')+
band('<h2>On the rails</h2><ol><li>Craft the Train Guide. It explains tracks and how to run trains.</li><li>Lay a loop, or join two places you visit often.</li><li>Start with a clockwork locomotive, then move up to steam and diesel.</li><li>Hook on cars for items, fluids, animals or passengers.</li><li>Build a station. Connect two towns to finish the Railway Tycoon quest.</li></ol>','tint')+
band('<h2>The quick way</h2><p style="margin-top:12px"><code>/home</code>, <code>/warp</code>, <code>/tpa</code> and <code>/spawn</code> all work after you stand still for 5 seconds. <code>/rtp</code> takes you somewhere random, once every 10 minutes. Waystones work too.</p>'))

# ---------------------------------------------------------------- commands
CMD=[('Getting around',[('/lobby','Visit the lobby and its crates'),('/spawn','Go to spawn'),('/sethome [name]','Save a home. You get three'),('/home [name]','Go home'),('/rtp','Go somewhere random'),('/tpa &lt;player&gt;','Ask to join a player'),('/back','Go back to where you were, or where you died'),('/warps','See the server’s warps')]),
('Money and shops',[('/balance','See your money'),('/pay &lt;player&gt; &lt;amount&gt;','Pay someone, such as 5g'),('/lctrade &lt;player&gt;','Trade safely'),('/lcbaltop','See who’s richest'),('/market','Visit the Market Square'),('/market directory','Search every shop'),('/market wanted','See buy orders')]),
('Rewards',[('/daily','Claim your daily reward'),('/vote','See the voting links'),('/keys','Check your crate keys'),('/crates','See every crate and its prizes')]),
('Land and towns',[('/claim here','Protect the chunk you’re in'),('/town','Open the town screen'),('/town new &lt;name&gt;','Found a town'),('/town deposit &lt;amount&gt;','Pay into the town bank'),('/nation new &lt;name&gt;','Found a nation'),('/mail send &lt;player&gt; &lt;message&gt;','Send a letter')]),
('Everything else',[('/rules','Read the rules'),('/rulebook','Get the rules as a book'),('/workbench','Open a crafting table anywhere'),('/trash','Throw items away'),('/afk','Say you’re away'),('/seen &lt;player&gt;','See when someone was last on'),('/playtime','See how long you’ve played')])]
page('commands','Commands','Every player command on the server, grouped by what it does.',head('Commands','Type these in chat. Words in angle brackets are for you to fill in, and square brackets are optional.')+''.join(band(f'<h2>{t}</h2>'+table(['Command','What it does'],[[f'<code>{a}</code>',b] for a,b in r]),'tint' if i%2 else '') for i,(t,r) in enumerate(CMD)))

# ---------------------------------------------------------------- rules
RULES=[('Be kind','No hate speech, harassment, bullying or threats.'),('Keep chat clean','No spam, adult content or advertising other servers.'),('Protect privacy','Never share anyone’s personal information, including your own.'),('No griefing or stealing','Leave other players’ builds, chests and Pokémon alone, claimed or not.'),('Fight fair','Only fight players who agree to it, or during a war between nations.'),('No cheating','No hacks, x-ray, auto-clickers or duping. Report bugs to staff.'),('Keep the server fast','No lag machines. Keep farms small and turn them off when you leave.'),('Trade honestly','No scams, and never sell anything from the server for real money.'),('Respect other trainers','Don’t interrupt someone’s battle or take the Pokémon they’re catching.'),('Listen to staff','Staff have the final say. To appeal, message a staff member on Discord.')]
page('rules','Rules','The ten rules of Cobblemon: Beyond the Badge.',head('Server rules','Ten rules. By playing here, you agree to them.')+band('<ol class="ru">'+''.join(f'<li><h3>{a}</h3><p>{b}</p></li>' for a,b in RULES)+'</ol><style>.ru{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:22px 50px;padding-left:1.6em}.ru li::marker{font:400 28px "Jersey 10",sans-serif;color:var(--link)}.ru p{margin:4px 0 0}</style>')+band(f'<h2>If a rule is broken</h2><p style="margin-top:12px">It can mean a warning, a mute, a temporary ban or a permanent ban. Serious cases skip straight to a ban. The <a href="{DISCORD}">Discord</a> has its own rules for chat and voice.</p>','tint'))

# ---------------------------------------------------------------- mods
kind=lambda u:u.split('/')[4]
mm=[m for m in MODS if kind(m[2])=='mc-mods'];other=[m for m in MODS if kind(m[2])!='mc-mods']
li=lambda M:'<ul class="ml">'+''.join(f'<li><a href="{e(u)}">{e(n)}</a> <small>{e(a)}</small></li>' for n,a,u in M)+'</ul>'
page('mods','Mods',f'The full list of mods in Beyond the Badge {VERSION}, with links to their authors.',head(f'{len(mm)} mods','Beyond the Badge exists because these people made and shared their work. Follow a link to support them.')+
band('<label for="mq" style="font-weight:700">Search the mods</label><input id="mq" type="search" placeholder="Name or author" autocomplete="off" style="display:block;width:100%;max-width:460px;font:16px Figtree,sans-serif;padding:11px 14px;margin-top:6px;border:2px solid var(--line);border-radius:8px;background:var(--bg);color:var(--ink)">'+li(mm)+'<style>.ml{columns:300px;column-gap:36px;list-style:none;padding:0;margin-top:22px}.ml li{break-inside:avoid;padding:6px 0;line-height:1.35}.ml small{color:var(--dim);display:block}</style>')+(band('<h2>Resource packs and shaders</h2>'+li(other),'tint') if other else ''),"<script>{const q=document.getElementById('mq'),l=[...document.querySelectorAll('.ml li')];q.addEventListener('input',()=>{const v=q.value.trim().toLowerCase();l.forEach(x=>x.hidden=!x.textContent.toLowerCase().includes(v))})}</script>")

# ---------------------------------------------------------------- changelog
page('changelog','Changelog','What changed in each version of Beyond the Badge.',head('Changelog',f'The latest version is {VERSION}. Back up your world before you update.')+band(f'''<h2>{VERSION}</h2>
<h3 style="margin-top:22px">New</h3><ul><li>92 new quests in 5 new chapters: Money, Town Life, Planes and Trains, Heroes and Explorer</li><li>Story, lore and coin rewards on every quest</li><li><a href="places.html">Ten new structures</a> with their own loot and Pokémon</li><li>A <a href="start.html#kit">starter kit</a> for every player</li><li><a href="heroes.html">RPG stats</a>, hired guards and 12 boss hunts</li><li>A Trainer Crate, and Cobblemon prizes in every crate</li><li>Rechiseled, for hundreds of new building blocks</li><li><code>/rules</code> and <code>/rulebook</code></li><li>Recipes for saddles, name tags and leather</li></ul>
<h3 style="margin-top:22px">Changed</h3><ul><li>Coins can no longer be minted</li><li>Daily rewards start over after day 7</li><li>Teleports take 5 seconds of standing still</li><li>8 quest goals are now L_Ender’s Cataclysm bosses</li></ul>
<h3 style="margin-top:22px">Fixed</h3><ul><li>A server crash when a raid ended</li><li>Water Dojo rewards that never loaded</li></ul>
<h3 style="margin-top:22px">Removed</h3><ul><li>Applied Energistics 2, AE2 Wireless Terminals and GuideME</li><li>Twilight Forest and its Dungeons and Villages add-on</li><li>Deeper and Darker, Ecologics, Kobolds!, Ribbits and Goblin Traders</li><li>Cobblemon Raid Dens and its icons</li><li>The Realistic Nature, Flora and Woods resource packs</li></ul>'''))
print('built',len([f for f in os.listdir(ROOT) if f.endswith('.html')]),'pages')
