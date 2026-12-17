import glob,re,json,sys
from html.parser import HTMLParser
S={}
class P(HTMLParser):
    def __init__(s): super().__init__(); s.skip=0; s.cur=''
    def handle_starttag(s,t,a):
        if t in('script','style'): s.skip+=1
        d=dict(a)
        for k in('alt','placeholder','aria-label','title','data-tip'):
            if d.get(k): add(d[k])
    def handle_endtag(s,t):
        if t in('script','style'): s.skip-=1
    def handle_data(s,d):
        if not s.skip: add(d)
def add(t):
    t=re.sub(r'\s+',' ',t).strip()
    if t and re.search('[A-Za-z]',t): S[t]=S.get(t,0)+1
for f in sorted(glob.glob('*.html')):
    P().feed(open(f,encoding='utf8').read())
json.dump(sorted(S),open('/tmp/strings.json','w'),ensure_ascii=False,indent=0)
print(len(S),sum(len(k) for k in S))
