import type { Repositories } from "@/lib/model/repository";
import type { ClientFor } from "../fetchOptions";
import { createSanityArticleRepository } from "./article";
import { createSanitySongRepository } from "./song";
import { createSanityPostListRepository } from "./postList";
import { createSanityAlbumRepository } from "./album";
import { createSanityTagRepository } from "./tag";
import { createSanitySearchRepository } from "./search";
import { createSanitySiteSettingsRepository } from "./siteSettings";
import { createSanityImageRepository } from "../images";

export const createSanityRepositories = (clientFor: ClientFor): Repositories => ({
  article: createSanityArticleRepository(clientFor),
  song: createSanitySongRepository(clientFor),
  postList: createSanityPostListRepository(clientFor),
  album: createSanityAlbumRepository(clientFor),
  tag: createSanityTagRepository(clientFor),
  search: createSanitySearchRepository(clientFor),
  images: createSanityImageRepository(),
  siteSettings: createSanitySiteSettingsRepository(clientFor),
});
