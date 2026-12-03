import Link from "@/components/Link";
import { parseParams, SlugParams } from "@/lib/site/params";
import { notFound } from "next/navigation";
import Markdown from "react-markdown";
import MarkdownLink from "@/components/markdown/MarkdownLink";
import { MdMusicNote, MdDownload } from "react-icons/md";
import StructuredData from "@/components/StructuredData";
import { Song } from "@/lib/model/types";
import { getShareInfo } from "@/lib/site/share";
import { lyricsMarkdown } from "@/lib/site/rawText";
import { repositories } from "@/lib/data/repositories";
import { isPreview } from "@/lib/data/preview";
import { YouTubePlayer } from "@/components/markdown/YoutubePlayer";
import { Suspense } from "react";
import ListNavigator from "@/components/work/ListNavigator";
import { navigationsFor, placementsFor } from "@/lib/site/navigation";
import { FaExternalLinkAlt, FaFileSignature } from "react-icons/fa";
import ShareButtons from "@/components/work/ShareButtons";
import { getYouTubeId, isYouTube } from "@/components/markdown/LinkProcessor";
import ArticleBody from "@/components/markdown/ArticleBody";
import FloatingToc from "@/components/work/FloatingToc";
import HLSAudioPlayer from "@/components/work/HLSAudioPlayer";
import HeaderTime from "@/components/work/HeaderTime";
import TagList from "@/components/work/TagList";
import Credit from "@/components/work/Credit";
import type { MusicRecording, WithContext } from "schema-dts";
import { licenseUrl } from "@/lib/model/license";
import { CALENDAR, ORIGIN } from "@/lib/config";
import { pageMetadata, rawAlternates } from "@/lib/site/metadata";
import { absoluteUrlOf, hrefOf, rawHref } from "@/lib/site/href";
import { describe } from "@/lib/model/excerpt";

export const ensureStatic = "navigation";
export const instant = false;

const BODY_ID = "song-body";
const STREAM_HEADING_ID = "song-stream";

export async function generateMetadata(props: PageProps<"/songs/[slug]">) {
  const params = parseParams(SlugParams, await props.params);
  const data = await repositories.siteSettings.get();
  const { slug } = params;
  const song = await repositories.song.findBySlug(slug);
  if (!song) {
    notFound();
  }
  const title = song.title + " - " + data.siteName;
  const description = describe(song) || data.description;
  const albums = await placementsFor(song.slug, repositories.album);
  const metadata = pageMetadata(data, hrefOf(song), {
    type: "music.song",
    title: title,
    description: description,
    // OGP の music:musician はプロフィールの URL で、アーティストの URL は持っていないので省く
    albums: albums.map(({ collection, index }) => ({ url: absoluteUrlOf(collection, ORIGIN), track: index + 1 })),
  });
  return {
    ...metadata,
    title: (await isPreview() ? "(プレビュー)" : "") + title,
    description: description,
    alternates: { ...metadata.alternates, types: { ...metadata.alternates.types, ...rawAlternates(song) } },
  };
}

function separate_urls(urls: string[]) {
  const youtube_url = urls.find((url) => isYouTube(url));
  const mp3_url = urls.find((url) => url.endsWith(".mp3"));
  const flac_url = urls.find((url) => url.endsWith(".flac"));
  const mp3_sig_url = urls.find((url) => url.endsWith(".mp3.sig"));
  const flac_sig_url = urls.find((url) => url.endsWith(".flac.sig"));

  const other_urls = urls.filter((url) => ![
    youtube_url, mp3_url, flac_url, mp3_sig_url, flac_sig_url
  ].includes(url));

  return { youtube_url, mp3_url, flac_url, mp3_sig_url, flac_sig_url, other_urls };
}

function DownloadLinkTable({ urls }: { urls: string[] }) {
  const { mp3_url, flac_url, mp3_sig_url, flac_sig_url } = separate_urls(urls);

  const formats = [
    {
      "name": "MP3 (192kbps, 44100 Hz)",
      "url": mp3_url,
      "sig_url": mp3_sig_url
    },
    {
      "name": "FLAC (24 bit, 44100 Hz)",
      "url": flac_url,
      "sig_url": flac_sig_url
    }
  ].flatMap(({ url, ...format }) => url ? [{ ...format, url }] : []);

  return (
    <table className="table w-full text-center bg-base-100 text-base-content rounded-box border border-base-content/20">
      <thead>
        <tr>
          <th>Format</th>
          <th><MdDownload className="inline align-middle" />Download</th>
          <th><FaFileSignature className="inline align-middle" />Signature</th>
        </tr>
      </thead>
      <tbody>
      {
        formats.map(format => (
          <tr key={format.name}>
            <td className="text-lg font-bold">
              {format.name}
            </td>
            <td className="p-0">
              <Link href={format.url} aria-label={`${format.name} をダウンロード`} className="btn btn-accent w-full">
                <MdDownload size={32} />
              </Link>
            </td>
            <td>
            {
              format.sig_url ? <>[<Link href={format.sig_url} className="text-sm text-primary-text">
                Signature
              </Link>]</> : "Missing"
            }
            </td>
          </tr>
        ))
      }
      </tbody>
    </table>
  );
}

