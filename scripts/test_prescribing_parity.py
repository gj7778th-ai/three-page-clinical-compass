import json
import re
from pathlib import Path
import importlib.util
import pytest

def test_offline_prescribing_seed_matches_every_catalogue_field():
    text = Path('public/tools/prescribing/index.html').read_text()
    seed = re.search(r'<script id="seed" type="application/json">(.*?)</script>', text, re.S)
    assert seed
    assert json.loads(seed.group(1)) == json.loads(Path('public/tools/prescribing/catalogue.json').read_text())

def test_sync_preserves_surrounding_html_and_escapes_script_tags(tmp_path, monkeypatch):
    spec = importlib.util.spec_from_file_location('prescribing_sync', 'scripts/sync-prescribing-catalogue.py')
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    monkeypatch.chdir(tmp_path)
    folder = Path('public/tools/prescribing')
    folder.mkdir(parents=True)
    records = [{'name': 'Example', 'note': '</script><script>example</script>'}]
    (folder/'catalogue.json').write_text(json.dumps(records))
    page = folder/'index.html'
    page.write_text('BEFORE<script id="seed" type="application/json">[]</script>AFTER')
    assert not module.synchronise()
    module.synchronise(True)
    assert module.synchronise()
    text = page.read_text()
    assert text.startswith('BEFORE') and text.endswith('AFTER')
    assert text.count('</script>') == 1
    module.synchronise(True)
    assert page.read_text() == text
    page.write_text(text + '<script id="seed" type="application/json">[]</script>')
    with pytest.raises(ValueError, match='exactly one'):
        module.synchronise(True)

def test_valaciclovir_source_linked_draft_has_indication_safety_and_pbs_provenance():
    catalogue = json.loads(Path('public/tools/prescribing/catalogue.json').read_text())
    record = next(item for item in catalogue if item['name'] == 'valaciclovir')
    assert record['status'] == 'source-linked draft'
    assert '1 g orally three times daily for 7 days' in record['adult']
    assert 'not been established' in record['paediatric']
    assert 'https://www.safetyandquality.gov.au/medicine-finder/apx-valaciclovir' in record['sources']
    assert record['pbsChecked'] == '2026-12-01'
    assert '5962' in record['pbs'] and '5968' in record['pbs']
    assert 'renal dose table' in record['reviewNotes']
    assert 'No numeric' not in record['paediatric']
def test_aciclovir_source_linked_draft_has_renal_and_pbs_status_caveats():
    catalogue = json.loads(Path('public/tools/prescribing/catalogue.json').read_text())
    record = next(item for item in catalogue if item['name'] == 'aciclovir')
    assert record['status'] == 'source-linked draft'
    assert '800 mg five times daily' in record['adult']
    assert 'CrCl 10–25 mL/min/1.73 m²' in record['renal']
    assert 'CrCl <10 mL/min/1.73 m²' in record['renal']
    assert 'not been established' in record['paediatric']
    assert 'https://www.safetyandquality.gov.au/medicine-finder/aciclovir-wgr' in record['sources']
    assert 'Not checked against the current PBS Schedule' in record['pbs']
    assert 'PBS listing/restrictions were not checked' in record['reviewNotes']
def test_amoxicillin_source_linked_draft_preserves_product_specific_dose_caveats():
    catalogue = json.loads(Path('public/tools/prescribing/catalogue.json').read_text())
    record = next(item for item in catalogue if item['name'] == 'amoxicillin')
    assert record['status'] == 'source-linked draft'
    assert '250 mg orally every 8 hours' in record['adult']
    assert '20 mg/kg/day' in record['paediatric']
    assert 'not a universal empiric prescribing regimen' in record['adult']
    assert 'No oral recommendation for neonates' in record['paediatric']
    assert 'https://www.safetyandquality.gov.au/medicine-finder/amoxil-oral' in record['sources']
    assert 'Not checked against the current PBS Schedule' in record['pbs']
    assert 'No renal CrCl dose bands' in record['reviewNotes']
def test_cefalexin_source_linked_draft_has_product_specific_dose_and_interaction_caveats():
    catalogue = json.loads(Path('public/tools/prescribing/catalogue.json').read_text())
    record = next(item for item in catalogue if item['name'] == 'cefalexin')
    assert record['status'] == 'source-linked draft'
    assert '250 mg orally every 6 hours' in record['adult']
    assert '25–50 mg/kg/day' in record['paediatric']
    assert '75–100 mg/kg/day' in record['paediatric']
    assert 'metformin' in ' '.join(item['drug'] for item in record['interactions']).lower()
    assert 'https://www.safetyandquality.gov.au/medicine-finder/apo-cephalexin-capsules' in record['sources']
    assert 'Not checked against the current PBS Schedule' in record['pbs']
    assert 'renal dose bands' in record['reviewNotes']


