import { createServerFn } from '@tanstack/react-start';
import { getRequestHeader } from '@tanstack/react-start/server';
import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';
import type { Database } from '@/integrations/supabase/types';

// Public teaching delivery is deliberately restricted to editor-attached records.
export const getAttachedGuidePictures = createServerFn({ method: 'GET' })
  .inputValidator((input: unknown) => z.object({ guide: z.string().regex(/^[a-z0-9-]{1,120}$/) }).parse(input))
  .handler(async ({ data }) => {
    const url = process.env['SUPABASE_URL'];
    const key = process.env['SUPABASE_PUBLISHABLE_KEY'] ?? process.env['SUPABASE_ANON_KEY'];
    if (!url || !key) throw new Error('Teaching pictures unavailable');
    const reader = createClient<Database>(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith('sb_') && headers.get('Authorization') === `Bearer ${key}`) headers.delete('Authorization');
        headers.set('apikey', key);
        return fetch(input, { ...init, headers });
      } },
    });
    const { readAttachedGuidePictures } = await import('./guidePictures.server');
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    void reader; // server reads selected public columns only, with the admin client
    return readAttachedGuidePictures(supabaseAdmin, supabaseAdmin, data.guide);
  });
/** Public: which pictures on a page were hidden or replaced by the owner/editors. Readers get files and captions of replacements only. */
export const getPictureOverrides = createServerFn({ method: 'GET' })
  .inputValidator((input: unknown) => z.object({ page: z.string().min(1).max(300).regex(/^\/[^\s]*$/) }).parse(input))
  .handler(async ({ data }) => {
    const url = process.env['SUPABASE_URL'];
    const key = process.env['SUPABASE_PUBLISHABLE_KEY'] ?? process.env['SUPABASE_ANON_KEY'];
    if (!url || !key) throw new Error('Picture changes unavailable');
    const reader = createClient<Database>(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith('sb_') && headers.get('Authorization') === `Bearer ${key}`) headers.delete('Authorization');
        headers.set('apikey', key);
        return fetch(input, { ...init, headers });
      } },
    });
    const { readPictureOverrides, callerIsEditor } = await import('./guidePictures.server');
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    void reader;
    // Hidden and cleared pictures keep their file and caption for the owner and editors only.
    const editor = await callerIsEditor(getRequestHeader('authorization'));
    return readPictureOverrides(supabaseAdmin, supabaseAdmin, data.page, editor);
  });
