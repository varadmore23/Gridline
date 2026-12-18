"""Audit the pinned Git tree and selected blobs without checking out the season."""
from collections import Counter, defaultdict
import csv
import json
from pathlib import Path
import subprocess

root = Path(__file__).resolve().parents[1]
rev = (root/'scripts/telemetry.rev').read_text().strip()

def git(*args):
    return subprocess.check_output(['git','-C',root/'data/2026',*args])

def inventory(paths):
    sessions = defaultdict(Counter)
    for path in paths:
        parts = path.split('/')
        if len(parts)<3 or not parts[0].endswith('Grand Prix'):
            continue
        entry = sessions['/'.join(parts[:2])]
        if len(parts)==3:
            entry[parts[-1]] += 1
        elif len(parts)==4:
            if parts[-1].endswith('_tel.json'):
                entry['laps'] += 1
            elif parts[-1]=='laptimes.json':
                entry['drivers'] += 1
    return sessions

def describe(obj):
    if isinstance(obj,dict):
        return {k:describe(v) for k,v in list(obj.items())[:65]}
    if isinstance(obj,list):
        return [len(obj),sum(v in (None,'None','NaN','') for v in obj),
                sorted({type(v).__name__ for v in obj})]
    return type(obj).__name__

if __name__=='__main__':
    paths = git('ls-tree','-rz','--name-only',rev).decode().strip('\0').split('\0')
    sessions = inventory(paths)
    samples = ['Las Vegas Grand Prix/Practice 1/session_laptimes.json','data_dictionary.json','schemas/telemetry.schema.json','CITATION.cff','LICENSE']
    for session,driver in [('Australian Grand Prix/Race','ALB'),('Australian Grand Prix/Practice 1','ALB'),
                           ('Chinese Grand Prix/Qualifying','VER'),('Chinese Grand Prix/Sprint','VER')]:
        base = session+'/'+driver+'/'
        laps = [p for p in paths if p.startswith(base) and p.endswith('_tel.json')]
        samples += [base+'laptimes.json',laps[0]]
    samples += [p for p in paths if p.startswith('Australian Grand Prix/Race/') and p.count('/')==2]
    report = dict(revision=rev,files=len(paths),sessions=sessions,samples={})
    for p in samples:
        raw = git('show',rev+':'+p)
        info = report['samples'][p] = dict(bytes=len(raw))
        if p.endswith('.json'):
            obj = json.loads(raw)
            info['shape'] = describe(obj)
            if p.endswith('_tel.json'):
                t = obj['tel']
                info['range'] = {k:[min(t[k]),max(t[k])] for k in ('time','speed','distance','x','y','throttle','brake')}
    (root/'work').mkdir(exist_ok=True)
    (root/'work/audit.json').write_text(json.dumps(report,indent=2))
    with (root/'docs/coverage.csv').open('w',newline='') as out:
        writer = csv.writer(out,lineterminator='\n')
        fields = sorted(set().union(*sessions.values()))
        writer.writerow(['session',*fields])
        for name, counts in sorted(sessions.items()):
            writer.writerow([name,*(counts[f] for f in fields)])
