# Plattegronden van de voorbeeldhuizen, per taal (SVG), met vloeren en meubels op schaal.
# Gebruik: python3 scripts/plattegrond/plan.py apps/site/voorbeeld
import sys, os, html
OUT = sys.argv[1]  # sitemap/voorbeeld
T = {
 'Woonkamer':('Wohnzimmer','Living room'),'Keuken':('Küche','Kitchen'),'Eethoek':('Essbereich','Dining'),
 'Eetkamer':('Esszimmer','Dining room'),'Woonkamer + keuken':('Wohnküche','Living + kitchen'),
 'Slaapkamer':('Schlafzimmer','Bedroom'),'Badkamer':('Bad','Bathroom'),'Sauna':('Sauna','Sauna'),
 'Skiruimte':('Skiraum','Ski room'),'Entree':('Eingang','Entrance'),'Hal':('Flur','Hall'),
 'Balkon':('Balkon','Balcony'),'Terras':('Terrasse','Terrace'),'Zwembad':('Pool','Pool'),
 'Poolhouse':('Poolhaus','Pool house'),'Salon':('Salon','Salon'),'Bijkeuken':('Hauswirtschaft','Utility'),
 'Droogkast':('Trockenraum','Drying room'),'Steiger':('Steg','Jetty'),'Overloop':('Flur','Landing'),
 'Pergola':('Pergola','Pergola'),'Werkkamer':('Arbeitszimmer','Study'),'Buitendouche':('Außendusche','Outdoor shower'),'Wasruimte':('Waschraum','Laundry'),
 'Begane grond':('Erdgeschoss','Ground floor'),'In de tuin':('Im Garten','In the garden'),'Gastenverblijf':('Gästehaus','Guest house'),'Verdieping':('Obergeschoss','First floor'),
 'Schematisch, ter indicatie. Niet op schaal.':('Schematisch, zur Orientierung. Nicht maßstabsgetreu.','Schematic, for guidance only. Not to scale.'),
'Plattegrond':('Grundriss','Floor plan'),
}
import json
TRJ=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'ruimtes.json'),encoding='utf8'))
RP=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'rooms-plan.json'),encoding='utf8'))
def roomkey(hid,lab):
    # plattegrondlabel -> ruimtenaam in roomPhotos (NL), of None
    if hid not in RP: return None if lab in ('Entree','Overloop','Hal','Bijkeuken') else lab  # algemeen voorbeeld: kit/Extra.jsx zoekt de ruimte op soort
    names=[r[0] for r in RP[hid]['rooms']]
    if lab in names: return lab
    if lab.startswith('Badkamer'): return 'Badkamers' if 'Badkamers' in names else ('Badkamer' if 'Badkamer' in names else None)
    if lab in ('Woonkamer + keuken','Salon','Eethoek','Eetkamer'): return 'Woonkamer'
    return None
def grp(hid,lab,l):
    k=roomkey(hid,lab)
    if not k: return '<g>'
    v=k if l=='nl' else tr(k,l) if hid not in RP else TRJ[l].get(k,k)
    return f'<g data-room="{html.escape(v)}" data-room-nl="{html.escape(k)}" style="cursor:pointer">'
def tr(s,l):
    # Ruimtenamen blijven gelijk aan die op de site.
    if l=='nl': return s
    i = 0 if l=='de' else 1
    for k in ('Slaapkamer','Badkamer'):
        if s.startswith(k+' '): return T[k][i]+s[len(k):]
    return T[s][i] if s in T else s
