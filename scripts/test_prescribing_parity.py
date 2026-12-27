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