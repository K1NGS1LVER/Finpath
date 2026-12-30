# Manual-First Data and Weekly Money Date Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add inspectable, manually maintained account and debt balances with freshness labels, then use the existing deterministic plan outputs in a lightweight weekly Money Date.

**Architecture:** Extend the existing Zustand `FinancialProfile` with optional named asset accounts, debt balance dates, and the weekly review outcome. Keep balances independent from legacy summary fields unless the user explicitly reconciles them; preserve existing plan calculations. Add a reusable account editor in Settings and a Money Date card on Dashboard that selects from current health-score actions or existing goal allocations.

**Tech Stack:** React, TypeScript, Zustand persist, existing Supabase JSONB profile sync, Vitest, Playwright.

## Global Constraints

- The primary payoff is: **“What should I do next with this month’s money?”**
- The weekly review remains completable if a user makes no data changes.
- Show that accounts are manually maintained and may not be a complete inventory.
- Keep balance freshness visible. Once a balance is more than 30 days old—or has no recorded as-of date—mark it **Needs review**.
- When a recommendation depends on an old or incomplete value, show its date or missing-data caveat and offer a way to refresh it.
- The review shows the current plan and completed contributions alongside the next action.
- Evaluate the first release with a small opt-in pilot and session-based feedback; do not add behavioral analytics in this track.
- Existing aggregate profile values are preserved. Adding an account must not silently double-count or overwrite a savings, investment, or emergency-fund total.
- Continue using the current plan engine and health-score action output. Do not introduce a second recommendation engine in this track.
- Penny may explain an action, but may not invent or independently calculate its amounts.
- Do not add transaction capture, a full ledger, CSV/XLSX/PDF imports, OCR, Account Aggregator, automatic bank syncing, UPI/SMS access, push notifications, household/CA access, public leaderboards, or changes to the plan engine.
- Accepting a suggested action records the user's intent for the week; it does not change account balances, goals, or contributions. Those change only through existing explicit user actions.

---

## File Map

| Action | Path | Responsibility |
|---|---|---|
| Modify | `frontend/src/lib/types.ts` | Define named asset accounts, debt balance freshness, and weekly review outcome. |
| Modify | `frontend/src/lib/store/defaults.ts` | Supply safe defaults for accounts and review state. |
| Modify | `frontend/src/lib/store/index.ts` | Bump the persisted profile version and migrate old profiles without inventing account data or dates. |
| Modify | `frontend/src/lib/store/profile-slice.ts` | Add account CRUD and weekly review outcome actions; keep account edits separate from plan math. |
| Modify | `frontend/src/lib/cloud-sync.ts` | Include the new user-owned data in the existing explicit cloud-sync whitelist. |
| Modify | `frontend/src/lib/__tests__/cloud-sync.test.ts` | Verify profile uploads preserve account and weekly review fields. |
| Modify | `frontend/src/app/screens/Settings.tsx` | Add/edit/remove accounts and explicitly reconcile account-category totals with legacy aggregate values; preserve JSON import/export. |
| Create | `frontend/src/app/components/AccountBalances.tsx` | Render the account and debt balance editor with as-of and estimate labels. |
| Create | `frontend/src/lib/account-freshness.ts` | Pure helper for the 30-day freshness rule. |
| Create | `frontend/src/lib/__tests__/account-freshness.test.ts` | Cover fresh, exactly-30-day, older, and undated balances. |
| Create | `frontend/src/lib/__tests__/account-profile.test.ts` | Cover account CRUD, reconciliation, and safe defaults. |
| Modify | `frontend/src/app/screens/Dashboard.tsx` | Add the weekly Money Date card without changing the existing dashboard calculations. |
| Create | `frontend/src/app/components/MoneyDateCard.tsx` | Present one deterministic next action and current plan context, allow a different existing action, defer/dismiss/review, and link to relevant input screens. |
| Create | `frontend/src/lib/money-date.ts` | Pure helpers for current week key and deterministic action selection. |
| Create | `frontend/src/lib/__tests__/money-date.test.ts` | Cover weekly boundaries, action priority, goal fallback, and no-action state. |
| Modify | `frontend/e2e/fixtures/store-seed.ts` | Seed account and review data for browser tests. |
| Modify | `frontend/e2e/dashboard.spec.ts` | Verify weekly review behavior and that accepting does not mutate financial data. |
| Create | `frontend/e2e/settings.spec.ts` | Verify account/debt balance editing, freshness display, and explicit reconciliation in the UI. |

