"""Build the small server-side lap index without opening any telemetry blobs."""
import json
import re
from collections import defaultdict
from tracks import ROOT, REV, ORDER, fetch, inventory, numeric, read


def build():
    files = inventory()
    available = defaultdict(lambda: defaultdict(set))
    for path in files:
        m = re.fullmatch(r'(.+ Grand Prix/[^/]+)/([A-Z]{3})/(\d+)_tel.json',path)
        if m:
            session, driver, lap = m.groups()
            available[session][driver].add(int(lap))
    fetch(files[s+'/'+name] for s in available for name in ['drivers.json', 'session_laptimes.json'])
    events = {}
    for session in sorted(available, key=lambda s: ORDER.index(s.split('/')[1])):
        event, name = session.split('/')
        profiles = {d['driver']: d for d in read(files[session+'/drivers.json'])['drivers']}
        t = read(files[session+'/session_laptimes.json'])
        lookup = {(c,n):i for i,(c,n) in enumerate(zip(t['drv'], t['lap'],strict=True))}
        rows = []
        for code, laps in sorted(available[session].items()):
            driver = profiles.get(code,{})
            label = (' '.join([driver['fn'],driver['ln']]) if driver.get('fn') not in (None,'None','') else code)
            team = driver.get('team')
            times = []
            for lap in sorted(laps):
                i = lookup.get((code,lap))
                if i is None or not all(numeric(t[k][i]) and t[k][i]>0 for k in ['time','s1','s2','s3']):
                    times.append([lap])
                    continue
                clean = (t['iacc'][i] is True and t['del'][i] is False and t['status'][i]=='1'
                         and t['pin'][i] in (None,'None') and t['pout'][i] in (None,'None')
                         and (name not in ('Race','Sprint') or lap>1))
                times.append([lap,*[round(t[k][i]*1000) for k in ['time','s1','s2','s3']],t['compound'][i],int(clean)])
            rows.append(dict(code=code,name=label,team=team if team and team!='None' else 'Unlisted team',
                             number=str(driver.get('dn','—')),times=times))
        # Parse the requested session only. Keep thousands of tuples out of TS type inference.
        events.setdefault(event,{})[name] = json.dumps(rows,ensure_ascii=False,separators=(',',':'))
    return {'revision':REV,'events':events}


if __name__ == '__main__':
    catalog = build()
    output = ROOT/'app/telemetry/lap-index.json'
    temp = output.with_suffix('.tmp')
    temp.write_text(json.dumps(catalog,ensure_ascii=False,separators=(',',':'))+'\n')
    temp.replace(output)
