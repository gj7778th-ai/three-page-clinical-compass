import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { SlotButtons, usePictureSlot } from '@/components/PictureSpaces';
import { visibleSpacePictures, canSwapPictures } from '@/lib/pictureKeys';
import { ClinicalPlates } from '@/components/ClinicalPlates';
const state = vi.hoisted(() => ({ owner: true, hidden: false, stored: { action: 'replace', object_path: 'teaching/retained-picture.png' as string | null, caption: 'Retained caption' as string | null }, update: vi.fn() }));
vi.mock('@tanstack/react-start', () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock('@tanstack/react-router', () => ({ Link: ({ children }: { children?: ReactNode }) => <a>{children}</a>, useRouterState: () => '/guide/example' }));
vi.mock('@/lib/owner', () => ({ useIsOwnerOnly: () => state.owner, useIsOwner: () => state.owner,
  useOverride: () => ({ data: { deleted: state.hidden } }), useSaveOverride: () => ({ mutate: vi.fn(), isPending: false }) }));
vi.mock('@/lib/guidePictures.functions', () => ({ getPictureOverrides: async () => [{ key: 'picture', action: state.stored.action, caption: state.stored.caption, url: state.stored.action === 'delete' ? null : '/retained-picture.png' }] }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: {
  auth: { getUser: async () => ({ data: { user: { id: 'owner' } } }) },
  from: () => ({ upsert: async (patch: Partial<typeof state.stored>) => { state.update(patch); Object.assign(state.stored, patch); return { error: null }; }, update: (patch: Partial<typeof state.stored>) => {
    state.update(patch); Object.assign(state.stored, patch);
    const query = { eq: () => query, then: (resolve: (v: { error: null }) => unknown) => resolve({ error: null }) };
    return query;
  } }),
} }));
function Harness() { const slot = usePictureSlot('/guide/example', 'picture'); return <SlotButtons slot={slot} hasPicture canHide />; }
afterEach(cleanup);
beforeEach(() => { state.owner = true; state.hidden = false; state.stored = { action: 'replace', object_path: 'teaching/retained-picture.png', caption: 'Retained caption' }; state.update.mockClear(); vi.spyOn(window, 'confirm').mockReturnValue(true); });
describe('reversible picture visibility', () => {
  it('does not move a hidden file into a visible slot', () => {
    expect(canSwapPictures({ action: 'hide' }, { action: 'replace' })).toBe(false);
    expect(canSwapPictures({ action: 'replace' }, { action: 'hide' })).toBe(false);
    expect(canSwapPictures({ action: 'replace' }, { action: 'replace' })).toBe(true);
  });
  it('honours replacement-slot Hide for readers and retains its image for the owner', () => {
    const client = new QueryClient();
    client.setQueryData(['uploaded-clinical-plates'], [{ sha256: 'retained', title: 'Retained plate', group: '10_Functional_Medicine_and_Nutrition', width: 200, height: 200, url: '/original.png' }]);
    client.setQueryData(['picture-overrides', '/clinical-plates'], [{ key: 'plate:retained', action: 'hide', caption: 'Saved caption', url: '/replacement.png' }]);
    state.owner = false;
    const { rerender } = render(<QueryClientProvider client={client}><ClinicalPlates guide="functional-integrative-medicine" /></QueryClientProvider>);
    expect(screen.queryByRole('img', { name: 'Retained plate' })).toBeNull();
    state.owner = true;
    rerender(<QueryClientProvider client={client}><ClinicalPlates guide="functional-integrative-medicine" /></QueryClientProvider>);
    expect(screen.getByRole('img', { name: 'Retained plate' })).toHaveAttribute('src', '/replacement.png');
    expect(screen.getByRole('button', { name: 'Show' })).toBeVisible();
  });
  it('hides and shows an uploaded picture without discarding its file or caption', async () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
    render(<QueryClientProvider client={client}><Harness /></QueryClientProvider>);
    // The existing replacement row is loaded before the owner changes its visibility.
    await screen.findByRole('button', { name: '↺ Original' });
    fireEvent.click(screen.getByRole('button', { name: 'Hide' }));
    await screen.findByRole('button', { name: 'Show' });
    expect(state.stored.object_path).toBe('teaching/retained-picture.png');
    expect(state.stored.caption).toBe('Retained caption');
    expect(state.update.mock.calls[0]?.[0]).not.toHaveProperty('object_path');
    fireEvent.click(screen.getByRole('button', { name: 'Show' }));
    await screen.findByRole('button', { name: 'Hide' });
    expect(state.stored.action).toBe('replace');
    expect(state.stored.object_path).toBe('teaching/retained-picture.png');
    expect(state.stored.caption).toBe('Retained caption');
  });
  it('keeps hidden section pictures accessible to the owner but excludes them for readers', () => {
    const hidden = { action: 'hide' as const, url: '/retained.png' }, shown = { action: 'replace' as const, url: '/shown.png' };
    expect(visibleSpacePictures([hidden, shown], false)).toEqual([shown]);
    expect(visibleSpacePictures([hidden, shown], true)).toEqual([hidden, shown]);
  });
  it('edits a caption without discarding the replacement file', async () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(<QueryClientProvider client={client}><Harness /></QueryClientProvider>);
    await screen.findByRole('button', { name: '↺ Original' });
    fireEvent.click(screen.getByRole('button', { name: '✎ Edit caption' }));
    fireEvent.change(screen.getByRole('textbox', { name: 'Picture caption' }), { target: { value: 'Revised caption' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(state.stored.caption).toBe('Revised caption'));
    expect(state.stored.object_path).toBe('teaching/retained-picture.png');
    expect(state.update.mock.calls[0]?.[0]).not.toHaveProperty('object_path');
  });
  it('hides gallery replacements too, while retaining owner restoration controls', () => {
    const client = new QueryClient();
    client.setQueryData(['uploaded-clinical-plates'], [{ sha256: 'retained', title: 'Retained plate', group: '10_Functional_Medicine_and_Nutrition', width: 200, height: 200, url: '/original.png' }]);
    client.setQueryData(['picture-overrides', '/clinical-plates'], [{ key: 'plate:retained', action: 'replace', caption: 'Saved caption', url: '/replacement.png' }]);
    state.hidden = true; state.owner = false;
    const { rerender } = render(<QueryClientProvider client={client}><ClinicalPlates guide="functional-integrative-medicine" /></QueryClientProvider>);
    expect(screen.queryByRole('img', { name: 'Retained plate' })).toBeNull();
    state.owner = true;
    rerender(<QueryClientProvider client={client}><ClinicalPlates guide="functional-integrative-medicine" /></QueryClientProvider>);
    expect(screen.getByRole('img', { name: 'Retained plate' })).toHaveAttribute('src', '/replacement.png');
    expect(screen.getByRole('button', { name: 'Show' })).toBeVisible();
  });
  it('Delete clears a hidden picture instead of keeping its greyed-out file', async () => {
    state.stored.action = 'hide';
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(<QueryClientProvider client={client}><Harness /></QueryClientProvider>);
    await screen.findByRole('button', { name: 'Show' });
    expect(screen.getByRole('button', { name: '🗑 Delete' })).toBeVisible();
    expect(screen.getByText('⬆ Replace picture')).toBeVisible();
    expect(screen.getByRole('button', { name: '✎ Edit caption' })).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: '🗑 Delete' }));
    await waitFor(() => expect(state.update).toHaveBeenCalled());
    expect(state.stored.action).toBe('delete');
    expect(state.stored.object_path).toBeNull();
    expect(state.stored.caption).toBeNull();
    await screen.findByText('⬆ Upload picture');
    expect(screen.queryByRole('button', { name: 'Show' })).toBeNull();
    expect(screen.queryByRole('button', { name: '↺ Original' })).toBeNull();
  });
  it('excludes deleted pictures for both owner and readers', () => {
    const deleted = {action: 'delete' as const, url: '/old.png'};
    expect(visibleSpacePictures([deleted], true)).toEqual([]);
    expect(visibleSpacePictures([deleted], false)).toEqual([]);
  });
});
import { movedPictureKey, spaceBase } from '@/lib/pictureKeys';
import { Space } from '@/components/PictureSpaces';
describe('one upload stays on one examination sheet', () => {
  it('offers no shared-collection add button on a single sheet but lets the owner move a picture there', () => {
    const client = new QueryClient();
    client.setQueryData(['picture-overrides', '/clinical-plates'], [{ key: 'added:08_Clinical_Examination_and_Signs', action: 'replace', caption: 'Hip picture', url: '/hip.png' }]);
    render(<QueryClientProvider client={client}><Space page="/clinical-plates" k="added:08_Clinical_Examination_and_Signs" owner noAdd moveTo={{ page: '/exam/hip', k: 'added:exam' }} addLabel="+ Add pictures to Clinical examination and signs" /></QueryClientProvider>);
    expect(screen.queryByRole('button', { name: '+ Add pictures to Clinical examination and signs' })).toBeNull();
    expect(screen.getByRole('button', { name: '↧ Move to this sheet only' })).toBeVisible();
  });
  it('keeps the add button on the shared collection page', () => {
    const client = new QueryClient();
    client.setQueryData(['picture-overrides', '/clinical-plates'], []);
    render(<QueryClientProvider client={client}><Space page="/clinical-plates" k="added:x" owner addLabel="+ Add pictures to X" /></QueryClientProvider>);
    expect(screen.getByRole('button', { name: '+ Add pictures to X' })).toBeVisible();
  });
  it('re-keys a moved picture under the sheet key and keeps saved step names', () => {
    expect(movedPictureKey('added:exam', 1798290000000)).toBe('added:exam#1798290000000');
    expect(spaceBase('Step 3 · Physical Examination', '3')).toBe('examination');
    expect(spaceBase('Step 2A · History', '2A')).toBe('history');
    expect(spaceBase('Bedside tests', '5')).toBe('office-tests');
    expect(spaceBase('Step 8 · Investigations', '8')).toBe('investigations');
    expect(spaceBase('Management', '12')).toBe('step-12');
  });
});


describe('deleted built-in plate slot', () => {
  it('shows an empty upload slot, not the original image or restore controls', () => {
    const client = new QueryClient();
    client.setQueryData(['uploaded-clinical-plates'], [{ sha256: 'deleted-plate', title: 'Deleted original plate', group: '10_Functional_Medicine_and_Nutrition', width: 200, height: 200, url: '/original.png' }]);
    client.setQueryData(['picture-overrides', '/clinical-plates'], [{ key: 'plate:deleted-plate', action: 'delete', caption: null, url: null }]);
    render(<QueryClientProvider client={client}><ClinicalPlates guide="functional-integrative-medicine" /></QueryClientProvider>);
    expect(screen.queryByRole('img', { name: 'Deleted original plate' })).toBeNull();
    expect(screen.getByText('⬆ Upload picture')).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Show' })).toBeNull();
    expect(screen.queryByRole('button', { name: '↺ Original' })).toBeNull();
  });
});
