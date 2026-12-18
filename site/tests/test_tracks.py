import json
import math
import unittest
from scripts.tracks import ROOT, summarize


class TracksTest(unittest.TestCase):
    def test_validity(self):
        timing = dict(drv=['ONE']*5+['TWO'], time=[91, 90, 88, 86, 85, 'None'],
                      lap=[1,2,3,4,5,1],
                      status=['1','1','1','12','1','1'], iacc=[True]*6,
                      pin=['None']*4+[71,'None'], pout=['None']*6,
                      s1=[30]*6, s2=[30]*6, s3=[30]*6)
        timing['del'] = [False,False,True,False,False,False]
        results, candidates = summarize(timing, True)
        self.assertEqual(results, [dict(code='ONE', time=90, laps=5), dict(code='TWO', time=None, laps=1)])
        self.assertEqual(len(candidates), 1)

    def test_snapshot(self):
        tracks = json.loads((ROOT / 'lib/data/tracks.json').read_text())
        self.assertEqual(len({t['event'] for t in tracks}), 23)
        self.assertEqual(sum(len(t['sessions']) for t in tracks), 115)
        for t in tracks:
            with self.subTest(event=t['event']):
                p = t['path']
                for x,y in p:
                    self.assertTrue(22 <= x <= 378 and 22 <= y <= 208)
                self.assertLessEqual(max(math.dist(a,b) for a,b in zip(p,p[1:]+p[:1])), 25)
                for k in ('speed','time','brake','gear','distance','throttle'):
                    self.assertEqual(len(t[k]), len(p))
                for k in ('turns','sectors'):
                    self.assertEqual(t[k],sorted(set(t[k])))
                    self.assertTrue(all(0 < i < len(p)-1 for i in t[k]))
                self.assertEqual(len(t['sectors']),2)
                self.assertEqual(bool(t['turns']), t['event'] not in ('Bahrain Grand Prix','Spanish Grand Prix'))
                session = next(s for s in t['sessions'] if s['name']==t['session'])
                self.assertAlmostEqual(session['results'][0]['time'], t['time'][-1], places=3)
                if t['event']=='Las Vegas Grand Prix':
                    self.assertTrue(all(r['time'] is None for r in t['sessions'][0]['results']))
