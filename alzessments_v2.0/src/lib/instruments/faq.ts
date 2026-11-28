import type { ItemDefinition } from '../types';

export interface FaqOption {
  value: number;
  label: string;
}

export type FaqItem = ItemDefinition;

/**
 * FAQ options and values as used in v1 (faqActivity / strings.xml).
 * The two "never did" options map onto the same 0/1 scores.
 */
export const FAQ_OPTIONS: FaqOption[] = [
  { value: 0, label: 'Normal' },
  { value: 1, label: 'Has difficulty but does by self' },
  { value: 2, label: 'Requires assistance' },
  { value: 3, label: 'Dependent' },
  { value: 0, label: 'Never did the activity but could do now' },
  { value: 1, label: 'Never did the activity but would have difficulty' },
];

export const FAQ_ITEMS: FaqItem[] = [
  { id: 'finances', prompt: 'Writing checks, paying bills, balancing checkbook.' },
  { id: 'paperwork', prompt: 'Assembling tax records, business affairs, or papers.' },
  {
    id: 'shopping',
    prompt: 'Shopping alone for clothes, household necessities, or groceries.',
  },
  { id: 'hobby', prompt: 'Playing a game of skill, working a hobby.' },
  {
    id: 'safety',
    prompt: 'Heating water, making a cup of coffee, turning off a stove after use.',
  },
  { id: 'meals', prompt: 'Preparing a balanced meal.' },
  { id: 'events', prompt: 'Keeping track of current events.' },
  { id: 'media', prompt: 'Paying attention to, understanding, discussing TV, book, magazine.' },
  {
    id: 'appointments',
    prompt: 'Remembering appointments, family occasions, holidays, medications.',
  },
  { id: 'travel', prompt: 'Travelling out of neighbourhood, driving, arranging buses.' },
];

export const FAQ_MAX = FAQ_ITEMS.length * 3;
