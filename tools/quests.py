#!/usr/bin/env python3
"""Remakes data/quests.json, data/quest-ids.json and the story texts in data/server.json from the pack's quest book.
Usage: python3 tools/quests.py path/to/overrides/config/ftbquests/quests [--dry]"""
import json,os,re,sys
R=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'data')
def snbt(s):
    i=0;n=len(s)
    def ws():
        nonlocal i
        while i<n and (s[i] in ' \t\r\n,'or s[i]=='#' ):
            if s[i]=='#':
                while i<n and s[i]!='\n': i+=1
            else: i+=1
    def string():
        nonlocal i
        q=s[i]; i+=1; o=''
        while s[i]!=q:
            if s[i]=='\\': i+=1; o+={'n':'\n','t':'\t'}.get(s[i],s[i])
            else: o+=s[i]
            i+=1
        i+=1; return o
    def val():
        nonlocal i
        ws(); c=s[i]
        if c=='{':
            i+=1; o={}
            while True:
                ws()
                if s[i]=='}': i+=1; return o
                if s[i] in '"\'': k=string()
                else:
                    m=re.compile(r'[^:\s]+').match(s,i); k=m.group(); i=m.end()
                ws(); assert s[i]==':',s[i-20:i+20]; i+=1; o[k]=val()
        if c=='[':
            i+=1; o=[]; ws()
            m=re.compile(r'[BIL];').match(s,i)
            if m: i=m.end()
            while True:
                ws()
                if s[i]==']': i+=1; return o
                o.append(val())
        if c in '"\'': return string()
        m=re.compile(r'[^,\s\]}]+').match(s,i); i=m.end(); v=m.group()
        if v in('true','false'): return v=='true'
        m=re.fullmatch(r'(-?[\d.]+(?:E-?\d+)?)[bdLlfsBDFS]?',v); return (float(m[1]) if '.' in m[1] else int(m[1])) if m else v
    return val()
def book(q):
    rd=lambda p:snbt(open(os.path.join(q,p),encoding='utf-8').read())
    L=rd('lang/en_us.snbt'); clean=lambda t:re.sub(r'&(#[0-9A-Fa-f]{6}|.)','',t or '').strip()
    G={g['id']:clean(L.get(f'chapter_group.{g["id"]}.title','')) for g in rd('chapter_groups.snbt')['chapter_groups']}
    C=[]
    for f in sorted(os.listdir(os.path.join(q,'chapters'))):
        c=rd('chapters/'+f); C.append({'id':c['id'],'group':G.get(c.get('group',''),''),'order':c.get('order_index',0),'title':clean(L.get(f'chapter.{c["id"]}.title','')),'quests':c['quests']})
    C.sort(key=lambda c:(c['group']!='',c['order'])); return C,L,clean

slug=lambda t:re.sub(r'[^a-z0-9]+','-',t.lower().replace('é','e').replace('’','').replace("'",'')).strip('-')
def pays(q):
    o={}
    for r in q.get('rewards',[]):
        i=r.get('item'); i=i.get('id','') if isinstance(i,dict) else i or ''
        m=re.fullmatch(r'lightmanscurrency:coin_(\w+)',i)
        if m: o[m[1]]=o.get(m[1],0)+r.get('count',1)*(r['item'].get('count',1) if isinstance(r['item'],dict) else 1)
    return ' and '.join(f'{n} {k}' for k,n in o.items())
if __name__=='__main__':
    C,L,clean=book(sys.argv[1]); old=json.load(open(f'{R}/quests.json')); ids=json.load(open(f'{R}/quest-ids.json')); srv=json.load(open(f'{R}/server.json')); lore=srv['lore']
    by={v[0]:k for k,v in lore.items() if v[0]!='-'}; Q=[]; I={}; told=0; names=set()
    for c in C:
        ct=slug(c['title']); was=next((x['q'] for x in old if x['title']==c['title']),[]); place={x[0]:n for n,x in enumerate(was) if x[0]}; rows=[]
        for q in c['quests']:
            k='quest.'+q['id']; own=clean(L.get(k+'.title','')); t=own or ids.get(q['id'],[''])[0]; assert t,(c['title'],q['id'])
            sub=re.sub(r'\s+',' ',clean(L.get(k+'.quest_subtitle',''))); rep=bool(q.get('can_repeat'))
            tid=f'q:{ct}-{slug(t)}'; assert tid not in names,tid; names.add(tid)
            extra=[x for x in ids.get(q['id'],[0,0,[]])[2] if not x.startswith('q:')]; I[q['id']]=[t,c['title'],([] if rep else [tid])+extra]
            rows.append((place.get(t,10**6)+rep,q.get('y',0),q.get('x',0),[t,sub,pays(q)]+(['repeat'] if rep else [])))
            d=L.get(k+'.quest_desc') or []; d=[d] if isinstance(d,str) else d; first=[]
            for l in d:
                if not l.strip():
                    if first: break
                else: first.append(l)
            if own in by and first:
                new=' '.join(clean(x) for x in first); new=re.sub(r'\s+',' ',new); cur=lore[by[own]][1].split(' // ')[0]; flat=lambda s:re.sub(r'\W+',' ',s.replace('’',"'")).strip()
                if flat(cur)!=flat(new): told+=1; print('STORY',own,'\n   site:',cur,'\n   pack:',new)
        rows.sort(key=lambda r:r[:3]); Q.append({'group':c['group'],'order':c['order'],'title':c['title'],'q':[r[3] for r in rows]})
    gone=set(ids)-set(I); print('quests',sum(len(c['q']) for c in Q),'left the book',[ids[g][0] for g in gone],'no pay',[r[0] for c in Q for r in c['q'] if not r[2]],'story texts that differ',told)
    for c in Q:
        w={x[0]:x for o in old if o['title']==c['title'] for x in o['q'] if x[0]}
        for r in c['q']:
            if r[0] in w and w[r[0]][2]!=r[2]: print('PAY',r[0],w[r[0]][2],'->',r[2])
    if '--dry' not in sys.argv:
        save=lambda n,d:json.dump(d,open(f'{R}/{n}.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':')); save('quests',Q); save('quest-ids',I)
