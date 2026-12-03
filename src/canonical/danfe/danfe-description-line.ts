/** One line of the description column of the DANFE item table, as the drawer wraps it. */
export interface DanfeDescriptionLine {
  /** Exact text of the drawn line. */
  readonly text: string;
  /** Whether the line belongs to the additional information of the item (drawn lighter). */
  readonly light: boolean;
}
