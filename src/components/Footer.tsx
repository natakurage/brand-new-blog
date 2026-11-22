import { repositories } from "@/lib/data/repositories";
import Link from "next/link";
import SiteLink from "./SiteLink";
import { FaXTwitter, FaGithub, FaBluesky, FaYoutube, FaKey } from "react-icons/fa6";
import { IoIosGlobe } from "react-icons/io";
import AvatarIcon from "./AvatarIcon";
import { GiOstrich } from "react-icons/gi";
import { CALENDAR } from "@/lib/config";
import { cacheLife } from "next/cache";

function SocialIcon({ site, href }: { site: string; href: string }) {
  const icons = new Map([
    ["Website", <IoIosGlobe key={"Website"} size={24} />],
    ["Twitter", <FaXTwitter key={"Twitter"} size={24} />],
    ["GitHub", <FaGithub key={"GitHub"} size={24} />],
    ["Bluesky", <FaBluesky key={"Bluesky"} size={24} />],
    ["YouTube", <FaYoutube key={"YouTube"} size={24} />],
    ["Keyoxide", <FaKey key={"Keyoxide"} size={24} />],
    ["Nostr (njump.me)", <GiOstrich key={"Nostr"} size={24} />],
  ]);
  return (
    icons.has(site) && <Link
      href={href}
      aria-label={site}
      target="_blank"
      rel="noopener noreferrer"
    >
      {icons.get(site)}
    </Link>
  );
}

async function currentYear() {
  "use cache";
  cacheLife("days");
  return CALENDAR.year(new Date());
}

export async function Footer() {
  const [data, year] = await Promise.all([repositories.siteSettings.get(), currentYear()]);
  return (
    <footer className="footer md:footer-horizontal bg-neutral text-neutral-content p-10">
      <aside>
        <div className="flex flex-wrap gap-4">
          <AvatarIcon
            donate={data.donate}
            donateURL={data.donateUrl}
            avatar={data.avatar}
            className="w-20"
          />
          <div className="max-w-md">
            <div className="font-bold">{data.author}</div>
            <p>{data.bio}</p>
          </div>
        </div>
        <p className="justify-self-center text-center">
          Copyright © {year} {data.copyright}
        </p>
      </aside>
      <nav>
        <h6 className="footer-title">Pages</h6>
        {
          data.footerPages.map(({ name, href }) => (
            <SiteLink key={name} href={href} className="link link-hover">
              {name}
            </SiteLink>
          ))
        }
      </nav>
      <nav>
        <h6 className="footer-title">Social</h6>
        <div className="flex flex-wrap justify-center gap-4">
          {
            data.socials.map(({ name, href }) => (
              <SocialIcon key={name} site={name} href={href} />
            ))
          }
        </div>
      </nav>
    </footer>
  );
}