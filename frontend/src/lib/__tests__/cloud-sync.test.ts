// Regression test: failed cloud pushes must be observable (they were
// console.warn-only, so sync looked fine while every save failed).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../api', () => ({ apiFetch: vi.fn() }));

import { apiFetch } from '../api';
import {
  flushCloudSync,
  getCloudSyncStatus,
  resetCloudSyncCache,
  subscribeCloudSyncStatus,
} from '../cloud-sync';

const fetchMock = vi.mocked(apiFetch);

describe('cloud-sync push status', () => {
  beforeEach(() => {
    resetCloudSyncCache();
    fetchMock.mockReset();
  });

  afterEach(() => {
    resetCloudSyncCache();
  });

  it('reports failed on a non-OK push, then ok on the next success', async () => {
    const events: Array<{ status: string; prev: string }> = [];
    const unsubscribe = subscribeCloudSyncStatus((status, prev) => events.push({ status, prev }));

    fetchMock.mockResolvedValueOnce({ ok: false, status: 500 } as Response);
    await expect(flushCloudSync({ force: true })).resolves.toBe(false);
    expect(getCloudSyncStatus()).toBe('failed');

    fetchMock.mockResolvedValueOnce({ ok: true, status: 200 } as Response);
    await expect(flushCloudSync({ force: true })).resolves.toBe(true);
    expect(getCloudSyncStatus()).toBe('ok');

    expect(events).toEqual([
      { status: 'failed', prev: 'idle' },
      { status: 'ok', prev: 'failed' },
    ]);
    unsubscribe();
  });

  it('treats a network error as failed', async () => {
    fetchMock.mockRejectedValueOnce(new Error('offline'));
    await expect(flushCloudSync({ force: true })).resolves.toBe(false);
    expect(getCloudSyncStatus()).toBe('failed');
  });

  it('does not mark failure on 409 conflict (remote newer)', async () => {
    fetchMock.mockResolvedValueOnce({ ok: false, status: 409 } as Response);
    await expect(flushCloudSync({ force: true })).resolves.toBe(false);
    expect(getCloudSyncStatus()).toBe('idle');
  });
});
