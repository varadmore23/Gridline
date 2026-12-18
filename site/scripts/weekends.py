"""Race timing and pass summaries, computed from the pinned archive."""
from collections import defaultdict
from itertools import groupby
import json
from statistics import mean, median
from scripts.tracks import ROOT, inventory, fetch, read, numeric

# Pirelli race previews and compound nomination bulletins. Entries in round order.
ALLOCATIONS = [
    ('melbourne-writes-the-first-chapter-of-the-new-f1-season', [3]),
    ('the-first-sprint-of-the-season-in-shanghai', [2]),
    ('the-suzuka-challenge-with-the-hardest-trio-in-the-range', [1]),
    ('the-softest-trio-for-the-challenges-of-miami-and-montreal', [3,3]),
    ('the-tyre-compound-selections-for-monte-carlo-and-barcelona', [3,2]),
    ('the-full-pirelli-range-for-spielberg-and-silverstone', [3,1]),
    ('the-compounds-selected-for-belgium-and-hungary', [2,3]),
    ('tyre-compounds-selected-for-zandvoort-monza-and-madrid', [2,3,2]),
    ('tyre-compound-selections-for-baku-sepang-and-singapore', [3,2,3]),
    ('the-compound-selection-for-austin-mexico-city-and-so-paulo', [2,3,3]),
    ('tyre-compounds-selected-for-the-final-three-races-of-the-season', [3,1,3]),
]
SOURCES = [(n, f'https://press.pirelli.com/{slug}/') for slug, values in ALLOCATIONS for n in values]


def clean(row):
    return (numeric(row['time']) and row['time'] > 0 and row['lap'] > 1
            and row['iacc'] is True and row['del'] is False and row['status'] == '1'
            and all(row[k] in (None, 'None') for k in ('pin','pout')))


def drift(stint):
    pts = [(r['lap'],r['time']) for r in stint if clean(r)]
    if len(pts)<6 or stint[0]['compound'] not in ('HARD','SOFT','MEDIUM'):
        return None
    return round(median((t2-t1)/(x2-x1) for i,(x1,t1) in enumerate(pts)
                        for x2,t2 in pts[i+1:]), 3)


def summarize(rows):
    rows = sorted(rows, key=lambda x: x['lap'])
    if len(rows) != len({r['lap'] for r in rows}):
        raise ValueError('Duplicate lap')
    times = [r['time'] for r in rows if clean(r)]
    stints, pits, trace = [], [], []
    sectors = []
    for _, group in groupby(rows, lambda r: (r['stint'], r['compound'])):
        run = list(group)
        for row in run:
            pos = row.get('pos')
            pos = int(pos) if numeric(pos) and 1 <= pos <= 22 and int(pos)==pos else None
            trace.append([row['lap'], pos, row['time'] if clean(row) else None, len(stints)+1])
            parts = [row.get('s'+str(i)) for i in range(1,4)]
            if clean(row) and all(numeric(x) and x>0 for x in parts) and abs(sum(parts)-row['time'])<=.003:
                sectors.append(parts)
        stints.append(dict(tyre=run[0]['compound'], start=run[0]['lap'], end=run[-1]['lap'],
                           drift=drift(run), count=sum(clean(r) for r in run)))
    for row, nxt in zip(rows, rows[1:]):
        if (numeric(row['pin']) and numeric(nxt['pout']) and nxt['lap']==row['lap']+1
                and nxt['pout'] > row['pin']):
            pits.append(dict(lap=row['lap'], seconds=round(nxt['pout']-row['pin'],3)))
    grouped = defaultdict(list)
    for row in rows:
        if clean(row):
            grouped[row['compound']].append(row['time'])
    byTyre = [dict(tyre=name, count=len(samples), average=round(mean(samples),3))
              for name,samples in grouped.items() if name != 'None']
    ideal = round(sum(min(column) for column in zip(*sectors)),3) if len(sectors)>=2 else None
    return dict(trace=json.dumps(trace,separators=(',',':')),ideal=ideal,code=rows[0]['drv'], stints=stints, pits=pits, byTyre=byTyre, count=len(times),
                average=round(mean(times),3) if times else None)


def weekend(timing, passes, rnd):
    rows = defaultdict(list)
    fields = 'drv time lap iacc del status pin pout stint compound'.split()
    fields += [k for k in ['pos','s1','s2','s3'] if k in timing]
    for values in zip(*(timing[k] for k in fields), strict=True):
        rows[values[0]].append(dict(zip(fields,values)))
    drivers = [summarize(r) for r in rows.values()]
    hard, source = SOURCES[rnd-1]
    names, ev = passes['drivers'], passes['events']
    moves = [dict(lap=lap, attacker=names[a], target=names[b], sector=s)
             for a,b,x,lap,s in zip(*(ev[k] for k in ('a','b','x','lap','s')), strict=True) if x == 0]
    for field, side in [('made','attacker'),('lost','target')]:
        if [sum(m[side]==n for m in moves) for n in names] != passes['totals'][field]:
            raise ValueError('Overtake totals differ')
    return dict(round=rnd, hard=hard, source=source, drivers=drivers, moves=moves, roster=names)


if __name__=='__main__':
    files = inventory()
    races = json.loads((ROOT/'lib/data/results.json').read_text())['races']
    bundles = [[files[r['sourceEvent']+'/Race/'+f+'.json'] for f in ('session_laptimes','overtakes')]
               for r in races]
    fetch(i for pair in bundles for i in pair)
    data = [weekend(read(a),read(b),r['round']) for (a,b),r in zip(bundles,races,strict=True)]
    (ROOT/'lib/data/weekends.json').write_text(json.dumps(data,separators=(',',':'))+'\n')
