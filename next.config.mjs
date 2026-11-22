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

/** @type {import('next').NextConfig} */
const nextConfig = {
    cacheComponents: true,
    partialPrefetching: true,
    images: {
        remotePatterns: [
            {
                hostname: "cdn.sanity.io"
            },
            // react-tweet のアイコン・画像（components/TweetEmbed.tsx）
            {
                hostname: "pbs.twimg.com"
            }
        ]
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
