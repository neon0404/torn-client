import type { FactionOrganizedCrimePayoutType, UserId } from ".";

/** @category Models */
export type FactionCrimeRewardPayout = {
  type: FactionOrganizedCrimePayoutType;
  percentage: number;
  amount: number | null;
  paid_by: UserId;
  paid_at: number;
};
