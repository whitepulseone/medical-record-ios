import type { BloodPressure, ChartRange, HealthSummary, ReadingCode } from '@/data/types';
import type { TextKey } from '@/i18n';

import { toDay } from './dates';

// The same thresholds as the web app (apps/web/src/data/health.ts in the medical-record repo).

/** `noData` means there is nothing to judge: never shown as "Normal". `low` is below the usual range. */
export type Level = 'inRange' | 'borderline' | 'high' | 'low' | 'noData';

export function level(value: number, target: number, high: number): Level {
  if (value >= high) return 'high';
  return value >= target ? 'borderline' : 'inRange';
}

export function bloodPressureLevel({ systolic, diastolic }: BloodPressure): Level {
  if (systolic >= 140 || diastolic >= 90) return 'high';
  return systolic >= 130 || diastolic >= 85 ? 'borderline' : 'inRange';
}

/** 50 to 100 beats a minute is usual for adults at rest. */
export function heartRateLevel(value: number | undefined): Level {
  if (value === undefined) return 'noData';
  if (value < 50) return 'low';
  return value > 100 ? 'borderline' : 'inRange';
}

/** Against a lab's reference range: below it is low, above it slightly high. */
export function referenceLevel(value: number, { min, max }: { min?: number; max?: number }): Level {
  if (min !== undefined && value < min) return 'low';
  return max !== undefined && value > max ? 'borderline' : 'inRange';
}

/** Blood pressure since the first current medicine started, or all of it when that isn't known. */
export function bloodPressureSince({ bloodPressure, treatmentStart }: HealthSummary) {
  if (bloodPressure.length === 0) return null;
  const sinceStart = treatmentStart ? bloodPressure.filter(({ date }) => date >= treatmentStart) : [];
  const since = sinceStart.length >= 2 ? sinceStart : bloodPressure;
  const now = bloodPressure[bloodPressure.length - 1];
  const start = since[0];
  const change = { systolic: now.systolic - start.systolic, diastolic: now.diastolic - start.diastolic };
  // Coming down only when the top number fell and the bottom one didn't rise.
  const improving = since.length > 1 && change.systolic < 0 && change.diastolic <= 0;
  return { since, now, start, change, level: bloodPressureLevel(now), improving };
}

export interface RiskPoint {
  code: string;
  title: TextKey;
  meaning: TextKey;
  value: number;
  unit: string;
  date: string;
  /** "Slightly high" from here. */
  target: number;
  /** "High" from here. */
  high: number;
  /** The ends of the bar. */
  min: number;
  max: number;
  level: Level;
}

const risks: Omit<RiskPoint, 'value' | 'date' | 'level'>[] = [
  { code: 'ldl', title: 'ov.ldl', meaning: 'ov.mean.ldl', unit: 'mg/dL', target: 100, high: 160, min: 50, max: 200 },
  { code: 'total_chol', title: 'ov.chol', meaning: 'ov.mean.chol', unit: 'mg/dL', target: 200, high: 240, min: 120, max: 280 },
  { code: 'fbs', title: 'ov.glucose', meaning: 'ov.mean.glucose', unit: 'mg/dL', target: 100, high: 126, min: 60, max: 160 },
  { code: 'bmi', title: 'ov.bmi', meaning: 'ov.mean.bmi', unit: 'kg/m²', target: 25, high: 30, min: 15, max: 35 },
];

/** Readings that affect long-term health, compared with healthy targets. Only those the patient has. */
export function riskPoints({ latest }: HealthSummary): RiskPoint[] {
  return risks.flatMap((risk) => {
    const point = latest[risk.code];
    return point ? [{ ...risk, value: point.value, date: point.date, level: level(point.value, risk.target, risk.high) }] : [];
  });
}

/** One line about how things are going, from blood pressure and the risk points. */
export function overall(summary: HealthSummary): { text: TextKey; level: Level } {
  const pressure = bloodPressureSince(summary);
  const points = riskPoints(summary);
  if (!pressure && points.length === 0 && Object.keys(summary.latest).length === 0) {
    return { text: 'ov.overall.noData', level: 'noData' };
  }
  if (pressure?.level === 'high' || points.some((point) => point.level === 'high')) {
    return { text: 'ov.overall.attention', level: 'high' };
  }
  if (pressure?.improving) return { text: 'ov.overall.watch', level: 'borderline' };
  // Slightly high and not coming down: never called improving.
  if (pressure?.level === 'borderline') return { text: 'ov.overall.borderline', level: 'borderline' };
  return { text: 'ov.overall.good', level: 'inRange' };
}

const rangeMonths: Record<ChartRange, number | null> = { '1m': 1, '3m': 3, '6m': 6, '1y': 12, all: null };

export const chartRanges = Object.keys(rangeMonths) as ChartRange[];

/** The first day a range includes, or null for all history. */
export function rangeStart(range: ChartRange, now = new Date()) {
  const months = rangeMonths[range];
  if (months === null) return null;
  const start = new Date(now);
  start.setMonth(start.getMonth() - months);
  return toDay(start);
}

/** What the server accepts, so a typo such as 1280 for 128 is caught before it is saved. */
export const readingRanges: Record<ReadingCode, { min: number; max: number; min2?: number; max2?: number; unit: string }> = {
  bp: { min: 60, max: 260, min2: 30, max2: 160, unit: 'mmHg' },
  hr: { min: 30, max: 220, unit: 'bpm' },
  weight: { min: 2, max: 350, unit: 'kg' },
  fbs: { min: 20, max: 600, unit: 'mg/dL' },
};
