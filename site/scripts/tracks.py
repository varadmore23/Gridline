"""Prepare weekend timing and a representative trace per venue."""
import json
import math
from pathlib import Path
import subprocess

ROOT = Path(__file__).resolve().parents[1]
REV = (ROOT / 'scripts/telemetry.rev').read_text().strip()
ORDER = ['Practice 1', 'Practice 2', 'Practice 3', 'Sprint Qualifying', 'Sprint', 'Qualifying', 'Race']


def git(*args, stdin=None):
    return subprocess.check_output(['git', '-C', ROOT/'data/2026', *args], input=stdin)


def inventory():
    files = {}
    for line in git('ls-tree', '-rz', REV).decode().strip('\0').split('\0'):
        meta, path = line.split('\t', 1)
        if ' Grand Prix/' in path:
            files[path] = meta.split()[2]
    return files


def fetch(ids):
    unique = sorted(set(ids))
    checks = git('--no-lazy-fetch', 'cat-file', '--batch-check=%(objecttype)',
                 stdin=('\n'.join(unique) + '\n').encode())
    missing = [row.split()[0] for row in checks.splitlines() if row.endswith(b' missing')]
    if missing:
        # Request only missing objects from the filtered clone's promisor.
        git('-c', 'fetch.negotiationAlgorithm=noop', 'fetch', 'upstream',
            '--no-tags', '--no-write-fetch-head', '--recurse-submodules=no',
            '--filter=blob:none', '--stdin', stdin=b'\n'.join(missing) + b'\n')


def read(oid):
    return json.loads(git('--no-lazy-fetch', 'cat-file', 'blob', oid))


def numeric(value):
    return type(value) in (int, float) and math.isfinite(value)


def summarize(timing, race):
    cols = ['drv', 'time', 'iacc', 'del', 'status', 'pin', 'pout', 'lap', 's1', 's2', 's3']
    results, candidates = {}, []
    for code, t, accurate, deleted, status, pin, pout, lap, *sectors in zip(
            *(timing[k] for k in cols), strict=True):
        row = results.setdefault(code, dict(code=code, time=None, laps=0))
        row['laps'] += 1
        if (not numeric(t) or t <= 0 or accurate is not True or deleted is not False or
                status != '1' or pin not in ('None', None) or pout not in ('None', None)
                or (race and lap == 1)):
            continue
        row['time'] = min(row['time'] or t, t)
        if all(numeric(s) and s > 0 for s in sectors) and abs(sum(sectors) - t) <= 0.003:
            candidates.append((t, code, lap, sectors))
    return sorted(results.values(), key=lambda r: (r['time'] or math.inf, r['code'])), sorted(candidates)


def fit(xs, ys):
    # Rotate along the principal axis with a proper rotation (no reflection).
    mx, my = sum(xs)/len(xs), sum(ys)/len(ys)
    pairs = [(x-mx, y-my) for x, y in zip(xs, ys, strict=True)]
    theta = math.atan2(2*sum(x*y for x, y in pairs), sum(x*x-y*y for x, y in pairs))/2
    c, s = math.cos(theta), math.sin(theta)
    xy = [(c*x+s*y, s*x-c*y) for x, y in pairs]  # Cartesian Y up to screen Y down
    u, v = zip(*xy)
    if max(v)-min(v) > max(u)-min(u):
        xy = [(-y, x) for x, y in xy]
        u, v = zip(*xy)
    scale = min(356/(max(u)-min(u)), 186/(max(v)-min(v)))
    ox, oy = (max(u)+min(u))/2, (max(v)+min(v))/2
    return [[round(200+(x-ox)*scale, 2), round(115+(y-oy)*scale, 2)] for x, y in xy]


def nearest(values, target):
    return min(range(len(values)), key=lambda i: abs(values[i]-target))


def trace(tel, times, turns):
    seconds, driver, lap, sectors = times
    clock, dist = tel['time'], tel['distance']
    channels = ['time', 'distance', 'speed', 'brake', 'gear', 'throttle']
    for channel in channels + ['x','y']:
        if len(tel[channel]) != len(clock) or not all(map(numeric, tel[channel])):
            raise ValueError(channel)
    if len(clock) < 2 or abs(clock[-1] - seconds) > .001 or clock[0] != 0:
        raise ValueError('lap duration')
    for a in (clock, dist):
        if any(x >= y for x, y in zip(a, a[1:])):
            raise ValueError('non-monotonic')
    path = fit(tel['x'], tel['y'])
    if max(math.dist(a,b) for a,b in zip(path, path[1:]+path[:1])) > 25:
        raise ValueError('discontinuous position')
    return dict(driver=driver, lap=lap, length=round(dist[-1]-dist[0]),
                path=path,
                turns=[nearest(dist, d) for d in turns],
                sectors=[nearest(clock, t) for t in (sectors[0], sum(sectors[:2]))],
                **{k:tel[k] for k in channels})


def prepare():
    files = inventory()
    sessions, candidates, tracks = {}, {}, {}
    for path in files:
        if path.endswith('/session_laptimes.json'):
            event, name, _ = path.split('/')
            sessions.setdefault(event, []).append(name)
    fetch(oid for path, oid in files.items() if path.endswith(('/session_laptimes.json', '/Race/corners.json')))
    for event, weekend in sessions.items():
        rows = []
        # Race XY collapses in Monaco and has large jumps in Hungary at this revision.
        chosen = 'Qualifying' if event in ('Monaco Grand Prix','Hungarian Grand Prix') else 'Race'
        for name in sorted(weekend, key=ORDER.index):
            results, laps = summarize(read(files[f'{event}/{name}/session_laptimes.json']), name in ('Race','Sprint'))
            rows.append(dict(name=name, results=results))
            if name == chosen:
                candidates[event] = [(t,files[path]) for t in laps[:5]
                    if (path := f'{event}/{chosen}/{t[1]}/{t[2]}_tel.json') in files]
        tracks[event] = dict(event=event, session=chosen, sessions=rows)
    while candidates:
        if empty := [event for event, queue in candidates.items() if not queue]:
            raise ValueError(f'No complete race trace for {empty}')
        fetch(queue[0][1] for queue in candidates.values())
        for event, queue in list(candidates.items()):
            times, oid = queue.pop(0)
            corners = read(files[f'{event}/Race/corners.json'])
            turns = corners['Distance']
            if event == 'Hungarian Grand Prix':
                # Distance repeats and reverses. MVDistance preserves corner order.
                turns = [d for d,label in zip(corners['MVDistance'], corners['CornerLabel'], strict=True)
                         if label.isdigit()]
            try:
                tracks[event].update(trace(read(oid)['tel'], times, turns))
            except ValueError as error:
                print('Excluded', event, times[:3], error)
                continue
            del candidates[event]
    return list(tracks.values())


if __name__ == '__main__':
    data = prepare()
    output = ROOT / 'lib/data/tracks.json'
    temp = output.with_suffix('.tmp')
    temp.write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':'), allow_nan=False)+'\n')
    temp.replace(output)
    print(len(data), 'tracks prepared at', REV)
