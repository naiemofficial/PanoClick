#!/usr/bin/env python3
"""Downloads every external image listed in tools/remote-images.json into assets/img (skips files already saved).
Run on a computer or in GitHub Actions (see .github/workflows/fetch-images.yml), then run: python3 tools/build.py"""
import json,os,sys,time,urllib.request,urllib.error
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
M=json.load(open(os.path.join(ROOT,'tools/remote-images.json')))
UA='PanoClickSiteBuilder/1.0 (https://panoclick.com; contact@panoclick.com)'
ok=bad=skip=0
print('manifest entries',len(M))
for url,rel in M.items():
    dst=os.path.join(ROOT,rel)
    if os.path.exists(dst) and os.path.getsize(dst)>200: skip+=1; continue
    os.makedirs(os.path.dirname(dst),exist_ok=True)
    done=False
    for t in range(4):
        u2=url.replace('i.ibb.co.com','i.ibb.co') if t%2 else url
        try:
            data=urllib.request.urlopen(urllib.request.Request(u2,headers={'User-Agent':UA,'Accept':'image/*,*/*'}),timeout=40).read()
            if len(data)<200: raise ValueError('too small')
            open(dst,'wb').write(data); ok+=1; done=True; print('ok ',rel); break
        except urllib.error.HTTPError as e:
            if e.code in (429,503,403,404) and t<3: time.sleep(3*(t+1)); continue
            print('FAIL',e.code,url); bad+=1; done=True; break
        except Exception as e:
            if t==3: print('FAIL',e,url); bad+=1
            else: time.sleep(2)
    time.sleep(.6)
print(f'downloaded {ok}, already saved {skip}, failed {bad}')
sys.exit(0)