No backend schema change is needed: `/api/profile` stores the profile JSON in the existing JSONB field.

## Task 1: Profile Model, Migration, and Store Actions

**Files:**
- Modify: `frontend/src/lib/types.ts`
- Modify: `frontend/src/lib/store/defaults.ts`
- Modify: `frontend/src/lib/store/index.ts`
- Modify: `frontend/src/lib/store/profile-slice.ts`
- Modify: `frontend/src/lib/cloud-sync.ts`
- Modify: `frontend/src/lib/__tests__/cloud-sync.test.ts`
- Modify: `frontend/src/app/screens/Settings.tsx`
- Create: `frontend/src/lib/__tests__/account-profile.test.ts`

**Interfaces:**
- Produces `AssetAccount = { id: string; name: string; type: 'cash' | 'savings' | 'investment' | 'emergencyFund' | 'other'; balance: number; asOfDate: string | null; isEstimate: boolean }`.
- `FinancialProfile.accounts: AssetAccount[]` defaults to `[]`.
- `DebtItem.balanceAsOf?: string | null` and `DebtItem.balanceIsEstimate?: boolean` remain optional for legacy profiles.
- `FinancialProfile.moneyDateReview?: { weekKey: string; outcome: 'accepted' | 'dismissed' | 'deferred'; actionId?: string }` remains absent until the user interacts with a review.
- Store actions are `addAccount(account: AssetAccount)`, `updateAccount(id: string, patch: Partial<Omit<AssetAccount, 'id'>>)`, `removeAccount(id: string)`, and `recordMoneyDateOutcome(weekKey: string, outcome: 'accepted' | 'dismissed' | 'deferred', actionId?: string)`.
- Produces `migrateProfile(persistedState: unknown, version: number): unknown`, used directly by Zustand and migration tests.

- [ ] **Step 1: Add failing store tests**

Add focused tests to `account-profile.test.ts`:

```ts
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
```

Also assert `recordMoneyDateOutcome` records the supplied week, outcome, and optional action ID without changing any financial field.

- [ ] **Step 2: Run the tests and confirm they fail**

Run: `cd frontend && pnpm exec vitest run src/lib/__tests__/account-profile.test.ts`
Expected: FAIL because the account type and store actions do not exist.

- [ ] **Step 3: Add the profile types and defaults**

Add `AssetAccount`, `MoneyDateReview`, and the optional debt balance-date fields in `types.ts`; add `accounts: []` to `defaultProfile`. Keep balances in the same profile currency and numeric convention as existing savings and debt fields.

- [ ] **Step 4: Add a safe persisted-profile migration**

Bump Zustand persistence from version 10 to 11. Extract the current migration callback into an exported `migrateProfile(persistedState, version)` function in `store/index.ts`, preserving all existing migration branches. For `version < 11`, set only `accounts = []`; do not set a date for legacy balances or change summary fields.

Add a test that calls `migrateProfile({ savings: 12000, debts: { items: [] } }, 10)` and asserts the savings/debt values are unchanged, `accounts` is empty, and no as-of date is fabricated. Preserve all existing version 1–10 migration behavior unchanged.

- [ ] **Step 5: Implement account and review store actions**

Implement the four action signatures above. Account mutations update `lastUpdated`; they do not call `computeHealthScore` or `generatePlan` and do not alter savings, investments, emergency fund, debts, goals, or contributions. `recordMoneyDateOutcome` only writes the weekly review record and `lastUpdated`.

- [ ] **Step 6: Add profile fields to cloud sync and export**

Add `accounts` and `moneyDateReview` to `SYNCED_KEYS` in `cloud-sync.ts` and to `EXPORT_KEYS` in `Settings.tsx`; increment the JSON export's `schemaVersion` from 5 to 6. In `cloud-sync.test.ts`, capture a profile PUT and assert both fields are included while `chatHistory`, generated `plan`, `healthScore`, and `pendingGoalDecisions` remain excluded.

- [ ] **Step 7: Run focused frontend tests**

Run: `cd frontend && pnpm exec vitest run src/lib/__tests__/account-profile.test.ts src/lib/__tests__/contributions.test.ts src/lib/__tests__/cloud-sync.test.ts`
Expected: account edits and review outcomes pass without changing existing contribution-ledger behavior.

