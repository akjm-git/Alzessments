import { writable } from 'svelte/store';
import type { Assessor } from '../db';

export const currentAssessor = writable<Assessor | null>(null);
