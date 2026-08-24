import { useMemo } from 'react';
import { useReadingStore } from '../stores/readingStore';
import { useHouseholdStore } from '../stores/householdStore';
import { useApplianceStore } from '../stores/applianceStore';
import { calculateProjection } from '../utils/calculations';
import type { ConsumptionProjection, ApplianceContribution } from '../types';

export function useProjection() {
  const { readings } = useReadingStore();
  const { connection, household } = useHouseholdStore();
  const { getActiveAppliances, getContributions } = useApplianceStore();

  const meterProjection = useMemo<ConsumptionProjection | null>(() => {
    if (!connection) return null;
    return calculateProjection(readings, connection.freeUnitLimit, household?.billingCycleStart ?? 1);
  }, [readings, connection, household]);

  const applianceDailyUnits = useMemo(() => {
    return getActiveAppliances().reduce(
      (sum, a) => sum + (a.wattage * a.dailyHours * a.quantity) / 1000,
      0
    );
  }, [getActiveAppliances]);

  const contributions = useMemo<ApplianceContribution[]>(() => {
    return getContributions();
  }, [getContributions]);

  const blendedProjection = useMemo(() => {
    if (!meterProjection) return null;
    
    // Blend meter-based with appliance-based
    const meterDaily = meterProjection.dailyAverage;
    const applianceDaily = applianceDailyUnits;
    
    // Weighted blend: 70% meter, 30% appliance (if we have both)
    const hasMeterData = meterDaily > 0;
    const hasApplianceData = applianceDaily > 0;
    
    let blendedDaily: number;
    if (hasMeterData && hasApplianceData) {
      blendedDaily = meterDaily * 0.7 + applianceDaily * 0.3;
    } else if (hasMeterData) {
      blendedDaily = meterDaily;
    } else if (hasApplianceData) {
      blendedDaily = applianceDaily;
    } else {
      blendedDaily = 0;
    }
    
    const totalDaysInMonth = 30;
    const projectedTotal = blendedDaily * totalDaysInMonth;
    const usedPercentage = meterProjection.usedPercentage;
    
    return {
      dailyAverage: blendedDaily,
      projectedTotal,
      remainingDays: meterProjection.remainingDays,
      usedPercentage,
      status: meterProjection.status,
    };
  }, [meterProjection, applianceDailyUnits, connection]);

  const unitsUsed = connection 
    ? meterProjection ? (meterProjection.usedPercentage / 100) * connection.freeUnitLimit : 0
    : 0;

  return {
    meterProjection,
    applianceDailyUnits,
    contributions,
    blendedProjection,
    unitsUsed,
    freeUnitLimit: connection?.freeUnitLimit ?? 200,
    remainingUnits: connection?.freeUnitLimit ? connection.freeUnitLimit - unitsUsed : 200,
  };
}
