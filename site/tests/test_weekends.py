import json
import unittest

from scripts.weekends import ROOT, SOURCES, clean, drift, summarize, weekend


def row(n, **changes):
    return dict(dict(lap=n, time=90+n/10, drv="ABC", compound="MEDIUM", stint=1,
                     pin=None, pout="None", iacc=True, status="1", **{"del":False}), **changes)


class WeekendAnalysis(unittest.TestCase):
    def test_filters_and_visits(self):
        laps = [row(1), row(2), row(3, pin=191), row(4, pout=211, stint=2, compound="HARD"),
                row(5, stint=2, compound="HARD", status="14"), row(6, stint=2, compound="HARD")]
        d = summarize(laps)
        self.assertEqual(d['count'], 2)
        self.assertEqual(d['average'], 90.4)
        self.assertEqual([x['average'] for x in d['byTyre']], [90.2, 90.6])
        self.assertEqual(d['pits'], [dict(lap=3, seconds=20)])
        self.assertEqual([x['count'] for x in d['stints']], [1,1])
        self.assertFalse(clean(row(5, time='None')))
        self.assertFalse(clean(row(5, **{'del':True})))
        self.assertIsNone(summarize([row(1)])['average'])

    def test_progression_and_ideal(self):
        laps = [row(1, pos=4), row(2, pos=3, s1=30, s2=30, s3=30.2),
                row(3, pos=0, s1=29, s2=31, s3=30.3, stint=2)]
        data = summarize(laps)
        self.assertEqual(json.loads(data["trace"]), [[1,4,None,1],[2,3,90.2,1],[3,None,90.3,2]])
        self.assertEqual(data["ideal"], 89.2)
        self.assertIsNone(summarize(laps[:2])["ideal"])

    def test_drift(self):
        stint = [row(n) for n in range(1,10)]
        stint[3]['time'] = 100
        self.assertEqual(drift(stint), .1)
        self.assertIsNone(drift(stint[:6]))
        self.assertIsNone(drift([row(n,compound="WET") for n in range(1,10)]))

    def test_pass_counts(self):
        timing={k:[v] for k,v in row(2).items()}
        passes=dict(drivers=['ABC','XYZ'],events=dict(a=[0,1],b=[1,0],x=[0,1],s=[3,1],lap=[2,3]),
                    totals=dict(made=[1,0],lost=[0,1]))
        self.assertEqual(len(weekend(timing,passes,1)['moves']),1)
        passes['totals']['made']=[1,1]
        with self.assertRaises(ValueError):
            weekend(timing,passes,1)

    def test_coverage(self):
        data = json.loads((ROOT/'lib/data/weekends.json').read_text())
        races = json.loads((ROOT/'lib/data/results.json').read_text())['races']
        self.assertEqual(len(data),23)
        self.assertEqual(len(SOURCES),23)
        for r,w in zip(races,data,strict=True):
            self.assertEqual(w['round'],r['round'])
            self.assertEqual((w['hard'],w['source']),SOURCES[r['round']-1])
            self.assertIn(w['hard'], (1,2,3))
            self.assertEqual(set(w['roster']),{d['code'] for d in r['results']})
            for d in w['drivers']:
                self.assertEqual(sum(x['count'] for x in d['stints']),d['count'])
                self.assertTrue(all(p['seconds']>0 for p in d['pits']))
                self.assertTrue(all(1<=x['start']<=x['end']<=r['results'][0]['laps'] for x in d['stints']))
