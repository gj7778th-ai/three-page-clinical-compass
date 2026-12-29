import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';

/** Only editor-published attachments may receive public, short-lived file links. */
export async function readAttachedGuidePictures(
  reader: SupabaseClient<Database>,
  signer: SupabaseClient<Database>,
  guide: string,
) {
  const { data, error } = await reader.from('guide_pictures')
    .select('slot_id,object_path,caption,attribution').eq('guide_slug', guide).limit(100);
  if (error) throw new Error('Teaching pictures unavailable');
  const pictures = data ?? [];
  if (!pictures.length) return [];
  // Paths come exclusively from the editor-protected attachment table, never request input.
  if (pictures.some(p => !/^teaching\/[a-zA-Z0-9-]+\.(png|jpg|jpeg|webp)$/.test(p.object_path))) {
    throw new Error('Teaching pictures unavailable');
  }
  const { data: links, error: signingError } = await signer.storage.from('guide-pictures')
    .createSignedUrls(pictures.map(p => p.object_path), 600);
  if (signingError) throw new Error('Teaching pictures unavailable');
  return pictures.map(p => {
    const link = links?.find(l => l.path === p.object_path && !l.error);
    if (!link?.signedUrl) throw new Error('Teaching pictures unavailable');
    return { slot_id: p.slot_id, caption: p.caption, attribution: p.attribution, url: link.signedUrl };
  });
}
/** Picture changes for one page: hidden pictures, and replacements with short-lived links. */
export async function readPictureOverrides(reader: SupabaseClient<Database>, signer: SupabaseClient<Database>, page: string) {
  // Long chapters (the signs chapters hold over a thousand pictures) can carry more saved captions than one response returns.
  type Saved = { picture_key: string; action: string; object_path: string | null; caption: string | null };
  const rows: Saved[] = [];
  for (let from = 0; from < 5000; from += 1000) {
    const { data, error } = await reader.from('picture_overrides')
      .select('picture_key,action,object_path,caption').eq('page_path', page).order('picture_key').range(from, from + 999);
    if (error) throw new Error('Picture changes unavailable');
    rows.push(...(data ?? []));
    if ((data ?? []).length < 1000) break;
  }
  const paths = rows.map(r => r.object_path).filter((p): p is string => !!p && /^teaching\/[a-zA-Z0-9-]+\.(png|jpg|jpeg|webp)$/.test(p));
  const links = paths.length ? (await signer.storage.from('guide-pictures').createSignedUrls(paths, 3600)).data ?? [] : [];
  return rows.map(r => ({
    key: r.picture_key, action: r.action as 'hide' | 'replace' | 'delete', caption: r.caption,
    url: r.object_path ? links.find(l => l.path === r.object_path && !l.error)?.signedUrl ?? null : null,
  }));
}
