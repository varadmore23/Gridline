import unittest
from scripts.audit import inventory, describe


class AuditTests(unittest.TestCase):
    def test_scope(self):
        prefix = 'São Paulo Grand Prix/Race/'
        result = inventory([prefix+'VER/2_tel.json', prefix+'VER/laptimes.json',
                            prefix+'weather.json','Pre-Season Testing/Race/VER/2_tel.json'])
        self.assertEqual(dict(result), {prefix[:-1]: {'laps':1,'drivers':1,'weather.json':1}})

    def test_missing(self):
        self.assertEqual(describe([0.0,None,'None',False]),[4,2,['NoneType','bool','float','str']])
