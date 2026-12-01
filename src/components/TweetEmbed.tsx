import { Suspense } from "react";
import Image from "next/image";
import {
  enrichTweet,
  QuotedTweetBody,
  QuotedTweetContainer,
  QuotedTweetHeader,
  TweetActions,
  TweetBody,
  TweetContainer,
  TweetHeader,
  TweetInfo,
  TweetInReplyTo,
  TweetMedia,
  TweetReplies,
  TweetSkeleton,
  type EnrichedQuotedTweet,
  type TwitterComponents,
} from "react-tweet";
import type { Tweet } from "react-tweet/api";
import { fetchTweet, tweetIdOf } from "@/lib/embed/tweet";
import { LinkOnlyCard } from "./EmbedCard";
import { contentImageSizes } from "@/lib/site/imageSizes";

// 画像を自サイトの画像最適化を通して配り、閲覧者のブラウザが X に通信しないようにする
const components: TwitterComponents = {
  AvatarImg: ({ alt, ...props }) => <Image alt={alt} {...props} />,
  MediaImg: ({ alt, ...props }) => <Image alt={alt} {...props} fill sizes={contentImageSizes} />,
};

export default function TweetEmbed({ url }: { url: string }) {
  return (
    <Suspense fallback={<TweetSkeleton />}>
      <TweetEmbedInner url={url} />
    </Suspense>
  );
}

async function TweetEmbedInner({ url }: { url: string }) {
  const id = tweetIdOf(url);
  if (!id) {
    return <LinkOnlyCard url={url} />;
  }
  const result = await fetchTweet(id);
  switch (result.status) {
    case "found":
      return <SiteTweet tweet={result.tweet} />;
    case "notFound":
      return <LinkOnlyCard url={url} notice="ツイートが見つかりません" />;
    case "unavailable":
      return <LinkOnlyCard url={url} />;
    default:
      return result satisfies never;
  }
}

// react-tweet の EmbeddedTweet と同じ組み立て。EmbeddedTweet は引用ツイートの画像に components を渡さないので、自前で組む（react-tweet 3.3.1）
function SiteTweet({ tweet: raw }: { tweet: Tweet }) {
  const tweet = enrichTweet(raw);
  return (
    <TweetContainer>
      <TweetHeader tweet={tweet} components={components} />
      {tweet.in_reply_to_status_id_str && <TweetInReplyTo tweet={tweet} />}
      <TweetBody tweet={tweet} />
      {tweet.mediaDetails?.length ? <TweetMedia tweet={tweet} components={components} /> : null}
      {tweet.quoted_tweet && <SiteQuotedTweet tweet={tweet.quoted_tweet} />}
      <TweetInfo tweet={tweet} />
      <TweetActions tweet={tweet} />
      <TweetReplies tweet={tweet} />
    </TweetContainer>
  );
}

function SiteQuotedTweet({ tweet }: { tweet: EnrichedQuotedTweet }) {
  return (
    <QuotedTweetContainer tweet={tweet}>
      <QuotedTweetHeader tweet={tweet} components={components} />
      <QuotedTweetBody tweet={tweet} />
      {tweet.mediaDetails?.length ? <TweetMedia quoted tweet={tweet} components={components} /> : null}
    </QuotedTweetContainer>
  );
}
