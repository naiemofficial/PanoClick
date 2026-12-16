"""Rebuild assets/css/icons.css and the font subsets.
Needs the licensed Font Awesome Pro web package (FA dir) and the Telenor TTF files (TEL dir); neither is kept in the repository.
Usage: python3 tools/icons.py FA_DIR TEL_DIR   (needs fonttools + brotli)"""
import re,sys,subprocess,os,shutil
F,T=sys.argv[1].rstrip('/')+'/',sys.argv[2].rstrip('/')+'/'; R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')+'/'
SOLID=['arrow-right','arrow-down','arrow-left','arrow-up-right','sun-bright','moon','bars','chevron-down','chevron-left','chevron-right','check','envelope','play','cube','book-open','house','location-dot','drone','map','camera','utensils','qrcode','building','xmark','rotate','magnifying-glass-plus','expand','video']
REG=['circle-check']
DUO=['cube','chart-line-up','user-tie','sparkles','hand-pointer','mobile-screen','gem','circle-check']
BRANDS=['facebook','whatsapp','youtube','x-twitter','instagram']
css=open(F+'css/fontawesome.css').read()+open(F+'css/brands.css').read()
codes={}
for sel,val in re.findall(r'((?:\.fa-[a-z0-9-]+(?:,\s*)?)+)\s*\{\s*--fa:\s*"((?:[^"\\]|\\.)+)"',css):
    for n in re.findall(r'\.fa-([a-z0-9-]+)',sel): codes[n]=int(val[1:].strip(),16) if val.startswith('\\') and len(val)>2 else ord(val[-1])
miss=[n for n in SOLID+BRANDS+REG+DUO if n not in codes]; assert not miss,miss
os.makedirs(R+'assets/fonts',exist_ok=True)
for f in os.listdir(R+'assets/fonts'): os.remove(R+'assets/fonts/'+f)
def sub(src,uni,out): subprocess.check_call(['pyftsubset',src,'--unicodes='+uni,'--flavor=woff2','--output-file='+out,'--layout-features=*'])
sub(F+'webfonts/fa-solid-900.woff2',','.join('%X'%codes[n] for n in SOLID),R+'assets/fonts/fa-solid-used.woff2')
sub(F+'webfonts/fa-regular-400.woff2',','.join('%X'%codes[n] for n in REG),R+'assets/fonts/fa-regular-used.woff2')
sub(F+'webfonts/fa-duotone-900.woff2',','.join('%X,%X'%(codes[n],0x100000+codes[n]) for n in DUO),R+'assets/fonts/fa-duotone-used.woff2')
sub(F+'webfonts/fa-brands-400.woff2',','.join('%X'%codes[n] for n in BRANDS),R+'assets/fonts/fa-brands-used.woff2')
out="""/* Font Awesome Pro: only the glyphs this site uses. Telenor: self-hosted. */
@font-face{font-family:'PC Icons';font-weight:900;font-display:block;src:url(../fonts/fa-solid-used.woff2) format('woff2')}
@font-face{font-family:'PC Brands';font-weight:400;font-display:block;src:url(../fonts/fa-brands-used.woff2) format('woff2')}
.fa-solid,.fa-brands{display:inline-block;font-style:normal;line-height:1;text-rendering:auto;-webkit-font-smoothing:antialiased}
.fa-solid{font-family:'PC Icons';font-weight:900}
@font-face{font-family:'PC Regular';font-weight:400;font-display:block;src:url(../fonts/fa-regular-used.woff2) format('woff2')}
@font-face{font-family:'PC Duo';font-weight:900;font-display:block;src:url(../fonts/fa-duotone-used.woff2) format('woff2')}
.fa-regular{display:inline-block;font:400 1em/1 'PC Regular';font-style:normal}
.fa-duo{display:inline-block;position:relative;font:900 1em/1 'PC Duo';font-style:normal;width:1.25em;text-align:center}.fa-duo::after{position:absolute;left:0;right:0;top:0;opacity:.4}.fa-brands{font-family:'PC Brands';font-weight:400}
"""+''.join(f'.fa-{n}::before{{content:"\\{codes[n]:x}"}}\n' for n in SOLID+BRANDS+REG)+''.join(f'.fa-duo.fa-{n}::before{{content:"\\{codes[n]:x}"}}.fa-duo.fa-{n}::after{{content:"\\{0x100000+codes[n]:x}"}}\n' for n in DUO)
for w,n in ((400,'Regular'),(500,'Medium'),(600,'SemiBold'),(700,'Bold'),(800,'ExtraBold')):
    sub(f'{T}ttf/Telenor-{n}.ttf','U+0020-007E,U+00A0-00FF,U+0131,U+0152-0153,U+02C6,U+02DA,U+02DC,U+2010-2027,U+2030-203A,U+20AC,U+2122,U+2190-2193,U+2212,U+00BD,U+2044',R+f'assets/fonts/telenor-{w}.woff2')
    out+=f"@font-face{{font-family:'Telenor';font-weight:{w};font-style:normal;font-display:swap;src:url(../fonts/telenor-{w}.woff2) format('woff2')}}\n"
open(R+'assets/css/icons.css','w').write(out)
