import type {
  ItemId,
  ItemMarketListingItemBonus,
  ItemMarketListingItemStats,
  ItemUid,
  TornItemTypeEnum,
  TornItemWeaponTypeEnum,
} from ".";

/** @category Models */
export type AuctionHouseItemDetails = {
  id: ItemId;
  uid: ItemUid;
  name: string;
  type: TornItemTypeEnum;
  sub_type: TornItemWeaponTypeEnum | null;
  stats: ItemMarketListingItemStats | null;
  bonuses: ItemMarketListingItemBonus[] | null;
  rarity: "yellow" | "orange" | "red" | null;
};
