import type { News, RequestMetadataWithLinksAndNanostamp } from ".";

/** @category Models */
export type FactionNewsResponse = {
  news: News[];
  _metadata: RequestMetadataWithLinksAndNanostamp;
};
