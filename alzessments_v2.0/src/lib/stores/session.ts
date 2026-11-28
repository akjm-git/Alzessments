import { writable } from 'svelte/store';
import type { User } from '../db';

export const currentUser = writable<User | null>(null);
