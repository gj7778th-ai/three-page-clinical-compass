import tempfile, unittest, zipfile, importlib.util
from pathlib import Path
spec=importlib.util.spec_from_file_location('pack',Path(__file__).with_name('pack-uploads-archive.py'))
module=importlib.util.module_from_spec(spec);spec.loader.exec_module(module)
class Backups(unittest.TestCase):
 def test_all_upload_bytes_survive_in_zip_parts_and_git_is_excluded(self):
  with tempfile.TemporaryDirectory() as t:
   source=Path(t)/'original';out=Path(t)/'backups';source.mkdir()
   (source/'a.txt').write_bytes(b'original text');(source/'b.bin').write_bytes(bytes(range(60)))
   (source/'.git').mkdir();(source/'.git'/'config').write_text('must not archive')
   m=module.pack(source,out,max_bytes=65)
   self.assertEqual(m['fileCount'],2);self.assertEqual(len(m['parts']),2)
   for part in m['parts']:
    with zipfile.ZipFile(out/part['name']) as z:
     for f in part['files']:self.assertEqual(z.read(f['name']),(source/f['name']).read_bytes())
if __name__=='__main__':unittest.main()