- [ ] **Step 8: Commit**

```bash
git add frontend/src/lib/types.ts frontend/src/lib/store/defaults.ts frontend/src/lib/store/index.ts frontend/src/lib/store/profile-slice.ts frontend/src/lib/cloud-sync.ts frontend/src/lib/__tests__/cloud-sync.test.ts frontend/src/app/screens/Settings.tsx frontend/src/lib/__tests__/account-profile.test.ts
git commit -m "feat: add dated financial account records"
```

## Task 2: Account Editor and Freshness Labels

**Files:**
- Create: `frontend/src/lib/account-freshness.ts`
- Create: `frontend/src/lib/__tests__/account-freshness.test.ts`
- Create: `frontend/src/app/components/AccountBalances.tsx`
- Modify: `frontend/src/app/screens/Settings.tsx`
- Create: `frontend/e2e/settings.spec.ts`

**Interfaces:**
- Produces `isBalanceStale(asOfDate: string | null | undefined, now?: Date): boolean`.
- A missing/invalid date is stale; a date exactly 30 days before `now` is still current; a date older than 30 days is stale.
- `AccountBalances` consumes account CRUD actions and the existing debt profile setter; it does not write to aggregate summary fields when saving an account.

- [ ] **Step 1: Write freshness boundary tests**

Add tests:

```ts
it('treats a balance exactly 30 days old as current', () => {
  expect(isBalanceStale('2026-11-19', new Date('2026-12-19T12:00:00'))).toBe(false);
});

it('marks older and undated balances for review', () => {
  expect(isBalanceStale('2026-11-18', new Date('2026-12-19T12:00:00'))).toBe(true);
  expect(isBalanceStale(null, new Date('2026-12-19T12:00:00'))).toBe(true);
  expect(isBalanceStale('not-a-date', new Date('2026-12-19T12:00:00'))).toBe(true);
  expect(isBalanceStale('2026-12-20', new Date('2026-12-19T12:00:00'))).toBe(false);
});
```

- [ ] **Step 2: Run the tests and confirm they fail**

Run: `cd frontend && pnpm exec vitest run src/lib/__tests__/account-freshness.test.ts`
Expected: FAIL because `account-freshness.ts` does not exist.

- [ ] **Step 3: Implement the pure freshness helper**

Implement the 30-day boundary using validated calendar dates normalized to UTC day numbers, not elapsed milliseconds or local-time string comparison. Return stale for missing or invalid dates. Do not mark future-dated values stale.

- [ ] **Step 4: Build account CRUD UI in Settings**

Add an account section labeled as manually maintained and potentially incomplete. List each account's name, type, balance, as-of date, and **Needs review** state; identify non-estimates as manually entered. Support add, edit, and remove with native form controls; require a non-empty name and non-negative finite balance, accept a blank date as `null`, validate any supplied date, and provide an explicit estimate checkbox. Preserve existing account values until the user saves or cancels an edit.

- [ ] **Step 5: Add debt balance review controls**

In the same section, show each existing debt name, current `principal` value, date status, and whether it is estimated or manually entered. Let the user edit that balance, date, and estimate checkbox without changing its EMI, rate, or remaining-month assumptions. Use `setDebts` to save a copied debt list, preserving every unrelated debt field.

- [ ] **Step 6: Show summary differences without silent reconciliation**

For account categories that correspond to legacy summary totals (`savings` → `savings`, `investment` → `investments`, `emergencyFund` → `emergencyFund`), show the account subtotal beside the existing summary. Provide an explicit “Use account total” control that updates only the selected legacy field after confirmation. Never auto-apply the subtotal on account add/edit, and do not map `cash` or `other` to an aggregate.

- [ ] **Step 7: Add browser tests for account editing**

In `settings.spec.ts`, seed one dated and one undated account plus a legacy debt without a balance date. Verify the account list says it may be incomplete and both undated balances show **Needs review**; edit an account balance/date and debt balance/date/estimate state, then assert the values are visible. Verify adding an account does not change aggregate savings until the explicit reconciliation control is confirmed.

- [ ] **Step 8: Run focused tests and commit**

Run: `cd frontend && pnpm exec vitest run src/lib/__tests__/account-freshness.test.ts src/lib/__tests__/account-profile.test.ts && E2E_PORT=5179 pnpm exec playwright test e2e/settings.spec.ts`

