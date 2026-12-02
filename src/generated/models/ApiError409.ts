import type {
  ErrorEndpointClosedUntilAttackingPeriod,
  ErrorMustMigrateToCrimesV2,
  ErrorMustMigrateToOrganizedCrimesV2,
  ErrorRaceNotFinished,
} from ".";

/** @category Models */
export type ApiError409 =
  | ErrorMustMigrateToCrimesV2
  | ErrorRaceNotFinished
  | ErrorMustMigrateToOrganizedCrimesV2
  | ErrorEndpointClosedUntilAttackingPeriod;
