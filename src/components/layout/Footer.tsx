import Link from "@/components/Link";
import { repositories } from "@/lib/data/repositories";
import { FaXTwitter, FaGithub, FaBluesky, FaYoutube, FaKey, FaLink } from "react-icons/fa6";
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
    <Link
      href={href}
      aria-label={site}
    >
      {icons.get(site) ?? <FaLink size={24} />}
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
      <div>
        <div className="flex flex-wrap gap-4">
          <AvatarIcon
            donate={data.donate}
            donateURL={data.donateUrl}
            avatar={data.avatar}
            size={80}
          />
          <div className="max-w-md">
            <div className="font-bold">{data.author}</div>
            <p>{data.bio}</p>
          </div>
        </div>
        <p className="justify-self-center text-center">
          Copyright © {year} {data.copyright}
        </p>
      </div>
      <nav aria-labelledby="footer-pages">
        <h2 id="footer-pages" className="footer-title">Pages</h2>
        {
          data.footerPages.map(({ name, href }) => (
            <Link key={`${name} ${href}`} href={href} className="link link-hover">
              {name}
            </Link>
          ))
        }
      </nav>
      <nav aria-labelledby="footer-social">
        <h2 id="footer-social" className="footer-title">Social</h2>
        <div className="flex flex-wrap justify-center gap-4">
          {
            data.socials.map(({ name, href }) => (
              <SocialIcon key={`${name} ${href}`} site={name} href={href} />
            ))
          }
        </div>
      </nav>
    </footer>
  );
}