def test_flucloxacillin_source_linked_draft_has_safety_dosing_and_pbs_provenance():
    catalogue = json.loads(Path('public/tools/prescribing/catalogue.json').read_text())
    record = next(item for item in catalogue if item['name'] == 'flucloxacillin')
    assert record['status'] == 'source-linked draft'
    assert '250 mg, 6 hourly' in record['adult']
    assert 'do not calculate' in record['paediatric']
    assert 'high-anion-gap metabolic acidosis' in record['interactions'][0]
    assert 'previous flucloxacillin-associated jaundice' in record['contraindications']
    assert record['pbsChecked'] == '2026-12-01'
    assert '17381' in record['pbs']
    assert 'source-linked development draft' in record['reviewNotes']

def test_doxycycline_source_linked_draft_has_age_interaction_and_pbs_caveats():
    catalogue = json.loads(Path('public/tools/prescribing/catalogue.json').read_text())
    record = next(item for item in catalogue if item['name'] == 'doxycycline')
    assert record['status'] == 'source-linked draft'
    assert '200 mg on the first day' in record['adult']
    assert 'No general paediatric dose entered' in record['paediatric']
    assert 'Methoxyflurane' in ' '.join(record['interactions'])
    assert record['pbsChecked'] == '2026-12-01'
    assert 'source-linked development record' in record['reviewNotes']

def test_metronidazole_source_linked_draft_has_indication_specific_regimen_warning():
    catalogue = json.loads(Path('public/tools/prescribing/catalogue.json').read_text())
    record = next(item for item in catalogue if item['name'] == 'metronidazole')
    assert record['status'] == 'source-linked draft'
    assert 'maximum of 4 g in 24 hours' in record['adult']
    assert 'Paediatric weight-based dosing not entered' in record['reviewNotes']
    assert 'warfarin' in record['interactions'][0].lower()
    assert record['pbsChecked'] == '2026-12-01'
    assert 'source-linked development record' in record['reviewNotes']

def test_trimethoprim_source_linked_draft_captures_hyperkalaemia_and_antifolate_risks():
    catalogue = json.loads(Path('public/tools/prescribing/catalogue.json').read_text())
    record = next(item for item in catalogue if item['name'] == 'trimethoprim')
    assert record['status'] == 'source-linked draft'
    assert '300 mg orally once daily for 7 days' in record['adult']
    assert 'severe hyperkalaemia' in record['interactions'][0]
    assert 'methotrexate' in ' '.join(record['interactions']).lower()
    assert 'CrCl 15–30 mL/min' in record['renal']
    assert 'Not checked against the live PBS Schedule' in record['pbs']
    assert 'AI-drafted source-linked development record' in record['reviewNotes']

def test_nitrofurantoin_source_linked_draft_captures_renal_and_tissue_limitations():
    catalogue = json.loads(Path('public/tools/prescribing/catalogue.json').read_text())
    record = next(item for item in catalogue if item['name'] == 'nitrofurantoin')
    assert record['status'] == 'source-linked draft'
    assert '50–100 mg orally four times daily' in record['adult']
    assert 'NOT use for pyelonephritis' in record['adult']
    assert 'G6PD deficiency' in record['contraindications']
    assert 'CrCl <60 mL/min' in record['renal']
    assert 'Not checked against the live PBS Schedule' in record['pbs']
    assert 'AI-drafted source-linked development record' in record['reviewNotes']

 
def test_azithromycin_source_linked_draft_captures_qt_and_tga_safety():
    catalogue = json.loads(Path('public/tools/prescribing/catalogue.json').read_text())
    record = next(item for item in catalogue if item['name'] == 'azithromycin')
    assert record['status'] == 'source-linked draft'
    assert '500 mg once daily on day 1' in record['adult']
    assert '10 mg/kg or 20 mg/kg' in record['paediatric']
    assert 'QT prolongation' in record['effects']
    assert 'Not checked against the live PBS Schedule' in record['pbs']
    assert 'azithromycin-and-rare-risk-cardiovascular-death' in ' '.join(record['sources'])

def test_clarithromycin_source_linked_draft_captures_cyp3a4_and_renal_adjustment():
    catalogue = json.loads(Path('public/tools/prescribing/catalogue.json').read_text())
    record = next(item for item in catalogue if item['name'] == 'clarithromycin')
    assert record['status'] == 'source-linked draft'
    assert '250 mg orally twice daily' in record['adult']
    assert '7.5 mg/kg orally twice daily' in record['paediatric']
    assert 'CrCl <30 mL/min' in record['renal']
    assert 'Simvastatin or lovastatin' in ' '.join(item['drug'] for item in record['interactions'])
    assert 'Not checked against the live PBS Schedule' in record['pbs']