# floor: (name, W, [rows: (height, [(label, width)])], outdoor:(label, h) or None)
H = {
 'almenruh': [('Begane grond',12,[(5,[('Woonkamer',7),('Keuken',3),('Eethoek',2)]),(3,[('Entree',2),('Skiruimte',3),('Sauna',2.5),('Badkamer 1',2.5),('Slaapkamer 4',2)])],('Balkon',1.6)),
              ('Verdieping',12,[(4,[('Slaapkamer 1',4.5),('Slaapkamer 2',4),('Slaapkamer 3',3.5)]),(2.5,[('Overloop',6),('Badkamer 2',3),('Wasruimte',3)])],('Balkon',1.6))],
 'bura': [('Begane grond',13,[(5,[('Woonkamer + keuken',8),('Slaapkamer 1',5)]),(3.5,[('Slaapkamer 2',3.8),('Badkamer 1',2.4),('Hal',1.6),('Slaapkamer 3',3.2),('Badkamer 2',2)])],('Terras',2.6))],
 'duna': [('Begane grond',12,[(4.8,[('Woonkamer + keuken',7.5),('Slaapkamer 1',4.5)]),(3.4,[('Slaapkamer 2',3.6),('Badkamer 1',2.2),('Hal',1.4),('Slaapkamer 3',2.8),('Badkamer 2',2)])],('Terras',2.4))],
 'ginestre': [('Begane grond',18,[(6,[('Woonkamer',7),('Eetkamer',5),('Keuken',4),('Bijkeuken',2)]),(4,[('Entree',3),('Slaapkamer 1',6),('Badkamer 1',3),('Pergola',6)])],('Zwembad',3)),
              ('Verdieping',18,[(4.5,[('Slaapkamer 2',4.5),('Slaapkamer 3',4.5),('Slaapkamer 4',4.5),('Slaapkamer 5',4.5)]),(2.8,[('Badkamer 2',4),('Overloop',6),('Badkamer 3',4),('Badkamer 4',4)])],None)],
 'fjellro': [('Begane grond',11,[(4.5,[('Woonkamer + keuken',7),('Slaapkamer 1',4)]),(3.2,[('Entree',2),('Droogkast',1.6),('Badkamer',2.4),('Slaapkamer 2',2.8),('Slaapkamer 3',2.2)])],('Steiger',2))],
 'amandiers': [('Begane grond',20,[(6.5,[('Salon',8),('Eetkamer',5),('Keuken',4),('Entree',3)]),(5,[('Suite Amandier',7),('Suite Platane',7),('Poolhouse',6)])],('Zwembad',3.2)),
               ('Verdieping',20,[(5.5,[('Suite Lavande',8),('Overloop',4),('Suite Olivier',8)])],None)],
 'raster': [('Begane grond',11,[(4.6,[('Woonkamer',5.2),('Eetkamer',3),('Keuken',2.8)]),(3,[('Werkkamer',4),('Badkamer 2',2.4),('Entree',2.2),('Bijkeuken',2.4)])],('Terras',2.2)),
            ('Verdieping',11,[(4.3,[('Slaapkamer 1',4.2),('Slaapkamer 2',3.6),('Slaapkamer 3',3.2)]),(3.3,[('Overloop',6),('Badkamer 1',5)])],None)],
 # Algemene voorbeelden met gewone kamernamen, naar aantal slaapkamers (apps/voorbeeld/aanvul.js kiest). Niet van een echt huis.
 'huis2': [('Begane grond',11,[(4.6,[('Woonkamer',4.6),('Eetkamer',3.2),('Keuken',3.2)]),(3.6,[('Slaapkamer 1',4.2),('Badkamer',2.6),('Slaapkamer 2',4.2)])],('Terras',2.2))],
 'huis3': [('Begane grond',11,[(4.8,[('Woonkamer',7),('Entree',4)]),(4,[('Eetkamer',5.6),('Keuken',5.4)])],('Terras',2.2)),
           ('Verdieping',11,[(4.4,[('Slaapkamer 1',6.4),('Slaapkamer 2',4.6)]),(3.4,[('Badkamer 1',3.3),('Overloop',2.4),('Badkamer 2',2.3),('Slaapkamer 3',3)])],None)],
 'huis4': [('Begane grond',12,[(4.8,[('Woonkamer',5.6),('Eetkamer',3.4),('Keuken',3)]),(3.6,[('Slaapkamer 1',4.6),('Badkamer 1',3),('Entree',4.4)])],('Terras',2.2)),
           ('Verdieping',12,[(4.2,[('Slaapkamer 2',4.4),('Slaapkamer 3',3.8),('Slaapkamer 4',3.8)]),(2.8,[('Overloop',8.6),('Badkamer 2',3.4)])],None)],
 'huis5': [('Begane grond',14,[(5,[('Woonkamer',6.4),('Eetkamer',4),('Keuken',3.6)]),(3.8,[('Slaapkamer 1',5),('Badkamer 1',3),('Entree',2.6),('Bijkeuken',3.4)])],('Terras',2.4)),
           ('Verdieping',14,[(4.2,[('Slaapkamer 2',3.5),('Slaapkamer 3',3.5),('Slaapkamer 4',3.5),('Slaapkamer 5',3.5)]),(2.8,[('Badkamer 2',3.4),('Overloop',7.2),('Badkamer 3',3.4)])],None)],
 # Appartementen: alles op één verdieping.
 'app1': [('Plattegrond',9,[(4.4,[('Woonkamer',5.4),('Keuken',3.6)]),(3.6,[('Slaapkamer',4.4),('Badkamer',2.6),('Entree',2)])],('Balkon',1.6))],
 'app2': [('Plattegrond',11,[(4.6,[('Woonkamer',4.6),('Eetkamer',3.2),('Keuken',3.2)]),(3.6,[('Slaapkamer 1',4.2),('Badkamer',2.6),('Slaapkamer 2',4.2)])],('Terras',2.2))],
 'app3': [('Plattegrond',13,[(4.6,[('Woonkamer',5),('Eetkamer',3.2),('Keuken',2.8),('Badkamer 1',2)]),(3.8,[('Slaapkamer 1',4.2),('Badkamer 2',2.2),('Slaapkamer 2',3.8),('Slaapkamer 3',2.8)])],('Balkon',1.6))],
 # Algemeen voorbeeld voor kleine huizen: 2 slaapkamers en een los gastenverblijf in de tuin (geen voorbeeldhuis van ons).
 'klein': [('Begane grond',11,[(4.6,[('Woonkamer + keuken',6.6),('Slaapkamer 1',4.4)]),(3.2,[('Slaapkamer 2',4.6),('Badkamer',3.2),('Entree',2.4)])],('Zwembad',3)),
           ('In de tuin',6,[(3.4,[('Gastenverblijf',3.7),('Badkamer',2.3)])],('Terras',1.8))],
}
# Bedden per slaapkamer: d = tweepersoons, e = twee losse bedden, s = stapelbed (gelijk aan de indeling op de site).
BED={'almenruh':{'Slaapkamer 3':'e','Slaapkamer 4':'s'},'bura':{'Slaapkamer 3':'e'},'duna':{'Slaapkamer 3':'s'},
 'ginestre':{'Slaapkamer 4':'e','Slaapkamer 5':'e'},'fjellro':{'Slaapkamer 3':'s'},'amandiers':{'Suite Olivier':'e'},'raster':{'Slaapkamer 3':'e'},'klein':{'Slaapkamer 2':'e'},
 'app2':{'Slaapkamer 2':'e'},'app3':{'Slaapkamer 2':'e'},'app1':{},'huis2':{'Slaapkamer 2':'e'},'huis3':{'Slaapkamer 2':'e','Slaapkamer 3':'s'},'huis4':{'Slaapkamer 3':'e','Slaapkamer 4':'s'},'huis5':{'Slaapkamer 4':'e','Slaapkamer 5':'e'}}