export async function generateStaticParams() {
  const slugs = await repositories.song.allSlugs();
  return slugs.map((slug) => ({ slug }));
}

function JsonLD({ song }: { song: Song }) {
  const jsonLd: WithContext<MusicRecording> = {
    "@context": "https://schema.org",
    "@type": "MusicRecording",
    name: song.title,
    description: describe(song),
    url: absoluteUrlOf(song, ORIGIN),
    datePublished: song.releaseDate,
    byArtist: song.artist.map((artist) => ({
      "@type": "MusicGroup",
      name: artist
    })),
    license: licenseUrl(song.license),
  };

  return (
    <StructuredData data={jsonLd} />
  );
}

export default async function SongPage(props: PageProps<"/songs/[slug]">) {
  const params = parseParams(SlugParams, await props.params);
  const { slug } = params;
  const [data, song, navigations] = await Promise.all([
    repositories.siteSettings.get(),
    repositories.song.findBySlug(slug),
    navigationsFor(slug, repositories.album),
  ]);
  if (!song) {
    notFound();
  }

  const { youtube_url, mp3_url, flac_url, other_urls } = separate_urls(song.url);
  const artists = song.artist.join(", ");
  const downloadable = !!(mp3_url || flac_url);

  const lyrics = song.lyrics && lyricsMarkdown(song.lyrics);

  const shareInfo = getShareInfo(song, data.siteName, ORIGIN);


  return (
    <>
      <JsonLD song={song} />
      <div className="space-y-5">
        <article className="relative space-y-5">
          <FloatingToc bodyId={BODY_ID} />
          <header className="space-y-5">
            <h1 className="text-4xl font-bold">{song.title}</h1>
            {artists && <div>by {artists}</div>}
            <TagList tags={song.tags} />
            <div className="text-sm flex flex-wrap">
              <HeaderTime item={song} className="ms-auto" />
            </div>
          </header>
          { youtube_url && <YouTubePlayer vid={getYouTubeId(youtube_url) || ""} /> }
          {
            other_urls.length > 0 && <ul>
              {
                other_urls.map((url) => (
                  <li key={url} className="text-sm text-primary-text flex flex-row">
                    <FaExternalLinkAlt />
                    <Link href={url}>
                      {url}
                    </Link>
                  </li>
                ))
              }
            </ul>
          }
          {
            song.streamUrl && <section className="space-y-2">
              <h2 id={STREAM_HEADING_ID} className="text-2xl font-bold"><MdMusicNote className="my-auto inline" />ここで全部聴く</h2>
              <HLSAudioPlayer
                url={song.streamUrl}
                labelledBy={STREAM_HEADING_ID}
                unsupportedNotice={`このブラウザでは、ここで再生できません。${downloadable ? "下の Download から聴けます。" : ""}`}
              />
            </section>
          }
          {
            downloadable && <section className="space-y-2">
              <h2 className="text-2xl font-bold">
                <MdDownload className="inline align-middle" />
                Download
              </h2>
              <DownloadLinkTable urls={song.url} />
            </section>
          }
          <ArticleBody id={BODY_ID} content={song.content} />
          {
            song.credit.length > 0 && <ul className="text-right">
              {
                song.credit.map((credit, index) => (
                  <li key={index}>{credit}</li>
                ))
              }
            </ul>
          }
          {
            song.lyrics && <section className="space-y-2">
              <h2 className="text-2xl font-bold">Lyrics</h2>
                <div className="prose wrap-break-word">
                  <Markdown components={{ a: MarkdownLink }}>
                    {lyrics}
                  </Markdown>
                </div>
            </section>
          }
          <footer className="space-y-5">
            <Suspense>
              <ListNavigator navigations={navigations} />
            </Suspense>
            <ShareButtons shareText={shareInfo.text} shareUrl={shareInfo.url} fullTextHref={rawHref(song, "md")} />
            <Credit
              workType="曲"
              title={song.title}
              artists={song.artist}
              url={shareInfo.url}
              year={CALENDAR.year(song.createdAt)}
              additionalInfo={song.credit}
              license={song.license}
            />
          </footer>
        </article>
      </div>
    </>
  );
}