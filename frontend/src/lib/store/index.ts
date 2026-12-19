// ============================================================
// FinPath — Zustand Store (persisted to localStorage)
// Single source of truth for the entire app, composed from
// slices: profile / goals / plan / meta.
//
// Persistence contract: name `finpath-store`, version 11, same
// partialize + migrate as before the slice split — persisted
// user data is untouched by the refactor.
// ============================================================

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { FinancialProfile } from '../types';
import { defaultProfile, safeStorage } from './defaults';
import { createProfileSlice, type ProfileSlice } from './profile-slice';
import { createGoalsSlice, type GoalsSlice } from './goals-slice';
import { createPlanSlice, type PlanSlice } from './plan-slice';
import { createMetaSlice, type MetaSlice } from './meta-slice';

export type FinPathStore = FinancialProfile & ProfileSlice & GoalsSlice & PlanSlice & MetaSlice;

export function migrateProfile(persistedState: unknown, version: number): unknown {
  if (!persistedState || typeof persistedState !== 'object') return persistedState;
  const state = persistedState as Record<string, unknown>;
  if (version < 2 && state.income && typeof state.income === 'object') {
    const inc = state.income as Record<string, unknown>;
    inc.primary = inc.salary ?? 0;
    inc.secondary = inc.freelance ?? 0;
    inc.variablePercent = 0;
    inc.variable = 0;
    delete inc.salary;
    delete inc.freelance;
  }
  if (version < 3 && state.income && typeof state.income === 'object') {
    const inc = state.income as Record<string, unknown>;
    inc.primaryIncrement = inc.primaryIncrement ?? inc.expectedAnnualIncrement ?? 0;
    inc.secondaryIncrement = inc.secondaryIncrement ?? 0;
    inc.passiveIncrement = inc.passiveIncrement ?? 0;
    inc.variable = Math.round((Number(inc.passive || 0) * Number(inc.variablePercent || 0)) / 100);
    inc.total =
      Number(inc.primary || 0) +
      Number(inc.secondary || 0) +
      Number(inc.passive || 0) +
      Number(inc.variable || 0);
  }
  if (version < 4) state.investmentReturnRate = state.investmentReturnRate ?? 12;
  if (version < 5) state.storageMode = state.storageMode ?? 'local';
  if (version < 6) state.milestones = state.milestones ?? [];
  if (version < 7 && state.income && typeof state.income === 'object') {
    const inc = state.income as Record<string, unknown>;
    inc.netRate = inc.netRate ?? 1.0;
    inc.netMonthly =
      inc.netMonthly ??
      Math.round(
        Number(inc.primary || 0) * Number(inc.netRate) +
          Number(inc.secondary || 0) +
          Number(inc.passive || 0) +
          Number(inc.variable || 0),
      );
  }
  if (version < 8) state.dreams = state.dreams ?? [];
  if (version < 9) state.ageYears = state.ageYears ?? undefined;
  if (version < 10) state.contributions = state.contributions ?? [];
  if (version < 11) state.accounts = [];
  return state;
}

export const useFinPathStore = create<FinPathStore>()(
  persist(
    (...args) => ({
      ...defaultProfile,
      ...createProfileSlice(...args),
      ...createGoalsSlice(...args),
      ...createPlanSlice(...args),
      ...createMetaSlice(...args),
    }),
    {
      name: 'finpath-store',
      version: 11,
      storage: safeStorage,
      partialize: (state) => {
        const { pdfExporting: _exporting, ...rest } = state;
        return rest;
      },
      migrate: migrateProfile,
    },
  ),
);
