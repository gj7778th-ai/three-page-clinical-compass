import { describe, it, expect, vi } from 'vitest';
import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';
import { readAttachedGuidePictures } from '@/lib/guidePictures.server';

describe('guide picture file access', () => {
  it('only the uploader can read raw files; visitors and other accounts cannot', async () => {
    const db = new PGlite();
    try {
      await db.exec(`create role anon; create role authenticated;
        create schema auth; create schema storage;
        grant usage on schema auth,storage to anon,authenticated;
        create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid',true),'')::uuid $$;
        create table storage.objects(bucket_id text, name text, owner_id text);
        grant select on storage.objects to anon,authenticated;
        alter table storage.objects enable row level security;
        create policy "Readers view guide teaching files" on storage.objects for select to anon,authenticated using(bucket_id='guide-pictures');
        insert into storage.objects values ('guide-pictures','teaching/private.jpg','00000000-0000-0000-0000-000000000001'),
        ('hidden-sheets','private.json','00000000-0000-0000-0000-000000000001');`);
      await db.exec(readFileSync('drizzle/migrations/0014_restrict_guide_picture_storage_reads.sql','utf8'));
      await db.exec("set role anon");
      expect((await db.query('select * from storage.objects')).rows).toHaveLength(0);
      await db.exec("reset role; select set_config('test.uid','00000000-0000-0000-0000-000000000002',false); set role authenticated");
      expect((await db.query('select * from storage.objects')).rows).toHaveLength(0);
      await db.exec("reset role; select set_config('test.uid','00000000-0000-0000-0000-000000000001',false); set role authenticated");
      expect((await db.query('select * from storage.objects')).rows).toEqual([{bucket_id:'guide-pictures',name:'teaching/private.jpg',owner_id:'00000000-0000-0000-0000-000000000001'}]);
    } finally { await db.close(); }
  });
});

function clients(rows: unknown[], error: unknown = null) {
  const limit = vi.fn().mockResolvedValue({data:rows,error});
  const eq = vi.fn().mockReturnValue({limit});
  const select = vi.fn().mockReturnValue({eq});
  const createSignedUrls = vi.fn().mockResolvedValue({data:[{path:'teaching/pedigree.jpg',signedUrl:'https://example.test/temporary-link'}],error:null});
  const reader = {from:vi.fn().mockReturnValue({select})} as unknown as SupabaseClient<Database>;
  const signer = {storage:{from:vi.fn().mockReturnValue({createSignedUrls})}} as unknown as SupabaseClient<Database>;
  return {reader,signer,eq,createSignedUrls};
}
describe('public teaching picture delivery', () => {
  it('signs only the attachment for the requested guide for ten minutes', async () => {
    const c = clients([{slot_id:'genetics--pedigree',object_path:'teaching/pedigree.jpg',caption:'Family pedigree',attribution:'Licensed'}]);
    expect(await readAttachedGuidePictures(c.reader,c.signer,'genetics')).toEqual([{slot_id:'genetics--pedigree',caption:'Family pedigree',attribution:'Licensed',url:'https://example.test/temporary-link'}]);
    expect(c.eq).toHaveBeenCalledWith('guide_slug','genetics');
    expect(c.createSignedUrls).toHaveBeenCalledWith(['teaching/pedigree.jpg'],600);
  });
  it('does not sign anything without a published attachment', async () => {
    const c = clients([]);
    expect(await readAttachedGuidePictures(c.reader,c.signer,'genetics')).toEqual([]);
    expect(c.createSignedUrls).not.toHaveBeenCalled();
  });
  it('fails closed when public attachment access fails', async () => {
    const c = clients([],new Error('private details'));
    await expect(readAttachedGuidePictures(c.reader,c.signer,'genetics')).rejects.toThrow('Teaching pictures unavailable');
    expect(c.createSignedUrls).not.toHaveBeenCalled();
  });
  it('refuses paths outside the teaching picture namespace', async () => {
    const c = clients([{object_path:'../private.jpg'}]);
    await expect(readAttachedGuidePictures(c.reader,c.signer,'genetics')).rejects.toThrow('Teaching pictures unavailable');
    expect(c.createSignedUrls).not.toHaveBeenCalled();
  });
});