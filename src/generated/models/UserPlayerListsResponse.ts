import type { RequestMetadataWithLinks, UserPlayerList } from ".";

/** @category Models */
export type UserPlayerListsResponse = {
  playerlists: UserPlayerList[];
  _metadata: RequestMetadataWithLinks;
};