ALG=('app1','app2','app3','klein','huis2','huis3','huis4','huis5')
INK='#2b2a27'; MUR='#3a3833'; LIJN='#8d857a'; MUTE='#6f695f'
VLOER={'hout':'#ead9be','tegel':'#e6ebe8','steen':'#e3dccf','dek':'#dcc7a3','gras':'#dfe8d3','water':'#bfe0ec'}
def n(v): return f'{v:.1f}'.rstrip('0').rstrip('.')
class Kamer:
    """Tekent in meters, met de deur altijd onderaan; bij een deur in de bovenwand wordt de kamer gespiegeld."""
    def __init__(s,x,y,b,d,S,om): s.x,s.y,s.b,s.d,s.S,s.om,s.o=x,y,b,d,S,om,[]
    def Y(s,y,h=0): return s.y+((s.d-y-h) if s.om else y)*s.S
    def X(s,x): return s.x+x*s.S
    def r(s,x,y,b,h,f='#fff',rx=.06,lijn=LIJN,dik=1.2): s.o.append(f'<rect class="m" x="{n(s.X(x))}" y="{n(s.Y(y,h))}" width="{n(b*s.S)}" height="{n(h*s.S)}" rx="{n(rx*s.S)}" fill="{f}" stroke="{lijn}" stroke-width="{dik}"/>')
    def c(s,x,y,r,f='#fff',ry=None): s.o.append(f'<ellipse class="m" cx="{n(s.X(x))}" cy="{n(s.Y(y))}" rx="{n(r*s.S)}" ry="{n((ry or r)*s.S)}" fill="{f}" stroke="{LIJN}" stroke-width="1.2"/>')
    def l(s,x1,y1,x2,y2): s.o.append(f'<path d="M{n(s.X(x1))} {n(s.Y(y1))}L{n(s.X(x2))} {n(s.Y(y2))}" stroke="{LIJN}" stroke-width="1.2"/>')
    def bed(s,x,b,soort='d'):
        L=min(2.0,s.d-1.0)
        s.r(x,.12,b,L,'#fffdf8',.08); s.r(x,.12+L*.36,b,L*.64,'#b9c4d6' if soort!='s' else '#d8b99a',.08)
        k=2 if b>1.3 else 1; kb=(b-.12*(k+1))/k
        for i in range(k): s.r(x+.12+i*(kb+.12),.22,kb,.36,'#fff',.1)
        if soort=='s':   # stapelbed: ladder aan de zijkant
            for i in range(4): s.l(x+b,.5+i*.32,x+b+.22,.5+i*.32)
            s.l(x+b+.22,.4,x+b+.22,1.6)
    def slaap(s,soort,kast=True):
        if soort=='d':
            b=min(1.7,s.b-.9); x=(s.b-b)/2; s.bed(x,b)
            for q in (x-.42,x+b+.06):
                if q>.05 and q+.36<s.b-.05: s.r(q,.14,.36,.36,'#d9bf98')
        elif soort=='e':
            b=.9; g=.45 if s.b>2.6 else .2; x=(s.b-2*b-g)/2; s.bed(x,b); s.bed(x+b+g,b)
            if g>.4: s.r(x+b+.06,.14,.33,.33,'#d9bf98')
        else: s.bed(.25 if s.b<2.6 else .5,.9,'s')
        if kast and s.d>3.6 and s.b>4.6: s.r(s.b-.62,s.d-1.75,.5,1.55,'#d9bf98',.03); s.l(s.b-.37,s.d-1.75,s.b-.37,s.d-.2)
    def bank(s,x,y,b):
        s.r(x,y,b,.9,'#c9cfc4',.14); s.r(x+.18,y+.26,b-.36,.58,'#dfe3da',.08); s.l(x+b/2,y+.26,x+b/2,y+.84)
    def tafel(s,cx,cy,b,h,k):
        for i in range(k):
            x=cx-b/2+(i+.5)*b/k
            s.r(x-.2,cy-h/2-.3,.4,.36,'#e9dcc3',.08); s.r(x-.2,cy+h/2-.06,.4,.36,'#e9dcc3',.08)
        s.r(cx-b/2,cy-h/2,b,h,'#cfae7e',.08)
    def keuken(s,x,b,eiland=False):
        s.r(x,.1,b,.62,'#f4f1ea',.02); s.r(x+.2,.2,.62,.4,'#cfd9dc',.06)
        for i in (0,1):
            for j in (0,1): s.c(x+b-.62+i*.3,.27+j*.27,.1,'#4a4741')
        if eiland: s.r(x+b/2-.75,1.55,1.5,.7,'#f4f1ea',.04)
    def zit(s,x,b):
        """Zithoek: haard tegen de linkerwand, bank eronder, kleed, tafeltje."""
        B=min(2.3,b-1.0); cx=x+b/2; y=.55
        s.r(cx-B/2-.15,y+.55,B+.3,1.75,'#d8cdbb',.05)
        s.bank(cx-B/2,y,B); s.c(cx,y+1.5,.42,'#cfae7e',.3)
        s.r(cx+B/2+.25,y+1.1,.75,.75,'#c9cfc4',.16) if cx+B/2+1.05<x+b else None
        s.r(x+.08,y+1.2,.42,.8,'#6b665d',.04); s.c(x+.29,y+1.6,.13,'#f0a35a')
    def bad(s,groot):
        if groot: s.r(.1,.1,min(1.65,s.b-1.2),.75,'#fff',.2); s.r(.2,.2,min(1.45,s.b-1.4),.55,'#dbe6ea',.2)   # bad
        else: s.r(.1,.1,.9,.9,'#fff',.05); s.c(.55,.55,.07,'#9aa5a8'); s.l(.1,1.0,1.0,1.0)   # douche
        s.r(s.b-.55,.12,.4,.22,'#fff',.03); s.c(s.b-.35,.58,.2,'#fff',.27)              # wc
        if groot: s.r(.1,1.15,.45,.65,'#fff',.05); s.c(.33,1.48,.13,'#dbe6ea',.19)
        elif s.b>2.3: s.r(s.b/2-.12,.1,.7,.45,'#fff',.05); s.c(s.b/2+.23,.33,.2,'#dbe6ea',.13)
        elif s.d>2.3: s.r(.1,1.2,.45,.6,'#fff',.05); s.c(.33,1.5,.13,'#dbe6ea',.19)
    def trap(s,x,y,b,h):
        s.r(x,y,b,h,'#f4efe6',.02); [s.l(x,y+h*i/9,x+b,y+h*i/9) for i in range(1,9)]
