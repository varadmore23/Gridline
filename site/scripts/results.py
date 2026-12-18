"""Prepare a noncommercial, attributed 2026 snapshot from Jolpica F1."""
from datetime import datetime, timezone
import json
from pathlib import Path
import time
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parents[1]
CACHE = ROOT / 'work/results'
OUTPUT = ROOT / 'lib/data/results.json'
BASE = 'https://api.jolpi.ca/ergast/f1/2026/'
ALIASES = {'Brazilian Grand Prix': 'São Paulo Grand Prix',
           'Bahrain Grand Prix in Malaysia': 'Bahrain Grand Prix'}


def pages(endpoint):
    offset, total = 0, None
    while total is None or offset < total:
        file = CACHE / f'{endpoint}-{offset}'
        if not file.exists():
            time.sleep(1)
            with urlopen(f'{BASE}{endpoint}/?limit=100&offset={offset}', timeout=30) as res:
                data = json.load(res)
            file.write_text(json.dumps(data))
        page = json.loads(file.read_text())['MRData']
        if (int(page['offset']) != offset or int(page['limit']) != 100
                or total is not None and int(page['total']) != total):
            raise ValueError(f'Unexpected page for {endpoint} at {offset}')
        total = int(page['total'])
        yield page
        offset += 100


def standings(key):
    endpoint = key.lower() + 'standings'
    page, = pages(endpoint)
    table, = page['StandingsTable']['StandingsLists']
    rows = sorted(table[key+'Standings'], key=lambda x: int(x['position']))
    if [int(r['position']) for r in rows] != list(range(1, int(page['total']) + 1)):
        raise ValueError('Incomplete standings')
    return int(table['round']), rows


def row(kind, entry):
    common = dict(code=entry['Driver']['code'], position=int(entry['position']),
                  team=entry['Constructor']['name'])
    if kind == 'qualifying':
        return dict(**common, q1=entry.get('Q1') or '', q2=entry.get('Q2') or '',
                    q3=entry.get('Q3') or '')
    common['points'] = int(entry['points'])
    if kind == 'sprint':
        return common
    best = entry.get('FastestLap', {})
    return dict(**common, status=entry['status'], time=entry.get('Time', {}).get('time', ''),
                grid=int(entry['grid']), laps=int(entry['laps']),
                fastest=best.get('Time', {}).get('time', ''),
                fastestRank=int(best['rank']) if best.get('rank') else None,
                fastestLap=int(best['lap']) if best.get('lap') else None)


def calendar():
    races = {}
    for endpoint, field in [('results','Results'), ('sprint','SprintResults'),
                            ('qualifying','QualifyingResults')]:
        count = 0
        for page in pages(endpoint):
            for event in page['RaceTable']['Races']:
                n, name = int(event['round']), event['raceName']
                circuit = event['Circuit']
                location = circuit['Location']
                if n not in races and endpoint == 'results':
                    races[n] = dict(round=n, event=name, sourceEvent=ALIASES.get(name, name),
                                    date=event['date'], circuit=circuit['circuitName'],
                                    city=location['locality'], country=location['country'],
                                    lat=float(location['lat']), lon=float(location['long']),
                                    results=[], qualifying=[], sprint=[])
                if event['season'] != '2026' or races[n]['event'] != name:
                    raise ValueError('Mismatched event')
                races[n][endpoint].extend(row(endpoint, x) for x in event[field])
                count += len(event[field])
        if count != int(page['total']):
            raise ValueError('Incomplete results')
        for race in races.values():
            rows = race[endpoint]
            rows.sort(key=lambda x: x['position'])
            if len({r['code'] for r in rows}) != len(rows):
                raise ValueError('Duplicate driver in session')
    return [races[n] for n in sorted(races)]


def reconcile(rows, races, key):
    entities = {r[key]: r for r in rows}
    if len(entities) != len(rows):
        raise ValueError(f'Duplicate {key}')
    totals = dict.fromkeys(entities, 0)
    for race in races:
        for result in race['results'] + race['sprint']:
            totals[result[key]] += result['points']
        for name, entity in entities.items():
            entity.setdefault('progress', []).append(totals[name])
    if any(entity['points'] != totals[name] for name, entity in entities.items()):
        raise ValueError(f'{key} points differ from standings')


def prepare():
    race_count, standings_rows = standings('Driver')
    team_count, constructors = standings('Constructor')
    races = calendar()
    if team_count != race_count or [r['round'] for r in races] != list(range(1, race_count + 1)):
        raise ValueError('Inconsistent championship rounds')
    drivers = []
    for entry in standings_rows:
        d = entry['Driver']
        drivers.append(dict(code=d['code'], name=d['givenName']+' '+d['familyName'],
                            number=d['permanentNumber'], team=entry['Constructors'][0]['name'],
                            nationality=d['nationality'], points=int(entry['points']),
                            wins=int(entry['wins'])))
    teams = [dict(team=r['Constructor']['name'], points=int(r['points']), wins=int(r['wins']))
             for r in constructors]
    reconcile(drivers, races, 'code')
    reconcile(teams, races, 'team')
    updated = datetime.fromtimestamp((CACHE/'driverstandings-0').stat().st_mtime, timezone.utc)
    return dict(updated=updated.date().isoformat(), round=race_count, drivers=drivers,
                teams=teams, races=races, source=BASE,
                attribution='Adapted from Jolpica F1 under CC BY-NC-SA 4.0',
                license='https://creativecommons.org/licenses/by-nc-sa/4.0/')


if __name__ == '__main__':
    CACHE.mkdir(exist_ok=True, parents=True)
    snapshot = prepare()
    OUTPUT.write_text(json.dumps(snapshot, separators=(',', ':'), ensure_ascii=False)+'\n')
    print(f"Saved {snapshot['round']} rounds to {OUTPUT}")
