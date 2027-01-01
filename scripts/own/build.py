# scripts/own/*.txt -> assets/js/papers-data.js. Re-runnable: replaces papers with the same id.
import re,json,glob,os,sys
H=os.path.dirname(os.path.abspath(__file__)); P=os.path.join(H,"../../assets/js/papers-data.js")
out=[];ids=set()
for f in sorted(glob.glob(H+"/*.txt")):
    for b in re.split(r'(?m)^# ',open(f).read())[1:]:
        head,body=b.split("\n",1); i,l,c,n,t,m=[x.strip() for x in head.split("|")]; qs=[]
        for q in re.split(r'(?m)^= ',body)[1:]:
            num,rest=q.split("\n",1); txt=[];pts=[]
            for ln in rest.rstrip().split("\n"):
                k=re.match(r'- (\d+) \| (.+)$',ln)
                if k: pts.append([int(k[1]),k[2].strip()])
                else:
                    assert not pts,(i,num,ln); txt.append(ln)
            assert (pts or num.strip()=='Read') and "\n".join(txt).strip(),(i,num)
            qs.append([num.strip(),"\n".join(txt).strip(),pts])
        assert i not in ids,i; ids.add(i)
        tot=sum(p[0] for q in qs for p in q[2]); print(l,c,i,len(qs),"q",tot,"marks",m,"min")
        s='["%s", "%s", "%s", %s, %s, %d, [\n'%(i,l,c,json.dumps(n,ensure_ascii=False),json.dumps(t,ensure_ascii=False),int(m))
        out.append(s+",\n".join("  "+json.dumps(q,ensure_ascii=False) for q in qs)+"\n]]")
src=open(P).read(); mark="// Papers below are built from scripts/own/*.txt\n"
src=src.split(mark)[0].rstrip() if mark in src else re.sub(r',?\s*\];?\s*$','',src.rstrip())+","
open(P,"w").write(src.rstrip()+"\n"+mark+",\n".join(out)+"\n];\n")
