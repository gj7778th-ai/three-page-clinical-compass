import { describe, it, expect, vi } from 'vitest';
import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';
import { readAttachedGuidePictures, readPictureOverrides, callerIsEditor } from '@/lib/guidePictures.server';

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

describe('saved picture changes for readers', () => {
  const rows = [
    { picture_key: 'hidden', action: 'hide', object_path: 'teaching/hidden.png', caption: 'Hidden caption' },
    { picture_key: 'cleared', action: 'delete', object_path: null, caption: null },
    { picture_key: 'shown', action: 'replace', object_path: 'teaching/shown.png', caption: 'Shown caption' },
  ];
  function setup() {
    const range = vi.fn().mockResolvedValue({ data: rows, error: null });
    const reader = { from: () => ({ select: () => ({ eq: () => ({ order: () => ({ range }) }) }) }) } as unknown as SupabaseClient<Database>;
    const createSignedUrls = vi.fn(async (paths: string[]) => ({ data: paths.map(path => ({ path, signedUrl: `https://example.test/${path}` })), error: null }));
    const signer = { storage: { from: () => ({ createSignedUrls }) } } as unknown as SupabaseClient<Database>;
    return { reader, signer, createSignedUrls };
  }
  it('never signs or captions a picture the owner hid, while the page still learns it is hidden', async () => {
    const { reader, signer, createSignedUrls } = setup();
    const out = await readPictureOverrides(reader, signer, '/guide/x');
    expect(createSignedUrls).toHaveBeenCalledWith(['teaching/shown.png'], 3600);
    expect(out).toEqual([
      { key: 'hidden', action: 'hide', caption: null, url: null },
      { key: 'cleared', action: 'delete', caption: null, url: null },
      { key: 'shown', action: 'replace', caption: 'Shown caption', url: 'https://example.test/teaching/shown.png' },
    ]);
  });
  it('gives the owner and editors the hidden picture and its caption', async () => {
    const { reader, signer } = setup();
    const out = await readPictureOverrides(reader, signer, '/guide/x', true);
    expect(out[0]).toEqual({ key: 'hidden', action: 'hide', caption: 'Hidden caption', url: 'https://example.test/teaching/hidden.png' });
  });
  it('treats a missing or malformed session as a reader', async () => {
    expect(await callerIsEditor(undefined)).toBe(false);
    expect(await callerIsEditor('Bearer not-a-token')).toBe(false);
    expect(await callerIsEditor('Basic abc.def.ghi')).toBe(false);
  });
});
