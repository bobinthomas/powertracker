import { 
  startOfMonth, 
  endOfMonth, 
  differenceInDays, 
  getDaysInMonth,
  addDays
} from 'date-fns';
import type { ConsumptionProjection, UsageStatus, MeterReading } from '../types';

export function getUsageStatus(usedPercentage: number): UsageStatus {
  if (usedPercentage >= 85) return 'danger';
  if (usedPercentage >= 65) return 'warning';
  return 'safe';
}

export function getUsageStatusColor(status: UsageStatus): string {
  switch (status) {
    case 'safe': return '#34c759';
    case 'warning': return '#c2660c';
    case 'danger': return '#ff3b30';
  }
}

export function getUsageStatusMessage(status: UsageStatus, remaining: number): string {
  switch (status) {
    case 'safe': 
      return `Great job! You have ${remaining.toFixed(0)} units remaining this month.`;
    case 'warning': 
      return `Heads up — only ${remaining.toFixed(0)} units left. Watch your usage.`;
    case 'danger': 
      return `Careful! Just ${remaining.toFixed(0)} units remaining. Try to reduce usage.`;
  }
}

export function calculateProjection(
  readings: MeterReading[],
  freeUnitLimit: number,
  billingCycleStart: number
): ConsumptionProjection {
  const now = new Date();
  const monthStart = startOfMonth(now);
  const monthEnd = endOfMonth(now);
  const totalDaysInMonth = getDaysInMonth(now);

  // Calculate days elapsed in billing cycle
  const cycleStart = new Date(now.getFullYear(), now.getMonth(), billingCycleStart);
  const daysElapsed = now >= cycleStart
    ? differenceInDays(now, cycleStart) + 1
    : differenceInDays(now, addDays(cycleStart, -totalDaysInMonth)) + 1;

  // Calculate units used
  const monthReadings = readings
    .filter(r => r.createdAt >= monthStart && r.createdAt <= monthEnd)
    .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());

  let unitsUsed = 0;
  let dailyAverage = 0;

  if (monthReadings.length >= 2) {
    const first = monthReadings[0];
    const last = monthReadings[monthReadings.length - 1];
    unitsUsed = last.units - first.units;
    
    const readingDays = differenceInDays(last.createdAt, first.createdAt) + 1;
    dailyAverage = readingDays > 0 ? unitsUsed / readingDays : 0;
  } else if (monthReadings.length === 1) {
    unitsUsed = monthReadings[0].units;
    dailyAverage = daysElapsed > 0 ? unitsUsed / daysElapsed : 0;
  } else {
    // No readings yet - use 0
    unitsUsed = 0;
    dailyAverage = 0;
  }

  const remainingDays = Math.max(0, totalDaysInMonth - daysElapsed);
  const projectedTotal = dailyAverage > 0 ? dailyAverage * totalDaysInMonth : unitsUsed;
  const usedPercentage = freeUnitLimit > 0 ? (unitsUsed / freeUnitLimit) * 100 : 0;

  return {
    dailyAverage,
    projectedTotal,
    remainingDays,
    usedPercentage,
    status: getUsageStatus(usedPercentage),
  };
}

export function calculateApplianceUnits(
  wattage: number,
  dailyHours: number,
  quantity: number
): { daily: number; monthly: number } {
  const daily = (wattage * dailyHours * quantity) / 1000;
  const monthly = daily * 30;
  return { daily, monthly };
}

export function calculateWhatIfSavings(
  currentHours: number,
  reducedHours: number,
  wattage: number,
  quantity: number,
  daysRemaining: number
): { savedUnits: number; savedRupees: number } {
  const hourDifference = Math.max(0, currentHours - reducedHours);
  const savedUnitsPerDay = (wattage * hourDifference * quantity) / 1000;
  const savedUnits = savedUnitsPerDay * daysRemaining;
  // Approximate rate: ₹5-7 per unit for domestic
  const savedRupees = savedUnits * 6;
  return { savedUnits, savedRupees };
}

export function formatUnits(units: number): string {
  return units.toLocaleString('en-IN', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

export function formatRupees(amount: number): string {
  return `₹${amount.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
}

/** Caps display of absurd/extreme percentages (bad or test data) while showing real values normally. */
export function formatPercent(pct: number): string {
  if (pct >= 999) return '999%+';
  return `${Math.round(pct)}%`;
}

export function getBillingCycleProgress(billingCycleStart: number): number {
  const now = new Date();
  const totalDays = getDaysInMonth(now);
  const dayOfMonth = now.getDate();
  
  let daysSinceStart: number;
  if (dayOfMonth >= billingCycleStart) {
    daysSinceStart = dayOfMonth - billingCycleStart;
  } else {
    daysSinceStart = totalDays - billingCycleStart + dayOfMonth;
  }
  
  return (daysSinceStart / totalDays) * 100;
}
