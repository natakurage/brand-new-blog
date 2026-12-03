import Link from "@/components/Link";
import { parseParams, SlugParams } from "@/lib/site/params";
import { notFound } from "next/navigation";
import { BlogPost, isReadableVertically } from "@/lib/model/types";
import VerticalViewer from "@/components/work/VerticalViewer";
import VerticalListNavigator from "@/components/work/VerticalListNavigator";
import { getShareInfo } from "@/lib/site/share";
import { repositories } from "@/lib/data/repositories";
import { isPreview } from "@/lib/data/preview";
import { Suspense } from "react";
import type { WithContext, BlogPosting } from "schema-dts";
import { NewArticles, RecommendedArticles, RelatedArticles } from "@/components/list/ArticleSuggestions";
import ListNavigator from "@/components/work/ListNavigator";
import { navigationsFor } from "@/lib/site/navigation";
import ShareButtons from "@/components/work/ShareButtons";
import ArticleBody from "@/components/markdown/ArticleBody";
import FloatingToc from "@/components/work/FloatingToc";
import HeaderTime from "@/components/work/HeaderTime";
import TagList from "@/components/work/TagList";
import HeaderAuthor from "@/components/work/HeaderAuthor";
import Credit from "@/components/work/Credit";
import ContentWarning from "@/components/work/ContentWarning";
import StructuredData from "@/components/StructuredData";
import { licenseUrl } from "@/lib/model/license";
import Image from "next/image";
import { CALENDAR, ORIGIN } from "@/lib/config";
import { contentImageSizes } from "@/lib/site/imageSizes";
import { pageMetadata, rawAlternates } from "@/lib/site/metadata";
import { absoluteUrlOf, hrefOf, ogImageHref, rawHref } from "@/lib/site/href";
import { describe } from "@/lib/model/excerpt";

export const ensureStatic = "navigation";
export const instant = false;

const BODY_ID = "article-body";

export async function generateMetadata(props: PageProps<"/articles/[slug]">) {
  const params = parseParams(SlugParams, await props.params);
  const data = await repositories.siteSettings.get();
  const { slug } = params;
  const post = await repositories.article.findBySlug(slug);
  if (!post) {
    notFound();
  }
  const title = post.title + " - " + data.siteName;
  const description = describe(post) || data.description;
  const metadata = pageMetadata(data, hrefOf(post), {
    type: "article",
    title: title,
    description: description,
    publishedTime: post.createdAt.toISOString(),
    modifiedTime: post.updatedAt.toISOString(),
    // OGP の article:author はプロフィールの URL。なければ名前で代える
    authors: [data.authorUrl || data.author],
    tags: post.tags.map((tag) => tag.name),
  });
  return {
    ...metadata,
    title: (await isPreview() ? "(プレビュー)" : "") + title,
    description: description,
    alternates: {
      ...metadata.alternates,
      types: { ...metadata.alternates.types, ...rawAlternates(post) },
    },
  };
}

export async function generateStaticParams() {
  const slugs = await repositories.article.allSlugs();
  return slugs.map((slug) => ({ slug }));
}

async function JsonLD({ post }: { post: BlogPost }) {
  const data = await repositories.siteSettings.get();
  const jsonLd: WithContext<BlogPosting> = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: describe(post),
    url: absoluteUrlOf(post, ORIGIN),
    datePublished: post.createdAt.toISOString(),
    dateModified: post.updatedAt.toISOString(),
    image: [new URL(ogImageHref(post), ORIGIN).href],
    author: [
      {
        "@type": "Person",
        name: data.author,
        url: data.authorUrl || undefined,
        image: data.avatar
      }
    ],
    license: licenseUrl(post.license),
  };

  return (
    <StructuredData data={jsonLd} />
  );
}

export default async function ArticlePage(props: PageProps<"/articles/[slug]">) {
  const params = parseParams(SlugParams, await props.params);
  const data = await repositories.siteSettings.get();
  const { slug } = params;
  const post = await repositories.article.findBySlug(slug);
  if (!post) {
    notFound();
  }

  const navigations = await navigationsFor(post.slug, repositories.postList);

  const shareInfo = getShareInfo(post, data.siteName, ORIGIN);

  const contentWarnings = post.tags.map((tag) => tag.contentWarning).filter((cw): cw is string => !!cw);

  const verticalReadable = isReadableVertically(post);

  return (
    <>
      <JsonLD post={post} />
      <div className="space-y-5">
        {
          contentWarnings.map((warningContent, index) => (
            <ContentWarning key={index} warningContent={warningContent} />
          ))
        }
        <article className="relative">
          <FloatingToc bodyId={BODY_ID} />
          {
            post.mainImage && (
              <Image
                src={post.mainImage.url}
                alt=""
                width={post.mainImage.width}
                height={post.mainImage.height}
                sizes={contentImageSizes}
                loading="eager"
                fetchPriority="high"
                className="w-full h-auto mb-20"
              />
            )
          }
          <header className="space-y-5">
            <h1 className="text-4xl font-bold">{post.title}</h1>
            {post.description && <p className="text-sm">{post.description}</p>}
            <TagList tags={post.tags} />
            <div className="text-sm flex flex-wrap">
              <HeaderAuthor author={data.author} avatar={data.avatar} donate={data.donate} donateURL={data.donateUrl} className="me-auto" />
              <HeaderTime item={post} updatedAt={post.updatedAt} className="ms-auto" />
            </div>
          </header>
          {
            verticalReadable
              ? (
                <VerticalViewer
                  title={post.title}
                  toolbar={<VerticalListNavigator navigations={navigations} placement="toolbar" />}
                  end={<VerticalListNavigator navigations={navigations} placement="end" />}
                >
                  <ArticleBody id={BODY_ID} content={post.content} verticalReadable className="my-12 sm:my-24" />
                </VerticalViewer>
              )
              : <ArticleBody id={BODY_ID} content={post.content} className="my-12 sm:my-24" />
          }
          <footer className="space-y-5">
            <Suspense>
              <ListNavigator navigations={navigations} />
            </Suspense>
            <ShareButtons shareText={shareInfo.text} shareUrl={shareInfo.url} fullTextHref={rawHref(post, "md")} />
            <Credit
              title={post.title}
              author={data.author}
              url={shareInfo.url}
              year={CALENDAR.year(post.createdAt)}
              workType="記事"
              license={post.license}
            />
            <section className="border border-base-content border-dashed rounded p-3 space-y-2">
              <h2 className="text-2xl font-bold">別の形式</h2>
              <Link href={rawHref(post, "md")} target="_blank" rel="noopener noreferrer" className="text-sm text-primary-text hover:underline">
                Markdown版
              </Link>
              <Link href={rawHref(post, "txt")} target="_blank" rel="noopener noreferrer" className="text-sm text-primary-text hover:underline ms-4">
                プレーンテキスト版
              </Link>
            </section>
          </footer>
        </article>
        {/* 3つとも出ないときは、空のまとまりを残さない */}
        <aside className="space-y-4 not-has-[section]:hidden" aria-label="こちらもおすすめ">
          {data.showRelatedPosts && <RelatedArticles post={post} />}
          {data.showNewPosts && <NewArticles post={post} />}
          {data.recommendedPosts.length > 0 && <RecommendedArticles post={post} slugs={data.recommendedPosts} />}
        </aside>
      </div>
    </>
  );
}