Expected: freshness boundaries, account editing, and explicit-only reconciliation pass.

```bash
git add frontend/src/lib/account-freshness.ts frontend/src/lib/__tests__/account-freshness.test.ts frontend/src/app/components/AccountBalances.tsx frontend/src/app/screens/Settings.tsx frontend/e2e/settings.spec.ts
git commit -m "feat: manage dated account balances"
```

## Task 3: Weekly Money Date and Deterministic Next Action

**Files:**
- Create: `frontend/src/lib/money-date.ts`
- Create: `frontend/src/lib/__tests__/money-date.test.ts`
- Create: `frontend/src/app/components/MoneyDateCard.tsx`
- Modify: `frontend/src/app/screens/Dashboard.tsx`
- Modify: `frontend/e2e/fixtures/store-seed.ts` (set persistence version to 11 and add account/review state)
- Modify: `frontend/e2e/dashboard.spec.ts`

**Interfaces:**
- Produces `MoneyDateAction = { id: string; text: string; source: 'health-score' | 'goal-allocation'; amount?: number }`.
- Produces `getMoneyDateActions(input: { healthScoreActions: string[]; goals: Goal[]; recommendedAllocations: Record<string, number> }): MoneyDateAction[]`; return all existing health-score actions in order when present, otherwise the first active goal with a positive recommended allocation, otherwise an empty array.
- Produces `currentMoneyDateWeekKey(now?: Date): string` using ISO week numbering and `getCurrentMonthContributionTotal(contributions: Contribution[], now?: Date): number`.
- `MoneyDateCard` receives `actions: MoneyDateAction[]`, `plan: FinancialProfile['plan']`, `contributionTotal: number`, `accounts: AssetAccount[]`, `debts: DebtItem[]`, `review: FinancialProfile['moneyDateReview']`, and `onOutcome(outcome: 'accepted' | 'dismissed' | 'deferred', actionId?: string): void`. It also receives callbacks `onCashflow(): void`, `onDebt(): void`, and `onSettings(): void`.
- Accept/dismiss records the current week, outcome, and selected action ID only. Deferring stores `deferred` but hides the card for the current page session; it does not mark the week complete or schedule a notification.

- [ ] **Step 1: Write next-action and week-boundary tests**

Cover the health-score action precedence, goal-allocation fallback, no-action case, and the ISO-year boundary:

```ts
it('preserves health-score order when actions exist', () => {
  expect(getMoneyDateActions({
    healthScoreActions: ['Review emergency fund', 'Review debt'],
    goals: [],
    recommendedAllocations: {},
  })).toEqual([
    { id: 'health-score-0', text: 'Review emergency fund', source: 'health-score' },
    { id: 'health-score-1', text: 'Review debt', source: 'health-score' },
  ]);
});

it('uses the first active goal allocation only when there are no health-score actions', () => {
  const goals: Goal[] = [{
    id: 'goal-1',
    name: 'Emergency fund',
    icon: 'Shield',
    category: 'savings',
    targetAmount: 50000,
    currentAmount: 10000,
    timelineMonths: 16,
    priority: 1,
    status: 'in-progress',
    monthlyAllocation: 2500,
    color: 'var(--accent)',
  }];

  expect(getMoneyDateActions({
    healthScoreActions: [],
    goals,
    recommendedAllocations: { 'goal-1': 2500 },
  })).toEqual([{
    id: 'goal-allocation-goal-1',
    text: 'Continue Emergency fund contribution',
    source: 'goal-allocation',
    amount: 2500,
  }]);

  expect(getMoneyDateActions({
    healthScoreActions: ['Review debt'],
    goals,
    recommendedAllocations: { 'goal-1': 2500 },
  })).toEqual([
    { id: 'health-score-0', text: 'Review debt', source: 'health-score' },
  ]);

  expect(getMoneyDateActions({
    healthScoreActions: [],
    goals: [],
    recommendedAllocations: {},
  })).toEqual([]);
});

it('uses ISO week keys across year boundaries', () => {
  expect(currentMoneyDateWeekKey(new Date(2026, 11, 31, 12))).toBe('2026-W53');
  expect(currentMoneyDateWeekKey(new Date(2027, 0, 4, 12))).toBe('2027-W01');
});

it('sums only contributions in the current local month', () => {
  const now = new Date(2026, 11, 19, 12);
  expect(getCurrentMonthContributionTotal([
    { id: 'old', goalId: 'goal-1', amount: 100, at: new Date(2026, 10, 30, 12).getTime(), source: 'month' },
    { id: 'current', goalId: 'goal-1', amount: 250, at: new Date(2026, 11, 1, 12).getTime(), source: 'dashboard' },
  ], now)).toBe(250);
});
```

