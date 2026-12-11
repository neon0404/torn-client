import type { ForumId, ForumPost } from ".";

/** @category Models */
export type ForumSearchPost = ForumPost & {
  thread_title: string;
  forum_id: ForumId;
};
