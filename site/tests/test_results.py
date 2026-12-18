"""Offline checks for the published 2026 Jolpica snapshot."""
from collections import Counter
import json
import unittest

from scripts.results import OUTPUT, reconcile, row


class ResultTests(unittest.TestCase):
    def test_missing_values_stay_unavailable(self):
        entry = dict(Driver={'code': 'TST'}, Constructor={'name': 'Example'}, grid='0',
                     laps='0', position='21', points='0', status='Did not start')
        self.assertEqual(row('qualifying', entry)['q1'], '')
        result = row('results', entry)
        self.assertEqual(result['time'], '')
        self.assertIsNone(result['fastestRank'])
        self.assertIsNone(result['fastestLap'])

    def test_conflicting_points_stop_publication(self):
        with self.assertRaisesRegex(ValueError, 'points differ'):
            reconcile([dict(code='A', points=2)],
                      [dict(results=[], sprint=[dict(code='A', points=1)])], 'code')

    def test_all_rounds(self):
        data = json.loads(OUTPUT.read_text())
        races = data['races']
        self.assertEqual([r['round'] for r in races], list(range(1, 24)))
        self.assertEqual(len(data['drivers']), 25)
        self.assertEqual(len(data['teams']), 11)
        self.assertEqual(sum(len(r['qualifying']) for r in races), 501)
        self.assertEqual(sum(len(r['sprint']) for r in races), 132)
        for race in races:
            self.assertEqual([r['position'] for r in race['results']], list(range(1, 23)))
            self.assertEqual(sum(r['fastestRank'] == 1 for r in race['results']), 1)
            for session in ['results', 'qualifying', 'sprint']:
                codes = [r['code'] for r in race[session]]
                self.assertEqual(len(set(codes)), len(codes))
                self.assertTrue(set(codes) <= {d['code'] for d in data['drivers']})

    def test_race_wins_and_points(self):
        data = json.loads(OUTPUT.read_text())
        for key, entities in [('team', data['teams']), ('code', data['drivers'])]:
            scores = Counter()
            wins = Counter()
            for i, event in enumerate(data['races']):
                wins[event['results'][0][key]] += 1
                for entry in event['results'] + event['sprint']:
                    scores[entry[key]] += entry['points']
                for entity in entities:
                    self.assertEqual(scores[entity[key]], entity['progress'][i])
            for entity in entities:
                self.assertEqual(scores[entity[key]], entity['points'])
                self.assertEqual(wins[entity[key]], entity['wins'])
