import unittest
from clinical_batch import normalise,choose
class BatchTests(unittest.TestCase):
    def test_quantity_unchanged(self):
        self.assertEqual(normalise("500mcg daily; 0.5 µg/kg; 1 μg; 25–50mcg"),"500 micrograms daily; 0.5 micrograms/kg; 1 microgram; 25–50 micrograms")
    def test_no_ambiguous_conversion(self):
        self.assertEqual(normalise("5mg, 5U, 20 IU, .5mcg, mcg/mL, productmcg"),"5mg, 5U, 20 IU, .5mcg, mcg/mL, productmcg")
    def test_avoid_repeat_and_held(self):
        rows=[{"display":i,"held":"drift" if i==3 else None} for i in range(1,105)]
        picked=choose(rows,{1,2},100)
        self.assertEqual(len(picked),100);self.assertEqual(picked[0]["display"],4)
        self.assertFalse({1,2,3}&{r["display"] for r in picked})
if __name__=="__main__":unittest.main()
