"use client";

import Link from "@/components/Link";
import { GiHamburgerMenu } from "react-icons/gi";
import SearchBar from "@/components/search/SearchBar";
import { useState } from "react";
import { MdCheck, MdComputer, MdDarkMode, MdLightMode, MdRssFeed } from "react-icons/md";
import Image from "next/image";
import { useTheme } from "next-themes";
import { useMounted } from "@/app/hooks/useMounted";
import { rssPath } from "@/lib/site/href";
import type { ImageAsset } from "@/lib/model/types";

const themeLabels = { light: "Light", dark: "Dark", system: "System Default" } as const;
type Theme = keyof typeof themeLabels;

export function NavBar({
  topLogo,
  siteName,
  useSidebar,
  navbarPages,
  isDevelopment
}: {
  topLogo?: ImageAsset;
  siteName: string;
  useSidebar: boolean;
  navbarPages: { name: string; href: string }[];
  isDevelopment: boolean;
}) {
  const [open, setOpen] = useState(false);
  const { theme, setTheme } = useTheme();
  const mounted = useMounted();

  return (
    <header className="navbar sticky top-0 z-50 backdrop-blur-lg">
      <div className="flex-1">
        <Link href="/" className="btn btn-ghost text-xl font-mono">
          {topLogo && (
            <Image src={topLogo.url} alt="" width={topLogo.width} height={topLogo.height} sizes="48px" className="w-12 h-auto" />
          )}
          <span className="sr-only sm:not-sr-only">{siteName}</span>
          {isDevelopment && <span className="badge badge-accent ml-2">DEV MODE</span>}
        </Link>
      </div>
      {
        mounted &&
        <div className="dropdown dropdown-end">
          <div tabIndex={0} role="button" className="btn" aria-label={`テーマを切り替える（今は ${themeLabels[theme as Theme] ?? theme}）`}>
            { theme === "light" && <MdLightMode size={24} /> }
            { theme === "dark" && <MdDarkMode size={24} /> }
            { theme === "system" && <MdComputer size={24} /> }
          </div>
          {/* Safari はボタンを押してもフォーカスしないので、押したときにフォーカスを受けてメニューを開いたままにする。Tab では止めない */}
          <ul tabIndex={-1} className="dropdown-content menu bg-base-100 rounded-box z-1 w-52 p-2 shadow">
            {
              (Object.keys(themeLabels) as Theme[]).map((value) => (
                <li key={value}>
                  <button type="button" aria-current={theme === value || undefined} onClick={() => setTheme(value)}>
                    <MdCheck size={16} className={theme === value ? "" : "invisible"} />
                    {themeLabels[value]}
                  </button>
                </li>
              ))
            }
          </ul>
        </div>
      }
      <div className={"flex-none" + (useSidebar ? " md:hidden" : "")}>
        <div className="drawer drawer-end">
          <input id="my-drawer" type="checkbox" checked={open} onChange={(e) => setOpen(e.target.checked)} className="drawer-toggle" />
          <div className="drawer-content">
            <label htmlFor="my-drawer" className="drawer-button btn btn-square btn-ghost" aria-label="メニューを開く">
              <GiHamburgerMenu size={24} />
            </label>
          </div>
          <div className="drawer-side">
            <label htmlFor="my-drawer" aria-label="メニューを閉じる" className="drawer-overlay"></label>
            <nav aria-label="メニュー" className="h-full">
            <ul className="menu p-4 overflow-y-auto w-80 bg-base-100 text-base-content h-full">
              {
                navbarPages.map(({ name, href }) => (
                  <li key={`${name} ${href}`}>
                    <Link
                      href={href}
                      onClick={() => setOpen(false)}
                    >
                      {name}
                    </Link>
                  </li>
                ))
              }
              <li><SearchBar onSubmit={() => setOpen(false)} /></li>
              <li className="flex flex-row">
                <Link href={rssPath} aria-label="RSS フィード">
                  <MdRssFeed size={24} />
                </Link>
              </li>
            </ul>
            </nav>
          </div>
        </div>
      </div>
    </header>
  );
}