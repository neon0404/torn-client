import type { FactionId, UserId, UserLastAction, UserStatus } from ".";

/** @category Models */
export type UserPlayerList = {
  id: UserId;
  description: string | null;
  name: string;
  level: number;
  faction_id: FactionId | null;
  last_action: UserLastAction;
  status: UserStatus;
};
