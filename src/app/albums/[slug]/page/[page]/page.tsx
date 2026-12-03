import { cache } from "react";
import { parseParams, SlugPageParams } from "@/lib/site/params";
import { Album } from "@/lib/model/types";
import { repositories } from "@/lib/data/repositories";
import { notFound } from "next/navigation";
import ItemList from "@/components/list/ItemList";
import StructuredData from "@/components/StructuredData";
import type { MusicAlbum, WithContext } from "schema-dts";
import { licenseUrl } from "@/lib/model/license";
import { CALENDAR, ORIGIN } from "@/lib/config";
import Credit from "@/components/work/Credit";
import { absoluteUrlOf, hrefOf, ogImageHref, pageHref } from "@/lib/site/href";
import BuiltAt from "@/components/work/BuiltAt";
import { hasPage, pageOf } from "@/lib/site/pagination";
import { pageMetadata } from "@/lib/site/metadata";
import { describe } from "@/lib/model/excerpt";

export const ensureStatic = "navigation";
export const instant = false;

const getAlbum = cache((slug: string) => (
  repositories.album.findBySlug(slug)
));

export async function generateMetadata(props: PageProps<"/albums/[slug]/page/[page]">) {
  const params = parseParams(SlugPageParams, await props.params);
  const data = await repositories.siteSettings.get();
  const { slug } = params;
  const album = await getAlbum(slug);
  if (!album) { 
    notFound();
  }
  const title = `アルバム “${album.title}” - ${data.siteName}` + (params.page === 1 ? "" : `: Page ${params.page}`);
  const description = describe(album) || data.description;
  return {
    title,
    description,
    ...pageMetadata(data, pageHref(hrefOf(album), params.page), {
      type: "music.album",
      description,
      // OGP の music:musician はプロフィールの URL で、アーティストの URL は持っていないので省く
      songs: album.items.map((song, index) => ({ url: absoluteUrlOf(song, ORIGIN), track: index + 1 })),
      releaseDate: album.releaseDate,
    }),
  };
}

export async function generateStaticParams() {
  const slugs = await repositories.album.allSlugs();
  return slugs.map((slug) => ({ slug, page: "1" }));
}

function JsonLD({ album }: { album: Album }) {
  const jsonLd: WithContext<MusicAlbum> = {
    "@context": "https://schema.org",
    "@type": "MusicAlbum",
    name: album.title,
    url: absoluteUrlOf(album, ORIGIN),
    image: new URL(ogImageHref(album), ORIGIN).href,
    byArtist: album.artist.map((artist) => ({
      "@type": "MusicGroup",
      name: artist
    })),
    description: album.description,
    datePublished: album.releaseDate,
    numTracks: album.items.length,
    track: album.items.map((song) => ({
      "@type": "MusicRecording",
      name: song.title,
      url: absoluteUrlOf(song, ORIGIN),
    })),
    license: licenseUrl(album.license),
  };

  return (
    <StructuredData data={jsonLd} />
  );
}

export default async function AlbumPage(props: PageProps<"/albums/[slug]/page/[page]">) {
  const params = parseParams(SlugPageParams, await props.params);
  const data = await repositories.siteSettings.get();
  const { slug, page } = params;
  const pageNum = page;
  const album = await getAlbum(slug);
  if (!album) { 
    notFound();
  }
  const request = { page: pageNum, size: data.itemsPerPage };
  const { items: songs, total } = pageOf(album.items, request);
  if (!hasPage(total, request)) {
    notFound();
  }
  const artists = album.artist.join(", ");
  return (
    <>
      <JsonLD album={album} />
      <div className="space-y-4">
        <h1 className="text-3xl font-bold">アルバム &ldquo;{album.title}&rdquo;</h1>
        {artists && <div>{artists}</div>}
        {album.description && <p className="text-sm">{album.description}</p>}
        <div className="flex justify-end text-sm text-base-content/70">
          <BuiltAt kind={album.kind} slug={album.slug} />
        </div>
        <ItemList
          hrefFor={(n) => pageHref(hrefOf(album), n)}
          items={songs}
          total={total}
          page={pageNum}
          limit={data.itemsPerPage}
          context={album}
          allItems={album.items}
          showDate={false}
          emptyMessage="このアルバムにはまだ曲がありません。"
        />
        <Credit
          workType="アルバム"
          title={album.title}
          artists={album.artist}
          url={absoluteUrlOf(album, ORIGIN)}
          year={CALENDAR.year(album.createdAt)}
          additionalInfo={album.credit}
          license={album.license}
        />
      </div>
    </>
  );
}