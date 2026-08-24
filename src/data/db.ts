import Dexie, { type Table } from 'dexie';
import type { Household, Connection, MeterReading, Appliance, AlertConfig } from '../types';

export class PowerTrackerDB extends Dexie {
  households!: Table<Household, string>;
  connections!: Table<Connection, string>;
  readings!: Table<MeterReading, string>;
  appliances!: Table<Appliance, string>;
  alertConfigs!: Table<AlertConfig, string>;

  constructor() {
    super('PowerTrackerDB');
    this.version(1).stores({
      households: 'id',
      connections: 'id, householdId',
      readings: 'id, connectionId, createdAt',
      appliances: 'id, householdId, category',
      alertConfigs: 'id, householdId',
    });
  }
}

export const db = new PowerTrackerDB();
