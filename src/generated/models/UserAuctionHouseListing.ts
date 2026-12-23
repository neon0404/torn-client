import type {
  AuctionHouseItemDetails,
  AuctionHouseStackableItem,
  AuctionListingId,
  BasicUser,
} from ".";

/** @category Models */
export type UserAuctionHouseListing = {
  id: AuctionListingId;
  buyer: BasicUser;
  timestamp: number;
  price: number;
  bids: number;
  item: AuctionHouseStackableItem | AuctionHouseItemDetails;
};
