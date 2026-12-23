import type { ItemBonusId, ItemId, TornItemBonusTypeEnum } from ".";

/** @category Models */
export type TornItemBonus = {
  id: ItemBonusId;
  name: string;
  description: string;
  type: TornItemBonusTypeEnum;
  items: ItemId[];
};
