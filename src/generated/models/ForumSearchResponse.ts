import type { ForumSearchPost, RequestMetadataWithLinksAndTotal } from ".";

/** @category Models */
export type ForumSearchResponse = {
  search: ForumSearchPost[];
  _metadata: RequestMetadataWithLinksAndTotal;
};
