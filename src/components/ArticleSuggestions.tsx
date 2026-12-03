import type { ArticleMeta, ArticleSummary } from "@/lib/model/types";
import { repositories } from "@/lib/data/repositories";
import ListItem from "./ListItem";

// 記事ページの下に並べる、ほかの記事。置かれたときだけ取得するので、表示しない設定なら問い合わせも起きない

const firstSix = { page: 1, size: 6 };

function Suggestions({ title, posts }: { title: string; posts: ArticleSummary[] }) {
  if (posts.length === 0) {
    return null;
  }
  return (
    <section>
      <h2 className="text-2xl font-bold">{title}</h2>
      <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {posts.map((post) => (
          <li key={post.slug}>
            <ListItem item={post} showDate={true} showLength={true} headingLevel={3} />
          </li>
        ))}
      </ul>
    </section>
  );
}

export async function RelatedArticles({ post }: { post: ArticleMeta }) {
  return <Suggestions title="関連記事" posts={await repositories.article.related(post, firstSix.size)} />;
}

export async function NewArticles({ post }: { post: ArticleMeta }) {
  const { items } = await repositories.article.list({ page: firstSix, exclude: [post.slug] });
  return <Suggestions title="新着記事" posts={items} />;
}

export async function RecommendedArticles({ post, slugs }: { post: ArticleMeta; slugs: string[] }) {
  const { items } = await repositories.article.list({ page: firstSix, slugs, exclude: [post.slug] });
  return <Suggestions title="おすすめ記事" posts={items} />;
}
