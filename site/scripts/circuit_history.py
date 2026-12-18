"""Build compact, sourced circuit profiles using recorded winners and circuit facts."""
from collections import Counter
from pathlib import Path
import html, json, re, time, urllib.request

ROOT=Path(__file__).resolve().parents[1]
CACHE=ROOT/'work/circuit'
CACHE.mkdir(parents=True,exist_ok=True)
SLUGS='australia china japan miami canada monaco barcelona-catalunya austria great-britain belgium hungary netherlands italy spain azerbaijan bahrain singapore united-states mexico brazil las-vegas qatar united-arab-emirates'.split()
BASE='https://api.jolpi.ca/ergast/f1/'
# Selected, numbered names from the linked circuit descriptions. Variants may differ by era.
NAMES={
1:{2:'Brabham Grandstand',10:'Waite Grandstand'},
2:{14:'Hairpin'},
3:{3:'S Curves',7:'Dunlop',8:'Degner 1',9:'Degner 2',11:'Hairpin',13:'Spoon',15:'130R'},
5:{1:'Senna S',10:'L’Épingle',14:'Wall of Champions'},
6:{1:'Sainte Dévote',2:'Beau Rivage',3:'Massenet',4:'Casino',5:'Mirabeau Haute',6:'Fairmont Hairpin',7:'Mirabeau Bas',8:'Portier',9:'Tunnel',10:'Nouvelle Chicane',12:'Tabac',13:'Swimming Pool',18:'La Rascasse',19:'Antony Noghès'},
7:{4:'Repsol',5:'Seat',10:'La Caixa'},
8:{9:'Rindt'},
9:{1:'Abbey',2:'Farm',3:'Village',4:'The Loop',5:'Aintree',6:'Brooklands',7:'Luffield',8:'Woodcote',9:'Copse',10:'Maggotts',12:'Becketts',14:'Chapel',15:'Stowe',16:'Vale',18:'Club'},
10:{1:'La Source',2:'Eau Rouge',3:'Raidillon',5:'Les Combes',7:'Malmedy',8:'Bruxelles',10:'Pouhon',12:'Fagnes',14:'Stavelot',17:'Blanchimont',18:'Bus Stop'},
12:{1:'Tarzan',2:'Gerlach',3:'Hugenholtz',4:'Hunserug',6:'Slotemaker',7:'Scheivlak',8:'Masters',10:'CM.com',11:'Hans Ernst 1',12:'Hans Ernst 2',14:'Arie Luyendyk'},
13:{1:'Variante del Rettifilo',3:'Curva Grande',4:'Variante della Roggia',6:'Lesmo 1',7:'Lesmo 2',8:'Variante Ascari',11:'Curva Alboreto'},
18:{1:'Big Red'},
19:{17:'Peraltada'},
20:{1:'Senna S',2:'Senna S',3:'Curva do Sol',4:'Descida do Lago',5:'Descida do Lago',6:'Ferradura',7:'Ferradura',8:'Laranjinha',9:'Pinheirinho',10:'Bico de Pato',11:'Mergulho',12:'Junção',13:'Café',14:'Subida dos Boxes',15:'Arquibancadas'},
23:{5:'Back straight entry',6:'Back straight exit',9:'Banked corner'}
}

def read(name,url):
    path=CACHE/name
    if not path.exists():
        time.sleep(1.1)
        with urllib.request.urlopen(url,timeout=35) as response:
            path.write_bytes(response.read())
    return path.read_text()

def build():
    races=json.loads(read('calendar',BASE+'2026/'))['MRData']['RaceTable']['Races']
    winners=[]
    while True:
        offset=sum(len(row['Results']) for row in winners)
        page=json.loads(read(f'winners{offset}',BASE+f'results/1/?limit=100&offset={offset}'))['MRData']
        rows=page['RaceTable']['Races']
        assert rows and int(page['offset'])==offset
        winners.extend(rows)
        if offset+sum(len(row['Results']) for row in rows)>=int(page['total']):break
    assert len({(w['season'],w['round']) for w in winners})==len(winners)
    assert len(SLUGS)==len(races)
    out=[]
    for n,(race,slug) in enumerate(zip(races,SLUGS),1):
        assert int(race['round'])==n
        circuit=race['Circuit']
        url='https://www.formula1.com/en/racing/2026/'+slug
        text=' '.join(html.unescape(re.sub('<[^>]*>', ' ',read(slug,url))).split())
        km,first,laps,record,holder,year=re.search(r'Circuit Length ([\d.]+)km First Grand Prix (\d+) Number of Laps (\d+) Fastest lap time ([\d:.]+) (.+?) \((\d+)\)',text).groups()
        history=[(int(w['season']),result['Driver']) for w in winners if int(w['season'])<=2026 and w['Circuit']['circuitId']==circuit['circuitId'] for result in w['Results']]
        names={d['driverId']:d['givenName']+' '+d['familyName'] for _,d in history}
        tally=Counter(d['driverId'] for _,d in history)
        wins=max(tally.values())
        leaders=[names[key] for key,value in tally.items() if value==wins]
        prev=[names[d['driverId']] for y,d in history if y==2025]
        out.append(dict(id=circuit['circuitId'],round=n,url=url,km=km,first=int(first),laps=int(laps),record=record,holder=holder,year=int(year),wins=wins,leaders=leaders,previous=prev,starts=sum(1 for w in winners if w["Circuit"]["circuitId"]==circuit["circuitId"] and int(w["season"])<=2026),names=NAMES.get(n,{}),cornerSource=circuit['url'] if n in NAMES and n not in (1,2,8,19,23) else ''))
    return out

if __name__=='__main__':
    out=build()
    (ROOT/'lib/data/circuit-history.json').write_text(json.dumps(out, ensure_ascii=False,indent=2)+'\n')
