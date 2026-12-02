import type {
  ErrorDailyReadLimitReached,
  ErrorKeyChangeCooldown,
  ErrorTooManyRequests,
} from ".";

/** @category Models */
export type ApiError429 =
  | ErrorTooManyRequests
  | ErrorKeyChangeCooldown
  | ErrorDailyReadLimitReached;
