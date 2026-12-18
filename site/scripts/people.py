"""Build compact career histories from the attributed F1DB release and team pages."""
import csv
import hashlib
from html import unescape
from io import TextIOWrapper
from itertools import groupby
import json
from pathlib import Path
import re
from urllib.request import urlopen
from zipfile import ZipFile

BASE = Path(__file__).resolve().parents[1]
CACHE = BASE / 'work/people'
RELEASE = 'https://github.com/f1db/f1db/releases/download/v2026.23.0/f1db-csv.zip'
HASH = '4507ecb6ccdaba59a65432bcf2645bee9473a5d7ee04e70295c420a57a353780'


def fetch(name, url):
    path = CACHE / name
    if not path.is_file():
        with urlopen(url, timeout=35) as http:
            path.write_bytes(http.read())
    return path


def team_info(key):
    slug = 'red-bull-racing' if key == 'red-bull' else key
    url = 'https://www.formula1.com/en/teams/' + slug
    page = fetch(slug, url).read_text()
    text = unescape(re.sub(' +', ' ', re.sub('<[^>]+>', ' ', page)))
    match = re.search(r'Full Team Name (.+?) Base (.+?) Team Chief (.+?) Technical Chief .+? Chassis (.+?) Power Unit (.+?) Reserve Driver', text)
    if not match:
        raise ValueError(url)
    return dict(zip(['full','base','chief','chassis','engine'], match.groups()), url=url)


def build():
    CACHE.mkdir(parents=True, exist_ok=True)
    archive = fetch('history.zip', RELEASE)
    assert hashlib.sha256(archive.read_bytes()).hexdigest() == HASH
    with ZipFile(archive) as db:
        def records(name):
            with db.open('f1db-' + name + '.csv') as raw:
                return list(csv.DictReader(TextIOWrapper(raw, encoding='utf8')))
        races = records('races-race-results')
        drivers = {d['id']:d for d in records('drivers')}
        teams = {d['id']:d for d in records('constructors')}
        champions = records('seasons-driver-standings')
        winners = records('seasons-constructor-standings')

    def stats(row, key, standings, field):
        years = [int(s['year']) for s in standings if s[field] == key and s['championshipWon'] == 'true']
        assert len(years) == int(row['totalChampionshipWins'])
        return dict(titles=years, starts=int(row['totalRaceStarts']), wins=int(row['totalRaceWins']),
                    podiums=int(row['totalPodiums']), poles=int(row['totalPolePositions']),
                    fastest=int(row['totalFastestLaps']), best=int(row['bestRaceResult']))

    current = [r for r in races if r['year'] == '2026']
    people, factories = {}, {}
    for key in sorted({r['driverId'] for r in current}):
        row = drivers[key]
        timeline = []
        for team, rows in groupby((r for r in races if r['driverId']==key), lambda r:r['constructorId']):
            group = list(rows)
            timeline.append(dict(name=teams[team]['name'], first=int(group[0]['year']),
                                 last=int(group[-1]['year']), entries=len(group),
                                 wins=sum(r['positionNumber']=='1' for r in group)))
        people[row['abbreviation']] = dict(**stats(row,key,champions,'driverId'),
                                           birthplace=row['placeOfBirth'], history=timeline)
    for key in sorted({r['constructorId'] for r in current}):
        row = teams[key]
        factories[key] = dict(**stats(row,key,winners,'constructorId'), **team_info(key),
                               debut=min(int(r['year']) for r in races if r['constructorId']==key))
    expected = json.loads((BASE/'lib/data/results.json').read_text())
    assert set(people) == {r['code'] for r in expected['drivers']} and len(factories)==11
    return {'drivers':people,'teams':factories}


if __name__ == '__main__':
    output = BASE/'lib/data/people.json'
    output.write_text(json.dumps(build(), ensure_ascii=False, indent=2)+'\n')
