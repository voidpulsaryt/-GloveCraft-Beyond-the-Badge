#!/usr/bin/env python3
"""Turns a dump of the running game (dexdump.json) and its language files into the breeding, drop and move data the site uses.
Usage: python3 tools/gamedata.py dexdump.json lang.json"""
import json,sys,os,functools
R=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'data'); G=json.load(open(sys.argv[1])); L=json.load(open(sys.argv[2])); M=G['mons']
DEX=json.load(open(f'{R}/pokedex.json')); ID={p['id'] for p in DEX}; BYN={p['name'].lower():p['id'] for p in DEX}
key={}
for k,m in M.items():
    i=k if k in ID else BYN.get(m['name'].lower()) or next((x for x in ID if k.endswith(x) and x in('pennypig','cratling','awnmit')),None); assert i,k
    key[k]=i
assert len(set(key.values()))==len(M)==len(ID)
save=lambda n,d:json.dump(d,open(f'{R}/{n}.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
def baby(k):
    if k=='manaphy': return 'phione'
    while M[k].get('pre') in M: k=M[k]['pre']
    return k
abil=lambda a:L.get('cobblemon.ability.'+a,a.title())
SPE={'hp':'HP','atk':'Attack','def':'Defence','spa':'Sp. Atk','spd':'Sp. Def','spe':'Speed'}
B={}
for k,m in M.items():
    f=-1 if m['male']<0 else round((1-m['male'])*100,1)
    B[key[k]]={'g':m['eg'],'c':m['cyc'],'f':f,'b':key[baby(k)],'e':sorted(m['em']),'a':[abil(x) for x in m['ab'].get('LOWEST',[])],'h':[abil(x) for x in m['ab'].get('LOW',[])],'k':m['catch'],'v':[[SPE.get(s,s),n] for s,n in m['ev'].items()]}
save('breed',B)
# moves: names, plus what each Pokemon learns by level
used={x for m in M.values() for x in m['em']}|{x for m in M.values() for _,x in m['lv']}
save('moves',{'m':{k:[v[0],v[1].lower(),v[2],int(v[3]) if v[3]>0 else 0,int(v[4]) if v[4]>0 else 0] for k,v in G['moves'].items() if k in used},'l':{key[k]:sorted(m['lv'],key=lambda x:x[0]) for k,m in M.items()}})
# drops: the game walks the list again and again until it has given out `amount` items, and gives each entry at most once
def chances(E,amount):
    P=tuple(min(1,max(0,e['p']/100)) for e in E); out=[0.0]*len(P)
    @functools.lru_cache(None)
    def go(left,rolls):
        r=[0.0]*len(P)
        if not rolls or not left: return tuple(r)
        miss=1.0
        for n,i in enumerate(left):
            hit=miss*P[i]; miss*=1-P[i]
            if hit:
                s=go(left[:n]+left[n+1:],rolls-1); r[i]+=hit
                for j in range(len(P)): r[j]+=hit*s[j]
        if miss>1e-12:
            s=go(left,rolls-1)
            for j in range(len(P)): r[j]+=miss*s[j]
        return tuple(r)
    return go(tuple(range(len(P))),amount)
def item(i):
    ns,p=i.split(':'); return L.get(f'item.{ns}.{p}') or L.get(f'block.{ns}.{p}') or p.replace('_',' ').title()
N={};D={}
for k,m in M.items():
    E=m['d']['e']; T={}
    for e,c in zip(E,chances(E,m['d']['max'])):
        a,b=e.get('a',1),e.get('b',1)
        if b<1: continue
        if a<=0: c*=b/(b+1-a) if a==0 else b/(b-a+1); a=1
        if c<=0: continue
        n=item(e['i']); N[n]=e['i']; o=T.get(n); T[n]=(1-(1-o[0])*(1-c),min(a,o[1]),max(b,o[2])) if o else (c,a,b)
    D[key[k]]=sorted(([n,float('%.3g'%(c*100)),a,b] for n,(c,a,b) in T.items()),key=lambda x:-x[1])
save('drops',D)
print(len(B),'breeding,',len(N),'items dropped')
