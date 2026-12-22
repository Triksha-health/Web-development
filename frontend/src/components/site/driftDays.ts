/** The 30 example days shared by the alert panel, its chart and its heart. */
export const DAYS = 30;
export const DRIFT_START = 16; // last day inside normal
export const ALERT_DAY = 24; // day the twin would warn

/** How far the example signals have drifted on a given day, 0 to 1. */
export const driftOnDay = (day: number) => Math.min(1, Math.max(0, (day - DRIFT_START) / (DAYS - DRIFT_START)));

/** Resting beats a minute, the middle of this example person's normal. */
export const USUAL = 62;

/** The reading shown for a day. Matches the "+5 bpm" row beside the heart. */
export const bpmOn = (day: number) => USUAL + Math.round(5 * driftOnDay(day));
