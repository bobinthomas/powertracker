import { create } from 'zustand';
import type { MeterReading } from '../types';
import { db } from '../data/db';
import { v4 as uuid } from 'uuid';
import { useHouseholdStore } from './householdStore';
import { startOfMonth, endOfMonth } from 'date-fns';

interface ReadingState {
  readings: MeterReading[];
  
  // Actions
  loadReadings: (connectionId: string) => Promise<void>;
  addReading: (units: number, source: MeterReading['source'], photoUrl?: string, ocrConfidence?: number, notes?: string) => Promise<MeterReading>;
  getReadingsForMonth: (connectionId: string, date?: Date) => MeterReading[];
  getLatestReading: (connectionId: string) => MeterReading | null;
  getFirstReadingOfMonth: (connectionId: string, date?: Date) => MeterReading | null;
  deleteReading: (id: string) => Promise<void>;
}

export const useReadingStore = create<ReadingState>()((set, get) => ({
  readings: [],

  loadReadings: async (connectionId: string) => {
    const readings = await db.readings
      .where('connectionId')
      .equals(connectionId)
      .sortBy('createdAt');
    set({ readings });
  },

  addReading: async (units, source, photoUrl, ocrConfidence, notes) => {
    const { connection } = useHouseholdStore.getState();
    if (!connection) throw new Error('No connection found');

    const reading: MeterReading = {
      id: uuid(),
      connectionId: connection.id,
      units,
      source,
      photoUrl,
      ocrConfidence,
      notes,
      createdAt: new Date(),
    };

    await db.readings.add(reading);
    await useHouseholdStore.getState().updateConnection({ currentReading: units });

    set((state) => ({
      readings: [...state.readings, reading],
    }));

    return reading;
  },

  getReadingsForMonth: (connectionId, date = new Date()) => {
    const { readings } = get();
    const monthStart = startOfMonth(date);
    const monthEnd = endOfMonth(date);
    
    return readings
      .filter(r => r.connectionId === connectionId && r.createdAt >= monthStart && r.createdAt <= monthEnd)
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  },

  getLatestReading: (connectionId) => {
    const { readings } = get();
    const connReadings = readings
      .filter(r => r.connectionId === connectionId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    return connReadings[0] ?? null;
  },

  getFirstReadingOfMonth: (connectionId, date = new Date()) => {
    const { readings } = get();
    const monthStart = startOfMonth(date);
    const monthEnd = endOfMonth(date);
    
    const monthReadings = readings
      .filter(r => r.connectionId === connectionId && r.createdAt >= monthStart && r.createdAt <= monthEnd)
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
    
    return monthReadings[0] ?? null;
  },

  deleteReading: async (id: string) => {
    await db.readings.delete(id);
    set((state) => ({
      readings: state.readings.filter(r => r.id !== id),
    }));
  },
}));
