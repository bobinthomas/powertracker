import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Household, Connection, Escom } from '../types';
import { db } from '../data/db';
import { v4 as uuid } from 'uuid';

interface HouseholdState {
  household: Household | null;
  connection: Connection | null;
  isOnboarded: boolean;
  
  // Actions
  createHousehold: (data: {
    name: string;
    members: number;
    billingCycleStart: number;
    consumerId: string;
    escom: Escom;
    freeUnitLimit?: number;
  }) => Promise<void>;
  loadHousehold: () => Promise<void>;
  updateHousehold: (updates: Partial<Household>) => Promise<void>;
  updateConnection: (updates: Partial<Connection>) => Promise<void>;
  reset: () => Promise<void>;
}

export const useHouseholdStore = create<HouseholdState>()(
  persist(
    (set, get) => ({
      household: null,
      connection: null,
      isOnboarded: false,

      createHousehold: async (data) => {
        const householdId = uuid();
        const connectionId = uuid();
        
        const household: Household = {
          id: householdId,
          name: data.name,
          members: data.members,
          billingCycleStart: data.billingCycleStart,
          language: 'en',
          createdAt: new Date(),
        };

        const connection: Connection = {
          id: connectionId,
          householdId,
          consumerId: data.consumerId,
          escom: data.escom,
          freeUnitLimit: data.freeUnitLimit ?? 200,
          currentReading: 0,
          createdAt: new Date(),
        };

        await db.households.add(household);
        await db.connections.add(connection);

        set({ household, connection, isOnboarded: true });
      },

      loadHousehold: async () => {
        const household = await db.households.toCollection().first();
        if (household) {
          const connection = await db.connections
            .where('householdId')
            .equals(household.id)
            .first();
          set({ household, connection: connection ?? null, isOnboarded: true });
        }
      },

      updateHousehold: async (updates) => {
        const { household } = get();
        if (!household) return;
        const updated = { ...household, ...updates };
        await db.households.put(updated);
        set({ household: updated });
      },

      updateConnection: async (updates) => {
        const { connection } = get();
        if (!connection) return;
        const updated = { ...connection, ...updates };
        await db.connections.put(updated);
        set({ connection: updated });
      },

      reset: async () => {
        await db.households.clear();
        await db.connections.clear();
        await db.readings.clear();
        await db.appliances.clear();
        await db.alertConfigs.clear();
        set({ household: null, connection: null, isOnboarded: false });
      },
    }),
    {
      name: 'household-store',
      partialize: (state) => ({
        isOnboarded: state.isOnboarded,
      }),
    }
  )
);
