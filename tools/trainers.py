#!/usr/bin/env python3
"""Makes data/trainers.json: the key trainers of each series and the level cap while you wait for each one.
Usage: python3 tools/trainers.py <unzipped rctmod jar> <unzipped Radical Gyms jar>
START is initialLevelCap in the SERVER's config/rctmod-server.toml. Change it here when it changes there."""
import json,glob,os,sys,functools
START=15
R=sys.argv[1]+'/data/rctmod/'; J=lambda f:json.load(open(f))
single={os.path.basename(f)[:-5]:J(f) for f in glob.glob(R+'mobs/trainers/single/*.json')}
single.update({os.path.basename(f)[:-5]:J(f) for f in glob.glob(sys.argv[2]+'/data/rctmod/mobs/trainers/single/*.json')})
group={os.path.basename(f)[:-5]:J(f) for f in glob.glob(R+'mobs/trainers/groups/*.json')}
T={os.path.basename(f)[:-5]:J(f) for f in glob.glob(R+'trainers/*.json')}; default=J(R+'mobs/trainers/default.json')
def mob(t):
    if t in single: return single[t]
    g=[x for x in group if t==x or t.startswith(x+'_')]; return group[max(g,key=len)] if g else default
M={t:mob(t) for t in T}; INIT=START
def series(s):
    N={t for t in T if not M[t].get('series') or s in M[t]['series']}
    suc={t:set() for t in N};anc={t:set() for t in N};sib={t:set() for t in N}
    for t in N:
        for x in M[t].get('substitutes',[]):
            if x in N: sib[t].add(x)
        for g in M[t].get('requiredDefeats',[]):
            g=[x for x in g if x in N]
            for x in g: suc[t].add(x);anc[x].add(t);sib[x]|=set(g)-{x}
    def reach(t,edges,test):
        seen=set();st=[t]
        while st:
            x=st.pop()
            if x in seen: continue
            seen.add(x)
            if test(x): return True
            for e in edges: st+=e[x]
        return False
    alone={t for t in N if not reach(t,[sib],lambda x:suc[x] or anc[x])}
    opt={t for t in N if reach(t,[sib,suc],lambda x:M[x].get('optional',False))}
    @functools.lru_cache(None)
    def lv(t): return max(min(100,max(p['level'] for p in T[t]['team'])),max((lv(x) for g in M[t].get('requiredDefeats',[]) for x in g if x in T),default=0))
    dead=lambda t,D:reach(t,[sib,anc],lambda x:x in D)
    D=set();out=[]
    while True:
        nx=[t for t in N if t not in alone and t not in opt and not dead(t,D) and all(dead(q,D) for q in suc[t])]
        if not nx: break
        m=min(lv(t) for t in nx); t=sorted(x for x in nx if lv(x)==m)[0]; grp=sorted({t}|{x for x in sib[t] if x in nx})
        out.append((max(INIT,m),m,grp,len(nx))); D|=set(grp)
    return out,len(N-alone)

NAMES={'is_cave':'caves','is_plateau':'plateaus','is_mountain':'mountains','is_hill':'hills','is_peak':'mountain peaks','is_underground':'underground','is_badlands':'badlands','is_wasteland':'wastelands','is_savanna':'savanna','is_dense_vegetation':'thick forest','is_lush':'lush areas','is_plains':'plains','is_sparse_vegetation':'open country','is_rare':'rare biomes','is_wet':'wetlands','is_water':'water','is_river':'rivers','is_beach':'beaches','is_spooky':'spooky woods','is_nether':'the Nether','is_end':'the End','is_cold':'cold places','is_forest':'forests','is_swamp':'swamps','is_hot':'hot places','is_jungle':'jungles','has_structure/end_city':'End Cities','has_structure/ancient_city':'Ancient Cities','has_structure/desert_pyramid':'desert pyramids','has_structure/jungle_temple':'jungle temples','has_structure/nether_fortress':'Nether fortresses'}
GYM={'leader_brock_019e':'Pewter Gym','leader_misty_019f':'Cerulean Gym','leader_lt_surge_01a0':'Vermilion Gym','leader_erika_01a1':'Celadon Gym','leader_sabrina_01a4':'Saffron Gym','leader_koga_01a2':'Fuchsia Gym','leader_blaine_01a3':'Cinnabar Gym','leader_clair_004a':'Blackthorn Gym'}
def where(t):
    if t in GYM: return GYM[t]
    L=[NAMES[b] for b in M[t]['biomeTagWhitelist'] if b in NAMES]; s=', '.join(L[:-1])+(' and ' if len(L)>1 else '')+L[-1]
    if t.startswith(('elite_four_agatha','elite_four_bruno','elite_four_lance','elite_four_lorelei','champion_terry')): s='The Kanto League, or '+s
    return s[0].upper()+s[1:]
if __name__=='__main__':
    out={}
    for s in('bdsp','radicalred','unbound'):
        o,_=series(s); out[s]=[[T[g[0]]['name'].replace('Sucessor','Successor').replace('Pokémon Trainer Cedric','Rival Cedric'),where(g[0]),max(p['level'] for p in T[g[0]]['team']),c] for c,m,g,k in o]
    json.dump({'start':START,'series':out},open(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'data/trainers.json'),'w',encoding='utf-8'),ensure_ascii=False,indent=0); print({k:len(v) for k,v in out.items()})