def inrichten(k,hid,lab):
    if lab.startswith(('Slaapkamer','Suite')): k.slaap(BED[hid].get(lab,'d'),not lab.startswith('Suite'))
    if lab=='Gastenverblijf': k.slaap('d',False)
    if lab=="Suite Platane": k.r(k.b-1.95,.25,1.7,.75,'#fff',.25); k.r(k.b-1.85,.35,1.5,.55,'#dbe6ea',.25)
    elif lab.startswith('Badkamer'): k.bad(k.b>=2.9)
    elif lab in ('Woonkamer','Salon'): k.zit(.2,k.b-.4)
    elif lab=='Woonkamer + keuken':
        k.zit(.1,k.b*.52); k.keuken(k.b*.56,k.b*.42); k.tafel(k.b*.77,2.3,1.8,.85,3)
    elif lab=='Keuken': k.keuken(.1,k.b-.2,k.b>3.4 and k.d>5)
    elif lab=='Eetkamer': k.tafel(k.b/2,1.6,min(3.2,k.b-1),1.0,5)
    elif lab=='Eethoek': k.tafel(k.b/2,1.4,1.2,.85,2)
    elif lab=='Sauna':
        k.r(.1,.1,k.b-.2,.62,'#d3a873',.02); k.r(.1,.72,.55,.55,'#d3a873',.02); [k.l(.1,.1+.15*i,k.b-.1,.1+.15*i) for i in (1,2,3)]; k.r(k.b-.6,1.05,.45,.45,'#6b665d',.03)
    elif lab in ('Skiruimte','Droogkast','Entree'):
        k.r(.15,.1,k.b-.3,.32,'#d9bf98',.03)
        [k.l(.15+(k.b-.3)*i/(5 if k.b>2 else 3),.1,.15+(k.b-.3)*i/(5 if k.b>2 else 3),.42) for i in range(1,5 if k.b>2 else 3)]
    elif lab in ('Wasruimte','Bijkeuken'):
        for i in (0,1): k.r(.15+i*.7,.1,.62,.62,'#fff',.04); k.c(.46+i*.7,.42,.19,'#dbe6ea')
    elif lab=='Overloop': k.trap(k.b-(1.15 if k.b>5 else .85),.15,1.0 if k.b>5 else .7,min(2.5,k.d-.4))
    elif lab=='Werkkamer':
        k.r(.4,.1,3.0 if k.b>3.6 else k.b-.8,.7,'#d9bf98',.03); [k.r(x,.75,.45,.42,'#e9dcc3',.08) for x in (1.0,2.3)]; k.r(1.05,.28,.4,.26,'#6b665d',.03)
    elif lab=='Poolhouse': k.bank(.5,.5,2.2); k.r(3.6,.2,k.b-3.9,.6,'#f4f1ea',.03)
    elif lab=='Pergola': k.tafel(k.b/2,1.45,3.0,.95,5)
