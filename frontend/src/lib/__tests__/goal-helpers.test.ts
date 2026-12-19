import { describe, expect, it } from 'vitest';
import { currentMonthKey, isDoneThisMonth } from '../store/goal-helpers';

describe('currentMonthKey', () => {
  it('formats local year and month as YYYY-MM', () => {
    const d = new Date();
    const expected = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    expect(currentMonthKey()).toBe(expected);
  });
});

describe('isDoneThisMonth', () => {
  it('counts a check-off from the current month', () => {
    expect(isDoneThisMonth({ checkedThisMonth: true, checkedMonthKey: currentMonthKey() })).toBe(
      true,
    );
  });

  it('treats a check-off from an earlier month as stale (month rollover reset)', () => {
    const [year, month] = currentMonthKey().split('-').map(Number);
    const prevKey =
      month === 1 ? `${year - 1}-12` : `${year}-${String(month - 1).padStart(2, '0')}`;
    expect(isDoneThisMonth({ checkedThisMonth: true, checkedMonthKey: prevKey })).toBe(false);
  });

  it('treats legacy data without a month key as stale', () => {
    expect(isDoneThisMonth({ checkedThisMonth: true })).toBe(false);
  });

  it('is false when unchecked', () => {
    expect(isDoneThisMonth({ checkedThisMonth: false, checkedMonthKey: currentMonthKey() })).toBe(
      false,
    );
    expect(isDoneThisMonth({})).toBe(false);
  });
});
