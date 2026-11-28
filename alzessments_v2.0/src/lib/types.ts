export type InstrumentId = 'FAQ' | 'MMSE' | 'MOCA';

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