def buiten(k,lab):
    if lab=='Zwembad':
        k.r(.6,.35,k.b-3.4,k.d-.7,VLOER['water'],.25,'#7fb6c9')
        for i in (0,1): k.r(k.b-2.4+i*1.1,.5,.75,1.8,'#fff',.1); k.r(k.b-2.4+i*1.1,.5,.75,.5,'#e8d6b6',.1)
    elif lab=='Steiger':
        [k.l(.05,k.d*i/5,k.b-.05,k.d*i/5) for i in range(1,5)]; k.o.append(f'<path class="m" d="M{n(k.X(k.b-3.4))} {n(k.Y(1))}Q{n(k.X(k.b-2))} {n(k.Y(.3))} {n(k.X(k.b-.6))} {n(k.Y(1))}Q{n(k.X(k.b-2))} {n(k.Y(1.7))} {n(k.X(k.b-3.4))} {n(k.Y(1))}Z" fill="#c96a4c" stroke="{LIJN}"/>')
    elif lab=='Balkon':
        [k.l(.05,k.d*i/4,k.b-.05,k.d*i/4) for i in range(1,4)]
        for q in (1.0,1.9,k.b-2.6,k.b-1.7): k.r(q,.4,.7,.75,'#fff',.12)
    else:
        [k.l(.05,k.d*i/6,k.b-.05,k.d*i/6) for i in range(1,6)]
        k.tafel(2.4,1.2,1.9,.85,3)
        for i in (0,1): k.r(k.b-2.4+i*1.1,.3,.75,min(1.8,k.d-.5),'#fff',.1); k.r(k.b-2.4+i*1.1,.3,.75,.5,'#e8d6b6',.1)
