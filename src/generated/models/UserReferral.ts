import type { UserId, UserLastAction, UserStatus } from ".";

/** @category Models */
export type UserReferral = {
  id: UserId;
  name: string;
  level: number;
  status: UserStatus;
  signed_up: number;
  last_action: UserLastAction;
};
