import type {
  BlogPost as SanityBlogPost,
  Song as SanitySong,
  PostList as SanityPostList,
  MusicAlbum as SanityMusicAlbum,
  Tag as SanityTag,
  GlobalSettings as SanityGlobalSettings,
  LinkItem as SanityLinkItem,
  LinkList as SanityLinkList,
} from "../../../@types/sanity/sanity.types";
import type { DigestSource } from "@/lib/model/excerpt";

export type ResolveReferences<T, R extends { [K in keyof T]?: unknown }> = Omit<T, keyof R> & R;

export type SanityImageAssetResolved = { url: string | null; width: number | null; height: number | null } | null;

export type SanityBlogPostResolved = ResolveReferences<
  SanityBlogPost, { tags?: (SanityTag | null)[], image?: SanityImageAssetResolved; }
>;

export type SanitySongResolved = ResolveReferences<
  SanitySong, { tags?: (SanityTag | null)[]; }
>;

// 一覧の項目。本文の代わりに、抜粋と文字数に要る原文の先頭と長さを持つ（曲は description が本文）
export type SanityBlogPostSummaryResolved = Omit<SanityBlogPostResolved, "body"> & { digestSource: DigestSource };
export type SanitySongSummaryResolved = Omit<SanitySongResolved, "description" | "lyrics"> & { digestSource: DigestSource };

export type SanityPostListResolved = ResolveReferences<
  SanityPostList,
  {
    posts?: (SanityBlogPostSummaryResolved | null)[];
    tags?: (SanityTag | null)[];
  }
>;

export type SanityMusicAlbumResolved = ResolveReferences<
  SanityMusicAlbum,
  {
    tracks?: (SanitySongSummaryResolved | null)[];
    tags?: (SanityTag | null)[];
  }
>;

export type SanityContentSummaryResolved =
  | SanityBlogPostSummaryResolved
  | SanitySongSummaryResolved
  | SanityPostListResolved
  | SanityMusicAlbumResolved;

export type SanityGlobalSettingsResolved = ResolveReferences<
  SanityGlobalSettings,
  {
    avatar: string;
    topLogo?: SanityImageAssetResolved;
    banner: string;
    favicon: string;
    appleTouchIcon: string;
    description: string;
    bio: string;
  }
>;

export type SanityLinkListResolved = ResolveReferences<SanityLinkList, {
  item?: (SanityLinkItem | null)[];
}>;
