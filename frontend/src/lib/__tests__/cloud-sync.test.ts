// Regression test: failed cloud pushes must be observable (they were
// console.warn-only, so sync looked fine while every save failed).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../api', () => ({ apiFetch: vi.fn() }));

import { apiFetch } from '../api';
import { useFinPathStore } from '../store';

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

  it('includes manual accounts and Money Date review while recomputed fields stay omitted', async () => {
    useFinPathStore.setState({
      accounts: [
        {
          id: 'acct-1',
          name: 'Emergency savings',
          type: 'emergencyFund',
          balance: 12000,
          asOfDate: '2026-12-19',
          isEstimate: false,
        },
      ],
      moneyDateReview: {
        weekKey: '2026-W51',
        outcome: 'accepted',
        actionId: 'health-score-0',
      },
    });
    fetchMock.mockResolvedValueOnce({ ok: true, status: 200 } as Response);

    await expect(flushCloudSync({ force: true })).resolves.toBe(true);

    const request = fetchMock.mock.calls[0]?.[1];
    const body = JSON.parse(String(request?.body)) as {
      data: Record<string, unknown>;
    };
    expect(body.data.accounts).toHaveLength(1);
    expect(body.data.moneyDateReview).toEqual({
      weekKey: '2026-W51',
      outcome: 'accepted',
      actionId: 'health-score-0',
    });
    expect(body.data).not.toHaveProperty('chatHistory');
    expect(body.data).not.toHaveProperty('plan');
    expect(body.data).not.toHaveProperty('healthScore');
    expect(body.data).not.toHaveProperty('pendingGoalDecisions');
  });
});
