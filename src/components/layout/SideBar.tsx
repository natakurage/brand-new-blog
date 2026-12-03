import Link from "@/components/Link";
import SearchBar from "@/components/search/SearchBar";
import { MdRssFeed } from "react-icons/md";
import { LinkItem } from "@/lib/model/types";
import { rssPath } from "@/lib/site/href";

export default function SideBar({ pages }: { pages?: LinkItem[] }) {
  return (
    <nav aria-label="メニュー" className="hidden md:block max-w-72">
      <ul className="menu p-3 overflow-y-auto w-full bg-base-100 text-base-content">
      {
          pages?.map(({ name, href }) => (
            <li key={`${name} ${href}`}>
              <Link href={href}>{name}</Link>
            </li>
          ))
        }
        <li><SearchBar /></li>
        <li className="flex flex-row">
          <Link href={rssPath} aria-label="RSS フィード">
            <MdRssFeed size={24} />
          </Link>
        </li>
      </ul>
    </nav>
  );
}