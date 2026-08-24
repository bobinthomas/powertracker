import { create } from 'zustand';
import type { Appliance, ApplianceContribution } from '../types';
import { db } from '../data/db';
import { v4 as uuid } from 'uuid';
import { useHouseholdStore } from './householdStore';

interface ApplianceState {
  appliances: Appliance[];
  
  // Actions
  loadAppliances: (householdId: string) => Promise<void>;
  addAppliance: (data: Omit<Appliance, 'id' | 'householdId'>) => Promise<Appliance>;
  updateAppliance: (id: string, updates: Partial<Appliance>) => Promise<void>;
  deleteAppliance: (id: string) => Promise<void>;
  toggleActive: (id: string) => Promise<void>;
  
  // Computed
  getActiveAppliances: () => Appliance[];
  getContributions: () => ApplianceContribution[];
  getTopContributors: (limit?: number) => ApplianceContribution[];
  getDailyUnits: () => number;
  getMonthlyUnits: () => number;
}

export const useApplianceStore = create<ApplianceState>()((set, get) => ({
  appliances: [],

  loadAppliances: async (householdId: string) => {
    const appliances = await db.appliances
      .where('householdId')
      .equals(householdId)
      .toArray();
    set({ appliances });
  },

  addAppliance: async (data) => {
    const { household } = useHouseholdStore.getState();
    if (!household) throw new Error('No household found');

    const appliance: Appliance = {
      ...data,
      id: uuid(),
      householdId: household.id,
    };

    await db.appliances.add(appliance);
    set((state) => ({
      appliances: [...state.appliances, appliance],
    }));

    return appliance;
  },

  updateAppliance: async (id, updates) => {
    const { appliances } = get();
    const appliance = appliances.find(a => a.id === id);
    if (!appliance) return;

    const updated = { ...appliance, ...updates };
    await db.appliances.put(updated);
    set((state) => ({
      appliances: state.appliances.map(a => a.id === id ? updated : a),
    }));
  },

  deleteAppliance: async (id) => {
    await db.appliances.delete(id);
    set((state) => ({
      appliances: state.appliances.filter(a => a.id !== id),
    }));
  },

  toggleActive: async (id) => {
    const { appliances } = get();
    const appliance = appliances.find(a => a.id === id);
    if (!appliance) return;

    const updated = { ...appliance, active: !appliance.active };
    await db.appliances.put(updated);
    set((state) => ({
      appliances: state.appliances.map(a => a.id === id ? updated : a),
    }));
  },

  getActiveAppliances: () => {
    return get().appliances.filter(a => a.active);
  },

  getContributions: () => {
    const active = get().getActiveAppliances();
    const totalDaily = active.reduce((sum, a) => sum + (a.wattage * a.dailyHours * a.quantity) / 1000, 0);

    return active
      .map(appliance => {
        const dailyUnits = (appliance.wattage * appliance.dailyHours * appliance.quantity) / 1000;
        const monthlyUnits = dailyUnits * 30;
        const percentage = totalDaily > 0 ? (dailyUnits / totalDaily) * 100 : 0;
        return { appliance, dailyUnits, monthlyUnits, percentage };
      })
      .sort((a, b) => b.dailyUnits - a.dailyUnits);
  },

  getTopContributors: (limit = 3) => {
    return get().getContributions().slice(0, limit);
  },

  getDailyUnits: () => {
    return get().getActiveAppliances().reduce(
      (sum, a) => sum + (a.wattage * a.dailyHours * a.quantity) / 1000,
      0
    );
  },

  getMonthlyUnits: () => {
    return get().getDailyUnits() * 30;
  },
}));
