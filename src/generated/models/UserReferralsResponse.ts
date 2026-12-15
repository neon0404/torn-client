import type { RequestMetadataWithLinksAndTotal, UserReferral } from ".";

/** @category Models */
export type UserReferralsResponse = {
  referrals: UserReferral[];
  _metadata: RequestMetadataWithLinksAndTotal;
};
