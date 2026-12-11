import type {
  ForumCategoriesResponse,
  ForumLookupResponse,
  ForumPostsResponse,
  ForumSearchResponse,
  ForumThreadResponse,
  ForumThreadsResponse,
  TimestampResponse,
} from ".";

/** @category Models */
export type ForumResponse =
  | ForumCategoriesResponse
  | ForumThreadsResponse
  | ForumThreadResponse
  | ForumPostsResponse
  | ForumSearchResponse
  | ForumLookupResponse
  | TimestampResponse;
