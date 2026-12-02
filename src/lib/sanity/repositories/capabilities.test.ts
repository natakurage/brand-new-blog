import { describe, expect, test } from "vitest";
import type { SanityClient } from "next-sanity";
import { slugLookup } from "./capabilities";

const clientReturning = (value: unknown) => () => ({ fetch: async () => value }) as unknown as SanityClient;

describe("slugLookup", () => {
  test("allSlugs は同じ slug を1つにまとめる", async () => {
    const lookup = slugLookup(clientReturning(["a", "b", "a"]), { bySlugQuery: "", slugsQuery: "", map: (entry) => entry });
    expect(await lookup.allSlugs()).toEqual(["a", "b"]);
  });
});