def grond(lab):
    if lab.startswith('Badkamer') or lab in ('Wasruimte','Bijkeuken','Keuken','Droogkast'): return 'tegel'
    if lab in ('Entree','Hal','Overloop','Skiruimte','Poolhouse','Pergola'): return 'steen'
    return 'hout'
def label(cx,cy,t,fs,maxb):
    regels=[t]
    if len(t)*fs*.6>maxb and ' ' in t:
        p=t.split(' '); m=max(1,len(p)//2); regels=[' '.join(p[:m]),' '.join(p[m:])]
    lang=max(map(len,regels)); fs=min(fs,max(10.5,(maxb-8)/(lang*.6)))
    b=lang*fs*.6+8; h=len(regels)*(fs+2)+6
    o=[f'<rect class="lb" x="{n(cx-b/2)}" y="{n(cy-h/2)}" width="{n(b)}" height="{n(h)}" rx="4" fill="#fffdf8" fill-opacity=".92"/>']
    for i,r in enumerate(regels): o.append(f'<text x="{n(cx)}" y="{n(cy-h/2+3+(i+.82)*(fs+2))}" font-size="{n(fs)}" font-weight="600" text-anchor="middle" fill="{INK}">{html.escape(r)}</text>')
    return ''.join(o)
def svg(hid,l):
    floors=H[hid]; pad=22; gap=40; S=600/max(f[1] for f in floors); W=600+pad*2
    hts=[sum(r[0] for r in f[2])*S+(f[3][1]*S+6 if f[3] else 0)+32 for f in floors]
    Ht=sum(hts)+gap*(len(floors)-1)+pad*2+30
    o=[f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W:.0f} {Ht:.0f}" font-family="system-ui,-apple-system,Segoe UI,sans-serif">','<rect width="100%" height="100%" fill="#fff"/><defs>',
      f'<pattern id="fpH{hid}" width="{n(S*1.6)}" height="{n(S*.4)}" patternUnits="userSpaceOnUse"><rect width="100%" height="100%" fill="{VLOER["hout"]}"/><path d="M0 0H{n(S*1.6)}M0 {n(S*.2)}H{n(S*1.6)}M{n(S*.4)} 0V{n(S*.2)}M{n(S*1.2)} {n(S*.2)}V{n(S*.4)}" stroke="#d9c4a2" stroke-width=".8"/></pattern>',
      f'<pattern id="fpT{hid}" width="{n(S*.4)}" height="{n(S*.4)}" patternUnits="userSpaceOnUse"><rect width="100%" height="100%" fill="{VLOER["tegel"]}"/><path d="M0 0H{n(S*.4)}M0 0V{n(S*.4)}" stroke="#cdd6d2" stroke-width="1"/></pattern></defs>']
    base=pad
    vul={'hout':f'url(#fpH{hid})','tegel':f'url(#fpT{hid})','steen':VLOER['steen']}
    for fi,(naam,fw,rows,outd) in enumerate(floors):
        o.append(f'<text x="{pad}" y="{n(base+14)}" font-size="19" font-weight="700" fill="{INK}">{html.escape(tr(naam,l))}</text>')
        y=base+26; y0=y; wpx=fw*S; muren=[]; openingen=[]
        for ri,(rh,cells) in enumerate(rows):
            tot=sum(c[1] for c in cells); x=pad
            for lab,cw in cells:
                w=cw/tot*wpx; h=rh*S; k=Kamer(x,y,w/S,rh,S,ri>0); inrichten(k,hid,lab)
                o.append(grp(hid,lab,l)); o.append(f'<rect class="vl" x="{n(x)}" y="{n(y)}" width="{n(w)}" height="{n(h)}" fill="{vul[grond(lab)]}"/>'); o+=k.o
                # Naam in de vrije helft van de kamer, bij de deur.
                ly=y+h*(.74 if ri==0 else .26)
                if lab in ('Hal','Overloop'): ly=y+h/2
                elif lab=='Sauna' or lab in ('Entree','Skiruimte','Droogkast'): ly=y+h*(.6 if ri==0 else .4)
                o.append(label(x+w/2,ly,tr(lab,l),18,w-8)); o.append('</g>')
                muren.append(f'M{n(x)} {n(y)}h{n(w)}v{n(h)}h-{n(w)}z')
                dw=min(.85*S,w*.4); dx=x+w/2-dw/2; dy=y+h if ri==0 and len(rows)>1 else y
                openingen.append((dx,dy,dw,ri==0))
                x+=w
            y+=rh*S
        o.append(f'<path d="{"".join(muren)}" fill="none" stroke="{MUR}" stroke-width="5" stroke-linejoin="round"/>')
        for dx,dy,dw,op in openingen:
            o.append(f'<path d="M{n(dx)} {n(dy)}h{n(dw)}" stroke="{VLOER["steen"]}" stroke-width="6"/>')
        k=int(fw)//3+1
        for yy in (y0,y):
            for i in range(k):
                wx=pad+(i+.5)*wpx/k; o.append(f'<path d="M{n(wx-16)} {n(yy)}h32" stroke="#fff" stroke-width="5"/><path d="M{n(wx-16)} {n(yy)}h32" stroke="#6fa8bf" stroke-width="2"/>')
        if outd:
            lab,oh=outd; oy=y+6; kk=Kamer(pad,oy,fw,oh,S,False); buiten(kk,lab)
            o.append(grp(hid,lab,l)); o.append(f'<rect class="vl" x="{pad}" y="{n(oy)}" width="{n(wpx)}" height="{n(oh*S)}" fill="{VLOER["gras"] if lab=="Zwembad" else VLOER["dek"]}" stroke="{LIJN}" stroke-width="1.5"/>'); o+=kk.o
            o.append(label(pad+wpx/2-(1.0*S if lab=='Zwembad' else 0),oy+oh*S/2,tr(lab,l),18,wpx/3)); o.append('</g>')
        base+=hts[fi]+gap
    o.append(f'<text x="{pad}" y="{n(Ht-pad+2)}" font-size="15" fill="{MUTE}">{html.escape(tr("Schematisch, ter indicatie. Niet op schaal.",l))}</text></svg>')
    return '\n'.join(o)
for hid in H:
    # De algemene voorbeelden horen bij geen voorbeeldhuis: apart mapje, gekozen in apps/voorbeeld/aanvul.js.
    d=os.path.join(OUT,'plattegronden') if hid in ALG else os.path.join(OUT,hid,'img'); os.makedirs(d,exist_ok=True)
    for l in ('nl','de','en'): open(os.path.join(d,(f'{hid}-{l}.svg' if hid in ALG else f'plattegrond-{l}.svg')),'w',encoding='utf8').write(svg(hid,l))
print('ok')
