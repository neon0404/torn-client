import type {
  ErrorAccessLevelTooLow,
  ErrorApiKeyPaused,
  ErrorIncorrectIdEntityRelation,
  ErrorIpBlocked,
  ErrorKeyOwnerInFederalJail,
  ErrorKeyTemporaryDisabled,
  ErrorLogUnavailable,
} from ".";

/** @category Models */
export type ApiError403 =
  | ErrorIncorrectIdEntityRelation
  | ErrorIpBlocked
  | ErrorKeyOwnerInFederalJail
  | ErrorKeyTemporaryDisabled
  | ErrorLogUnavailable
  | ErrorAccessLevelTooLow
  | ErrorApiKeyPaused;
