import { describe, expect, it } from 'vitest';
import { isBalanceStale } from '../account-freshness';

describe('account balance freshness', () => {
  it('treats a balance exactly 30 days old as current', () => {
    expect(isBalanceStale('2026-11-19', new Date('2026-12-19T12:00:00'))).toBe(false);
  });

  it('marks older, undated, invalid, and missing future data correctly', () => {
    expect(isBalanceStale('2026-11-18', new Date('2026-12-19T12:00:00'))).toBe(true);
    expect(isBalanceStale(null, new Date('2026-12-19T12:00:00'))).toBe(true);
    expect(isBalanceStale('not-a-date', new Date('2026-12-19T12:00:00'))).toBe(true);
    expect(isBalanceStale('2026-12-20', new Date('2026-12-19T12:00:00'))).toBe(false);
  });
});
