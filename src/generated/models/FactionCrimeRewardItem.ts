import type { ItemId, ItemUid } from ".";

/** @category Models */
export type FactionCrimeRewardItem = {
  id: ItemId;
  quantity: number;
  uids: ItemUid[];
};
