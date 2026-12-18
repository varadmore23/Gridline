import json, unittest
from scripts.circuit_history import ROOT

class HistoryTest(unittest.TestCase):
    def test_profiles(self):
        profiles=json.loads((ROOT/'lib/data/circuit-history.json').read_text())
        races=json.loads((ROOT/'lib/data/results.json').read_text())['races']
        tracks={t['event']:t for t in json.loads((ROOT/'lib/data/tracks.json').read_text())}
        self.assertEqual(len(profiles),23)
        self.assertEqual(len({c['id'] for c in profiles}),23)
        self.assertEqual([c['round'] for c in profiles if not c['previous']], [14,16])
        for c,r in zip(profiles,races):
            self.assertEqual(c['round'],r['round'])
            self.assertGreaterEqual(c['starts'],c['wins'])
            self.assertTrue(c['leaders'])
            self.assertRegex(c['record'],r'^\d:\d\d\.\d{3}$')
            for name in c['names']:
                self.assertIn(int(name),range(1,len(tracks[r['sourceEvent']]['turns'])+1))
        self.assertEqual(profiles[8]['wins'],9)
        self.assertEqual(len(profiles[4]['leaders']),2)