- [ ] **Step 2: Run the tests and confirm they fail**

Run: `cd frontend && pnpm exec vitest run src/lib/__tests__/money-date.test.ts`
Expected: FAIL because the pure Money Date helpers do not exist.

- [ ] **Step 3: Implement deterministic selectors**

Implement the action list and ISO week key using local calendar dates. Add a focused test that sums only contribution-ledger entries in the current local month. Do not use Penny or free-form LLM output to create a numeric action.

- [ ] **Step 4: Build the Money Date card**

Show the current plan's recommended allocations, the completed contributions for this month, and one proposed action with its source. Allow the user to switch among the ordered actions without changing financial data. Show relevant stale or missing balance dates without implying a recommendation depends on a value unless the existing action makes that relationship clear. Link account reviews to Settings and debt reviews to Debt; link to Cashflow to review income and expenses. Mark accounts as manually maintained and potentially incomplete. If no action exists, show a calm “Your plan is up to date” state rather than inventing a recommendation.

- [ ] **Step 5: Wire weekly review outcomes into the Dashboard**

Show the card when the saved week differs from the current ISO week or the current week's outcome is `deferred`. “Reviewed for this week” records `accepted` and the selected action ID; “Dismiss this week” records `dismissed`; “Later” records `deferred` and sets local `deferredForSession` state so the card hides until Dashboard remounts, then appears again. None of these buttons mutate financial data. Place the card in the Dashboard overview and preserve the existing Overview/This Month tabs.

- [ ] **Step 6: Add end-to-end weekly review tests**

Seed current and stale account values and persistence version 11 in `store-seed.ts`. In `dashboard.spec.ts`, verify the current deterministic action and stale-data label, click “Reviewed for this week,” reload and confirm the card is hidden, then verify balances, goals, and contributions are unchanged and the selected `actionId` is saved. Add a test that “Later” hides the card until Dashboard remount, reloads the card afterward, stores `deferred` rather than completion, and does not change financial data.

- [ ] **Step 7: Run focused tests and commit**

Run: `cd frontend && pnpm exec vitest run src/lib/__tests__/money-date.test.ts && E2E_PORT=5179 pnpm exec playwright test e2e/dashboard.spec.ts`

Expected: ISO-week behavior, deterministic action selection, and no-financial-mutation review behavior pass.

```bash
git add frontend/src/lib/money-date.ts frontend/src/lib/__tests__/money-date.test.ts frontend/src/app/components/MoneyDateCard.tsx frontend/src/app/screens/Dashboard.tsx frontend/e2e/fixtures/store-seed.ts frontend/e2e/dashboard.spec.ts
git commit -m "feat: add weekly Money Date review"
```

## Task 4: Regression, Persistence, and Release Checks

**Files:**
- Modify only files listed in Tasks 1–3 if fixes are required.

**Interfaces:**
- Local persistence, JSON export/import, and existing cloud profile sync all preserve account records and weekly review state.
- Legacy profiles remain valid and no new account balance silently changes existing plan math.

- [ ] **Step 1: Verify local migration and import/export**

Test a version-10 profile with legacy savings and debts but no accounts. Confirm migration supplies `accounts: []`, leaves existing values untouched, and does not fabricate debt dates. In `settings.spec.ts`, export a profile containing accounts and review state, import that file into an empty profile, and confirm both fields survive; the undated debt's **Needs review** state is covered by the Settings browser test.

- [ ] **Step 2: Run all frontend tests and checks**

Run: `cd frontend && pnpm test && pnpm typecheck && pnpm lint && pnpm build`

Expected: all tests pass, TypeScript and ESLint report no errors, and Vite produces a production build.

- [ ] **Step 3: Run focused browser regression**

Run: `cd frontend && E2E_PORT=5179 pnpm exec playwright test e2e/settings.spec.ts e2e/dashboard.spec.ts`

Expected: Settings account management and Dashboard Money Date work with the seeded legacy and new-profile shapes.

No deployment or production-data migration is part of this plan.
