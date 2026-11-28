import { db, type Assessor } from './db';

const encoder = new TextEncoder();
const PBKDF2_ITERATIONS = 600_000;

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

function fromHex(hex: string): Uint8Array<ArrayBuffer> {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i += 1) {
    bytes[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}

async function derive(password: string, salt: Uint8Array<ArrayBuffer>): Promise<string> {
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, [
    'deriveBits',
  ]);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: PBKDF2_ITERATIONS, hash: 'SHA-256' },
    key,
    256,
  );
  return toHex(new Uint8Array(bits));
}

export function normalizeUsername(username: string): string {
  return username.trim().toLowerCase();
}

export async function createAssessor(username: string, password: string): Promise<Assessor> {
  const normalized = normalizeUsername(username);
  if (!normalized) {
    throw new Error('Username is required.');
  }
  if (password.length < 8) {
    throw new Error('Password must be at least 8 characters.');
  }
  if (await db.assessors.where('username').equals(normalized).first()) {
    throw new Error('Username already taken.');
  }

  const salt = crypto.getRandomValues(new Uint8Array(16));
  const passwordHash = await derive(password, salt);
  const assessor = {
    username: normalized,
    passwordHash,
    salt: toHex(salt),
    createdAt: new Date().toISOString(),
  };

  const id = await db.assessors.add(assessor);
  return { ...assessor, id };
}

export async function signInAssessor(username: string, password: string): Promise<Assessor> {
  const normalized = normalizeUsername(username);
  const assessor = await db.assessors.where('username').equals(normalized).first();
  if (!assessor) {
    throw new Error('No assessor account with that username.');
  }

  const passwordHash = await derive(password, fromHex(assessor.salt));
  if (passwordHash !== assessor.passwordHash) {
    throw new Error('Incorrect password.');
  }
  return assessor;
}
