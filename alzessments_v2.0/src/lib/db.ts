import Dexie, { type EntityTable } from 'dexie';
import type { InstrumentId } from './types';

export interface User {
  id: number;
  username: string;
  passwordHash: string;
  salt: string;
  createdAt: string;
}

export interface Assessment {
  id: number;
  userId: number;
  instrument: InstrumentId;
  total: number;
  max: number;
  band: string;
  takenAt: string;
  /** Item id -> selected option index, kept for audit/re-scoring. */
  answers: Record<string, number>;
}

export const db = new Dexie('alzessments') as Dexie & {
  users: EntityTable<User, 'id'>;
  assessments: EntityTable<Assessment, 'id'>;
};

db.version(1).stores({
  users: '++id, &username',
  assessments: '++id, userId, instrument, takenAt',
});
