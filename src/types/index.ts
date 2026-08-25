export interface Household {
  id: string;
  name: string;
  members: number;
  billingCycleStart: number; // Day of month (1-28)
  language: 'en' | 'kn';
  createdAt: Date;
}

export type Escom = 'BESCOM' | 'MESCOM' | 'CESC' | 'HESCOM' | 'GESCOM' | 'other';

export interface Connection {
  id: string;
  householdId: string;
  consumerId: string;
  escom: Escom;
  freeUnitLimit: number; // Default 200
  currentReading: number;
  createdAt: Date;
}

export interface MeterReading {
  id: string;
  connectionId: string;
  units: number;
  source: 'manual' | 'ocr' | 'smart';
  photoUrl?: string;
  ocrConfidence?: number;
  notes?: string;
  createdAt: Date;
}

export type ApplianceCategory = 
  | 'cooling' 
  | 'kitchen' 
  | 'water_heating' 
  | 'lighting' 
  | 'laundry' 
  | 'entertainment' 
  | 'other' 
  | 'seasonal';

export interface Appliance {
  id: string;
  householdId: string;
  name: string;
  presetId?: string;
  category: ApplianceCategory;
  wattage: number;
  starRating?: number;
  dailyHours: number;
  quantity: number;
  seasonal: boolean;
  active: boolean;
  icon: string;
}

export interface AlertConfig {
  id: string;
  householdId: string;
  type: 'push' | 'sms' | 'in-app';
  thresholds: number[];
  quietHoursStart?: number;
  quietHoursEnd?: number;
  enabled: boolean;
}

export interface Tip {
  id: string;
  title: string;
  content: string;
  category: ApplianceCategory | 'general';
  savingsPotential: 'high' | 'medium' | 'low';
  applicableAppliances: string[];
}

export type UsageStatus = 'safe' | 'warning' | 'danger';

export interface ConsumptionProjection {
  dailyAverage: number;
  projectedTotal: number;
  remainingDays: number;
  usedPercentage: number;
  status: UsageStatus;
}

export interface ApplianceContribution {
  appliance: Appliance;
  dailyUnits: number;
  monthlyUnits: number;
  percentage: number;
}

export interface WhatIfScenario {
  applianceName: string;
  originalHours: number;
  reducedHours: number;
  savedUnits: number;
  savedRupees: number;
}
