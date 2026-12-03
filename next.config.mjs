const pageRewrites = [
    {
        source: "/articles",
        destination: "/articles/page/1"
    },
    {
        source: "/songs",
        destination: "/songs/page/1"
    },
    {
        source: "/lists",
        destination: "/lists/page/1"
    },
    {
        source: "/albums",
        destination: "/albums/page/1"
    },
    {
        source: "/lists/:slug",
        destination: "/lists/:slug/page/1"
    },
    {
        source: "/albums/:slug",
        destination: "/albums/:slug/page/1"
    },
    {
        source: "/tags/:slug",
        destination: "/tags/:slug/page/1"
    },
    {
        source: "/articles/:slug.md",
        destination: "/api/raw/article/:slug/md"
    },
    {
        source: "/articles/:slug.txt",
        destination: "/api/raw/article/:slug/txt"
    },
    {
        source: "/songs/:slug.md",
        destination: "/api/raw/song/:slug/md"
    },
    {
        source: "/songs/:slug.txt",
        destination: "/api/raw/song/:slug/txt"
    }
];

// CSP は付けない。CMS の入力は信頼でき、本文や外部の埋め込みから script が入る経路もないので、防げるものに比べて許可の管理の手間が大きい
const securityHeaders = [
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
    // 開発サーバーは localhost 以外のホスト名からの開発用ファイルの読み込みを止める。スマホなどから開くときのホスト名を、カンマ区切りで書く
    allowedDevOrigins: (process.env.DEV_ALLOWED_ORIGINS ?? "").split(",").map((host) => host.trim()).filter(Boolean),
    cacheComponents: true,
    partialPrefetching: true,
    images: {
        remotePatterns: [
            {
                hostname: "cdn.sanity.io"
            },
            // react-tweet のアイコン・画像（components/markdown/TweetEmbed.tsx）
            {
                hostname: "pbs.twimg.com"
            }
        ]
    },
    async headers() {
        return [{ source: "/:path*", headers: securityHeaders }];
    },
    async redirects() {
        return pageRewrites.map(({ source, destination }) => ({
            source: destination,
            destination: source,
            permanent: true,
        }));
    },
    async rewrites() {
        return pageRewrites;
    }
};

export default nextConfig;
