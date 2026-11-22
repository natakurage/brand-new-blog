import { cacheLife } from "next/cache";
import { getTweet, type Tweet } from "react-tweet/api";

export type TweetResult =
  | { status: "found"; tweet: Tweet }
  | { status: "notFound" }
  | { status: "unavailable" };

// 結果によってキャッシュの寿命を変える。一時的な失敗はすぐ取り直す
export async function fetchTweet(id: string): Promise<TweetResult> {
  "use cache";
  try {
    const tweet = await getTweet(id);
    if (!tweet) {
      cacheLife("days");
      return { status: "notFound" };
    }
    cacheLife("weeks");
    return { status: "found", tweet };
  } catch {
    cacheLife("hours");
    return { status: "unavailable" };
  }
}

export const tweetIdOf = (url: string): string | null => {
  try {
    return new URL(url).pathname.match(/^\/[^/]+\/status\/(\d+)/)?.[1] ?? null;
  } catch {
    return null;
  }
};
