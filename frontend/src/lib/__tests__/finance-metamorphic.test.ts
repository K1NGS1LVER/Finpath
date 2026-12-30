import { describe, it, expect } from 'vitest';
import { pmt, fv, monthlyCompound } from '../math/finance';

/**
 * Metamorphic (property-based) tests for financial math.
 *
 * Instead of asserting one magic number, each test checks a *relation* that
 * must hold for every pair of inputs where one input dominates the other.
 * This catches regressions that only appear for specific inputs — the class of
 * bug that has historically surfaced in FinPath's numbers.
 */

const N = 40;

describe('pmt metamorphic relations', () => {
  it('higher principal never lowers the monthly payment', () => {
    for (let i = 0; i < N; i++) {
      const rate = 0.005 + i * 0.001;
      const nper = 12 + i;
      const low = pmt(rate, nper, 100_000 + i * 1000);
      const high = pmt(rate, nper, 200_000 + i * 1000);
      expect(high).toBeGreaterThanOrEqual(low);
    }
  });

  it('higher rate never lowers the monthly payment', () => {
    for (let i = 0; i < N; i++) {
      const nper = 60;
      const pv = 500_000;
      const low = pmt(0.004 + i * 0.0005, nper, pv);
      const high = pmt(0.004 + (i + 1) * 0.0005, nper, pv);
      expect(high).toBeGreaterThanOrEqual(low);
    }
  });

  it('more periods never raises the monthly payment', () => {
    for (let i = 0; i < N; i++) {
      const rate = 0.006;
      const pv = 300_000;
      const lowN = 12 + i;
      const highN = 24 + i;
      expect(pmt(rate, highN, pv)).toBeLessThanOrEqual(pmt(rate, lowN, pv));
    }
  });

  it('zero rate equals principal divided by periods', () => {
    for (let i = 0; i < N; i++) {
      const nper = 5 + i;
      const pv = 10_000 * nper;
      expect(pmt(0, nper, pv)).toBe(10_000);
    }
  });
});

describe('fv metamorphic relations', () => {
  it('higher contribution never lowers future value', () => {
    for (let i = 0; i < N; i++) {
      const rate = 0.005;
      const nper = 24;
      const low = fv(rate, nper, 1000 + i * 100, 0);
      const high = fv(rate, nper, 2000 + i * 100, 0);
      expect(high).toBeGreaterThanOrEqual(low);
    }
  });

  it('higher rate never lowers future value', () => {
    for (let i = 0; i < N; i++) {
      const nper = 36;
      const payment = 3000;
      const low = fv(0.004 + i * 0.0002, nper, payment, 0);
      const high = fv(0.004 + (i + 1) * 0.0002, nper, payment, 0);
      expect(high).toBeGreaterThanOrEqual(low);
    }
  });

  it('more periods never lowers future value', () => {
    for (let i = 0; i < N; i++) {
      const rate = 0.005;
      const payment = 2000;
      expect(fv(rate, 24 + i, payment, 0)).toBeGreaterThanOrEqual(fv(rate, 12 + i, payment, 0));
    }
  });

  it('rate 0 equals abs(pv) + payment * nper', () => {
    for (let i = 0; i < N; i++) {
      const nper = 10 + i;
      const payment = 1000;
      const pv = -50_000 - i * 1000;
      expect(fv(0, nper, payment, pv)).toBe(50_000 + i * 1000 + payment * nper);
    }
  });
});

describe('monthlyCompound metamorphic relations', () => {
  it('higher principal never lowers the compounded value', () => {
    for (let i = 0; i < N; i++) {
      const rate = 8 + i;
      const months = 12;
      const low = monthlyCompound(50_000 + i * 1000, rate, months);
      const high = monthlyCompound(100_000 + i * 1000, rate, months);
      expect(high).toBeGreaterThanOrEqual(low);
    }
  });

  it('higher rate never lowers the compounded value', () => {
    for (let i = 0; i < N; i++) {
      const principal = 100_000;
      const months = 24;
      const low = monthlyCompound(principal, 4 + i, months);
      const high = monthlyCompound(principal, 5 + i, months);
      expect(high).toBeGreaterThanOrEqual(low);
    }
  });

  it('more months never lowers the compounded value', () => {
    for (let i = 0; i < N; i++) {
      const principal = 40_000;
      const rate = 10;
      expect(monthlyCompound(principal, rate, 24 + i)).toBeGreaterThanOrEqual(
        monthlyCompound(principal, rate, 12 + i),
      );
    }
  });

  it('zero rate or zero months returns the principal rounded', () => {
    for (let i = 0; i < N; i++) {
      const principal = 7_000 + i * 100;
      expect(monthlyCompound(principal, 0, 12)).toBe(Math.round(principal));
      expect(monthlyCompound(principal, 10, 0)).toBe(Math.round(principal));
    }
  });
});
