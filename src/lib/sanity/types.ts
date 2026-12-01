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

export type ResolveReferences<T, R extends { [K in keyof T]?: unknown }> = Omit<T, keyof R> & R;

export type SanityBlogPostResolved = ResolveReferences<
  SanityBlogPost, { tags?: (SanityTag | null)[], image?: string; }
>;

export type SanitySongResolved = ResolveReferences<
  SanitySong, { tags?: (SanityTag | null)[]; }
>;

export type SanityPostListResolved = ResolveReferences<
  SanityPostList,
  {
    posts?: (SanityBlogPostResolved | null)[];
    tags?: (SanityTag | null)[];
  }
>;

export type SanityMusicAlbumResolved = ResolveReferences<
  SanityMusicAlbum,
  {
    tracks?: (SanitySongResolved | null)[];
    tags?: (SanityTag | null)[];
  }
>;

export type SanityGlobalSettingsResolved = ResolveReferences<
  SanityGlobalSettings,
  {
    avatar: string;
    topLogo: string;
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
