import json
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
RECORDS = json.loads((ROOT / 'lib/data/people.json').read_text())
SEASON = json.loads((ROOT / 'lib/data/results.json').read_text())
ASSETS = ROOT / 'public/people'


class Profiles(unittest.TestCase):
    def test_driver_history(self):
        self.assertEqual(set(RECORDS['drivers']), {d['code'] for d in SEASON['drivers']})
        for code, d in RECORDS['drivers'].items():
            self.assertEqual(sum(s['wins'] for s in d['history']), d['wins'])
            self.assertEqual(d['history'][-1]['last'], 2026)
            self.assertTrue(d['wins'] <= d['podiums'] <= d['starts'])
            self.assertEqual(len(list(ASSETS.glob(code+'.*'))), 1)
        self.assertEqual(len(RECORDS['drivers']['HAM']['titles']), 7)
        self.assertEqual([stint['name'] for stint in RECORDS['drivers']['LAW']['history'][-3:]],
                         ['Racing Bulls', 'Red Bull', 'Racing Bulls'])

    def test_factories(self):
        self.assertEqual(len(RECORDS['teams']), 11)
        for team, record in RECORDS['teams'].items():
            self.assertTrue(all(record[k] for k in ['engine', 'chief', 'base', 'debut', 'chassis']))
            name = {'red-bull':'redbullracing','haas':'haasf1team'}.get(team,team.replace('-',''))
            for suffix in ['.webp','-car.webp']:
                self.assertEqual((ASSETS/(name+suffix)).read_bytes()[8:12], b'WEBP')
