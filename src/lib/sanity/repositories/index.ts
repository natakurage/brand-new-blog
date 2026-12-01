import type { Repositories } from "@/lib/model/repository";
import type { ClientFor } from "../fetchOptions";
import { createSanityArticleRepository } from "./article";
import { createSanitySongRepository } from "./song";
import { createSanityPostListRepository } from "./postList";
import { createSanityAlbumRepository } from "./album";
import { createSanityTagRepository } from "./tag";
import { createSanitySiteSettingsRepository } from "./siteSettings";

export const createSanityRepositories = (clientFor: ClientFor): Repositories => ({
  article: createSanityArticleRepository(clientFor),
  song: createSanitySongRepository(clientFor),
  postList: createSanityPostListRepository(clientFor),
  album: createSanityAlbumRepository(clientFor),
  tag: createSanityTagRepository(clientFor),
  siteSettings: createSanitySiteSettingsRepository(clientFor),
});
