export type InstrumentId = 'FAQ' | 'MMSE' | 'MOCA';

/** Common shape for a single instrument item. */
export interface ItemDefinition {
  id: string;
  prompt: string;
}

/** Item id -> selected option index. */
export type AnswerMap = Record<string, number>;

export interface ScoreBand {
  key: string;
  label: string;
}

export interface Score {
  total: number;
  max: number;
  band: ScoreBand;
}
