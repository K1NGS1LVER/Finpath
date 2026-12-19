import { beforeEach, describe, expect, it } from 'vitest';
import { useFinPathStore } from '../store';
import { migrateProfile } from '../store';
import { defaultProfile } from '../store/defaults';

describe('manual account profile data', () => {
  beforeEach(() => {
    useFinPathStore.setState({ ...defaultProfile, accounts: [] });
  });

  it('adds, updates, and removes an account without changing summary balances', () => {
    useFinPathStore.setState({ savings: 12000, accounts: [] });
    const account = {
      id: 'acct-1',
      name: 'Emergency savings',
      type: 'emergencyFund' as const,
      balance: 12000,
      asOfDate: '2026-12-19',
      isEstimate: false,
    };

    useFinPathStore.getState().addAccount(account);
    useFinPathStore.getState().updateAccount('acct-1', { balance: 14000 });
    expect(useFinPathStore.getState().savings).toBe(12000);
    expect(useFinPathStore.getState().accounts[0]?.balance).toBe(14000);

    useFinPathStore.getState().removeAccount('acct-1');
    expect(useFinPathStore.getState().accounts).toEqual([]);
  });

  it('records a Money Date outcome without changing financial fields', () => {
    const before = useFinPathStore.getState();
    useFinPathStore.getState().recordMoneyDateOutcome('2026-W51', 'accepted', 'health-score-0');

    const after = useFinPathStore.getState();
    expect(after.moneyDateReview).toEqual({
      weekKey: '2026-W51',
      outcome: 'accepted',
      actionId: 'health-score-0',
    });
    expect(after.savings).toBe(before.savings);
    expect(after.investments).toBe(before.investments);
    expect(after.emergencyFund).toBe(before.emergencyFund);
    expect(after.goals).toEqual(before.goals);
    expect(after.contributions).toEqual(before.contributions);
  });

  it('migrates a version-10 profile without inventing account data or debt dates', () => {
    const migrated = migrateProfile(
      { savings: 12000, debts: { items: [{ principal: 5000 }], totalMonthly: 500 } },
      10,
    ) as Record<string, unknown>;

    expect(migrated.savings).toBe(12000);
    expect(migrated.accounts).toEqual([]);
    expect(
      (migrated.debts as { items: Array<Record<string, unknown>> }).items[0],
    ).not.toHaveProperty('balanceAsOf');
  });
});
