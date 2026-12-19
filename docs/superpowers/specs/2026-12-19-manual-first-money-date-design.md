# Manual-First Data and Weekly Money Date — Design Spec

**Date:** 2026-12-19
**Status:** Approved direction; pending written-spec review

## Goal

Help users choose a useful next action for this month using financial inputs they can understand, verify, and keep reasonably current—without requiring a transaction ledger or bank connection.

## Product decision

The primary payoff is: **“What should I do next with this month’s money?”**

FinPath will make its inputs more inspectable through named accounts and debts with manually maintained balances and as-of dates. An in-app weekly Money Date will review the current plan and surface one next action. Balance updates remain optional during the weekly review; the experience must not turn into a weekly bookkeeping requirement.

## Current product context

`FinancialProfile` already contains monthly income and expense summaries, debt items, savings/investment/emergency-fund totals, goals, a deterministic plan, health-score actions, and a contribution ledger. The plan exposes recommended monthly allocations and goal completion dates. Cloud sync explicitly serializes a whitelist of profile fields.

The profile does not currently have named asset accounts or per-balance freshness metadata. Existing values are manually entered and must not be presented as live bank data. This work adds traceability without replacing existing planning math or implying that a partial account list is complete.

## User experience

### Accounts and debts

- Users can add and edit named asset accounts, such as cash, savings, or investments. Each record has an account type, balance, and “as of” date.
- Existing debt items remain the source for debt strategy calculations. Each debt balance can be reviewed and dated without changing its EMI, rate, or payoff assumptions.
- Updates are manual and can be made at any time. The app never asks for bank credentials, UPI credentials, or account access.
- Existing aggregate profile values are preserved. Adding an account must not silently double-count or overwrite a savings, investment, or emergency-fund total. If account records and a summary disagree, show the difference and let the user reconcile it explicitly.
- Show account-list coverage honestly; do not imply that listed accounts represent all of the user's finances.

### Weekly Money Date

- An in-app review shows the user’s current plan, completed contributions, and one proposed next action derived from existing deterministic plan/health-score outputs.
- Users can review or correct relevant income, spending, debt, and account inputs, then accept, change, defer, or dismiss the suggested action.
- Updating every balance is optional. The weekly review remains completable if a user makes no data changes.
- Keep balance freshness visible. Once a balance is more than 30 days old—or has no recorded as-of date—mark it **Needs review**. This is a prompt, not a blocking error.
- When a recommendation depends on an old or incomplete value, show the relevant date or missing-data caveat and offer the user a chance to refresh it before acting.
- No streak loss, public comparison, or reward tied to spending. Any future reward should reinforce a user-chosen saving, repayment, or planning action.

## Data and decision rules

- Add an optional collection of named asset-account records to the profile. A record contains a stable ID, display name, account type, balance, and as-of date.
- Add as-of metadata to debt balances without changing the existing debt calculation contract.
- Preserve existing profile fields for income, expenses, aggregate balances, goals, plans, and contributions. Do not silently reinterpret legacy values as a complete account inventory or assign them a fabricated update date.
- Continue using the current plan engine and health-score action output. Do not introduce a second recommendation engine in this track.
- The action must be explainable from the profile values and deterministic outputs that support it. Penny may explain that action, but may not invent or independently calculate its amounts.
- Keep the source and freshness of key inputs visible in the review. Label estimates as estimates and user-confirmed values as manually entered.
- New profile fields must work in local persistence and the existing cloud-sync whitelist, and must have safe defaults for existing persisted profiles.

## Out of scope

- Transaction capture, a full ledger, balance reconciliation against statements, and balance-history charts.
- CSV/XLSX/PDF imports, OCR, Account Aggregator, automatic bank syncing, or UPI/SMS access.
- Push notifications, shared household/CA access, and public or competitive leaderboards.
- Replacing or recalibrating the deterministic plan engine.
- Enabling demo Penny in production; its external configuration and live smoke-test gate remain separate.

## Success measures

Evaluate the first release with a small pilot. Track:

- Whether users can add or update an account and understand its as-of date.
- Completion and abandonment of the weekly review, including when users skip balance updates.
- How often users correct a displayed value or find an account/summary mismatch.
- Whether users take, edit, defer, or dismiss the proposed next action.
- How often actions are shown with stale or incomplete inputs.

Do not treat review frequency alone as success. The experience is useful only if users understand the data behind a recommendation and can correct it without friction.

## Risks and mitigations

- **Partial accounts look comprehensive:** label the list as user-maintained and incomplete until the user says otherwise.
- **Account totals conflict with existing aggregates:** preserve both until an explicit reconciliation; never double-count silently.
- **Weekly cadence feels burdensome:** keep balance updates optional and make a no-change review valid.
- **Stale inputs produce false confidence:** show dates and qualify recommendations that depend on old data.
- **Gamification creates money shame:** no streak failure, public ranking, or rewards for spending.

## Verification expectations

- Existing profiles load unchanged when no account records exist.
- New account and balance-as-of fields survive reload and cloud sync.
- A user can complete the weekly review without changing balances.
- Fresh, stale, and undated balances are distinguishable; stale values never appear “live.”
- Account/aggregate mismatches remain visible until the user reconciles them.
- Proposed actions cite existing deterministic outputs and do not mutate balances unless the user records a contribution or explicitly edits an account.

## Sequencing

This is the next product track after Penny's technical hardening. Implement the manual-first account/freshness model and in-app weekly review first. Evaluate the pilot before adding push reminders, statement imports, richer rewards, or adaptive Penny cards. Keep CSV import and offline/PWA work as separate follow-up designs.
