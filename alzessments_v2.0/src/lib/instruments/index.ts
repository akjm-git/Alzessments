import type { InstrumentId } from '../types';
import { FAQ_MAX } from './faq';
import { MMSE_MAX } from './mmse';
import { MOCA_MAX } from './moca';

export interface InstrumentSummary {
  id: InstrumentId;
  shortName: string;
  name: string;
  description: string;
  max: number;
  implemented: boolean;
}

export const INSTRUMENTS: InstrumentSummary[] = [
  {
    id: 'FAQ',
    shortName: 'FAQ',
    name: 'Functional Activities Questionnaire',
    description: 'Ten everyday activities, rated 0-3 by an informant.',
    max: FAQ_MAX,
    implemented: true,
  },
  {
    id: 'MMSE',
    shortName: 'MMSE',
    name: 'Mini Mental State Examination',
    description: 'Orientation, memory, attention, language and visuospatial items.',
    max: MMSE_MAX,
    implemented: false,
  },
  {
    id: 'MOCA',
    shortName: 'MoCA',
    name: 'Montreal Cognitive Assessment',
    description: 'Executive, naming, memory, attention, language, abstraction and recall.',
    max: MOCA_MAX,
    implemented: false,
  },
];
