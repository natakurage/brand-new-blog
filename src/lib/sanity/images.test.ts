import { describe, expect, test } from "vitest";
import { sanityImageAssetOf, sanityImageUrlFor } from "./images";

describe("sanityImageAssetOf", () => {
  test("Sanity の画像の URL から寸法を読む", () => {
    const url = "https://cdn.sanity.io/images/abc123/production/31c4886acceb8645adda669faa5b6c4dc9e24764-2892x2366.png";
    expect(sanityImageAssetOf(url)).toEqual({ url, width: 2892, height: 2366 });
  });

  test("ほかの URL は寸法が分からない", () => {
    expect(sanityImageAssetOf("https://example.com/a-100x100.png")).toBeUndefined();
    expect(sanityImageAssetOf("https://cdn.sanity.io/files/abc123/production/a.ico")).toBeUndefined();
  });
});

describe("sanityImageUrlFor", () => {
  test("Sanity の画像は、元より大きくしない指定で幅を縮める", () => {
    const url = "https://cdn.sanity.io/images/abc123/production/31c4886acceb8645adda669faa5b6c4dc9e24764-2892x2366.png";
    expect(sanityImageUrlFor(url, 1200)).toBe(`${url}?w=1200&fit=max`);
  });

  test("ほかの URL はそのまま", () => {
    expect(sanityImageUrlFor("https://example.com/a.png", 1200)).toBe("https://example.com/a.png");
  });
});
