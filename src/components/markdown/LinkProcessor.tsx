import Link from "@/components/Link";
import EmbedCard from "./EmbedCard";
import TweetEmbed from "./TweetEmbed";
import { YouTubePlayer } from "./YoutubePlayer";
import { ORIGIN } from "@/lib/config";
import { sitePathOf } from "@/lib/site/href";

export function isYouTube(url: string) {
  try {
    const u = new URL(url);
    return u.hostname === "www.youtube.com" || u.hostname === "youtu.be";
  } catch {
    return false;
  }
}

export function getYouTubeId(url: string) {
  try {
    const u = new URL(url);
    if (u.hostname === "www.youtube.com") return u.searchParams.get("v");
    if (u.hostname === "youtu.be") return u.pathname.split("/")[1];
    else {
      return null;
    }
  } catch {
    return null;
  }
}

function isTwitter(url: string) {
  try {
    const u = new URL(url);
    return u.hostname === "twitter.com" || u.hostname === "x.com";
  } catch {
    return false;
  }
}

export default function LinkProcessor({ href, children }: { href: string, children: React.ReactNode }) {
  let url = null;
  try {
    // 絶対 URL と / で始まるパスだけをカードにする
    url = href.startsWith("/") ? new URL(href, ORIGIN) : new URL(href);
  } catch {
    return <Link href={href}>{children}</Link>;
  }
  // サイト内のカードはパスで扱い、クライアント側の遷移にする
  const sitePath = sitePathOf(url.href, ORIGIN);
  if (sitePath !== null) {
    return <EmbedCard url={sitePath} />;
  }
  if (url.searchParams.get("embed") != null) {
    if (isYouTube(url.href)) {
      const vid = getYouTubeId(url.href) || "";
      return <YouTubePlayer vid={vid} />;
    }
    if (isTwitter(url.href)) {
      return <TweetEmbed url={url.href.split("?")[0]} />;
    }
  }
  return <EmbedCard url={url.href} />;
}