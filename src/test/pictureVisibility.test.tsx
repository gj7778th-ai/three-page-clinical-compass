import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { SlotButtons, usePictureSlot } from '@/components/PictureSpaces';
import { visibleSpacePictures, canSwapPictures } from '@/lib/pictureKeys';
import { ClinicalPlates } from '@/components/ClinicalPlates';
const state = vi.hoisted(() => ({ owner: true, hidden: false, stored: { action: 'replace', object_path: 'teaching/retained-picture.png', caption: 'Retained caption' }, update: vi.fn() }));
vi.mock('@tanstack/react-start', () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock('@tanstack/react-router', () => ({ Link: ({ children }: { children?: ReactNode }) => <a>{children}</a>, useRouterState: () => '/guide/example' }));
vi.mock('@/lib/owner', () => ({ useIsOwnerOnly: () => state.owner, useIsOwner: () => state.owner,
  useOverride: () => ({ data: { deleted: state.hidden } }), useSaveOverride: () => ({ mutate: vi.fn(), isPending: false }) }));
vi.mock('@/lib/guidePictures.functions', () => ({ getPictureOverrides: async () => [{ key: 'picture', action: state.stored.action, caption: state.stored.caption, url: '/retained-picture.png' }] }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: {
  from: () => ({ update: (patch: Partial<typeof state.stored>) => {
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
    await screen.findByRole('button', { name: '🗑 Delete' });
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
    await screen.findByRole('button', { name: '🗑 Delete' });
    fireEvent.click(screen.getByRole('button', { name: '✎ Edit caption' }));
    fireEvent.change(screen.getByRole('textbox', { name: 'Picture caption' }), { target: { value: 'Revised caption' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    await screen.findByRole('button', { name: 'Hide' });
    expect(state.stored.caption).toBe('Revised caption');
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
});