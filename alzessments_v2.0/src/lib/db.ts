import Dexie, { type EntityTable } from 'dexie';
import type { InstrumentId } from './types';

/** The signed-in account: a clinician/assessor, not a patient. */
export interface Assessor {
  id: number;
  username: string;
  passwordHash: string;
  salt: string;
  createdAt: string;
}

export interface Patient {
  id: number;
  assessorId: number;
  name: string;
  dob?: string;
  createdAt: string;
}

export interface Assessment {
  id: number;
  assessorId: number;
  patientId: number;
  instrument: InstrumentId;
  total: number;
  max: number;
  band: string;
  takenAt: string;
  /** Item id -> selected option index, kept for audit/re-scoring. */
  answers: Record<string, number>;
}

export const db = new Dexie('alzessments') as Dexie & {
  assessors: EntityTable<Assessor, 'id'>;
  patients: EntityTable<Patient, 'id'>;
  assessments: EntityTable<Assessment, 'id'>;
};

// First scaffold: a single user table and patient-less scores.
db.version(1).stores({
  users: '++id, &username',
  assessments: '++id, userId, instrument, takenAt',
});

// v2: the account is an assessor, and every assessment belongs to a patient.
db.version(2)
  .stores({
    users: null,
    assessors: '++id, &username',
    patients: '++id, assessorId, name',
    assessments: '++id, assessorId, patientId, instrument, takenAt',
  })
  .upgrade(async (tx) => {
    // The old scores had no patient, so they cannot be migrated.
    await tx.table('assessments').clear();
  });
