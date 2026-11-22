import { describe, expect, test } from "vitest";
import { tweetIdOf } from "./fetchTweet";

describe("tweetIdOf", () => {
  test("x.com と twitter.com の投稿の URL から ID を取り出す", () => {
    expect(tweetIdOf("https://x.com/user/status/123")).toBe("123");
    expect(tweetIdOf("https://twitter.com/user/status/456/photo/1")).toBe("456");
  });

  test("投稿でない URL は null", () => {
    expect(tweetIdOf("https://x.com/user")).toBeNull();
    expect(tweetIdOf("not a url")).toBeNull();
  });
});
