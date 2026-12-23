import type {
  AuctionHouseItemDetails,
  AuctionHouseStackableItem,
  AuctionListingId,
  BasicUser,
} from ".";

/** @category Models */
export type AuctionHouseListing = {
  id: AuctionListingId;
  seller: BasicUser;
  buyer: BasicUser;
  timestamp: number;
  price: number;
  bids: number;
  item: AuctionHouseStackableItem | AuctionHouseItemDetails;
};
