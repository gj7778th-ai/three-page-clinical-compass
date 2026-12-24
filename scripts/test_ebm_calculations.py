"""The worked calculations in the EBM chapter match an independent recomputation and sit on the page."""
import importlib.util, pathlib, math
spec = importlib.util.spec_from_file_location('m', pathlib.Path(__file__).with_name('add-ebm-calculations.py')); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
def test_values():
    v = m.values()
    assert math.isclose(v['rr'], 0.75) and math.isclose(v['rrr'], 0.25) and math.isclose(v['arr'], 0.05) and round(v['nnt']) == 20
    assert math.isclose(v['orr'], (150 * 800) / (850 * 200))
    assert math.isclose(v['sens'], 0.9) and math.isclose(v['spec'], 0.9) and math.isclose(v['ppv'], 0.5) and math.isclose(v['npv'], 810 / 820)
    assert math.isclose(v['lrp'], 9) and math.isclose(v['lrn'], 1 / 9) and math.isclose(v['post_p'], v['ppv'])
    assert v['mean'] == 6 and v['median'] == 5 and v['mode'] == 4 and math.isclose(v['var'], 10) and math.isclose(v['sd'], math.sqrt(10)) and math.isclose(v['se'], math.sqrt(10 / 7))
def test_on_page():
    page = m.F.read_text(encoding='utf-8')
    assert page.count(m.S1) == 1 and page.count(m.S2) == 1 and m.block() in page
    for s in ['1 ÷ 0.05 = 20', '0.176 ÷ 0.25 = 0.71', '90 ÷ (90 + 90) = 50%', '√10 = 3.16']: assert s in page, s
