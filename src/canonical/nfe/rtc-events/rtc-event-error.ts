/** Why an event was refused before anything was sent. */
export type RtcEventErrorCode =
  | 'INVALID_INPUT'
  | 'INVALID_SCHEMA'
  | 'NOT_AVAILABLE'
  | 'NO_SCHEMA';

/** Raised when an event is refused locally; nothing reached the tax authority. */
export class RtcEventError extends Error {
  /**
   * @param code - Reason of the refusal.
   * @param message - Explanation naming the offending field.
   */
  constructor(
    readonly code: RtcEventErrorCode,
    message: string,
  ) {
    super(message);
    this.name = 'RtcEventError';
  }
}
