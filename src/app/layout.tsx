import { NavBar } from "@/components/layout/NavBar";
import "./globals.css";
import { Footer } from "@/components/layout/Footer";
import { repositories } from "@/lib/data/repositories";
import NextTopLoader from "nextjs-toploader";
import { ThemeProvider } from "next-themes";
import { isPreview } from "@/lib/data/preview";
import PreviewWarning from "@/components/layout/PreviewWarning";
import SideBar from "@/components/layout/SideBar";
import { ORIGIN } from "@/lib/config";
import { siteAlternateTypes, siteOpenGraph } from "@/lib/site/metadata";
import { PreviewTools } from "@/lib/data/source";

export async function generateMetadata() {
  const data = await repositories.siteSettings.get();
  return {
    description: data.description,
    metadataBase: new URL(ORIGIN),
    icons: {
      icon: data.favicon,
      apple: data.appleTouchIcon
    },
    alternates: { types: siteAlternateTypes },
    openGraph: siteOpenGraph(data)
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const preview = await isPreview();
  const isDevelopment = process.env.NODE_ENV === "development";
  const data = await repositories.siteSettings.get();
  return (
    <html lang="ja" suppressHydrationWarning>
      <body>
        <ThemeProvider>
          <NextTopLoader
            color="var(--color-primary)"
          />
          <NavBar
            topLogo={data.topLogo}
            siteName={data.siteName}
            useSidebar={data.useSidebar}
            navbarPages={data.navbarPages}
            isDevelopment={isDevelopment}
          />
          <div className="flex justify-center gap-10 md:mx-4 my-8">
            <div className="max-w-2xl p-3 w-full">
              {preview && <PreviewWarning />}
              <main>{children}</main>
              {preview && <PreviewTools />}
            </div>
            { data.useSidebar && <SideBar pages={data.navbarPages} /> }
          </div>
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}
