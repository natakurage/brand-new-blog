import type { ContentKind } from "@/lib/model/types";

export const kindLabels: Record<ContentKind, string> = {
  article: "記事",
  song: "曲",
  postList: "リスト",
  album: "アルバム",
};

export const metaLabels = {
  length: "Length",
  readingTime: "Reading Time",
  published: "Published",
  updated: "Updated",
  built: "Built",
} as const;

export const kindsLabel =(kinds: readonly ContentKind[]): string => kinds.map((kind) => kindLabels[kind]).join("・");
