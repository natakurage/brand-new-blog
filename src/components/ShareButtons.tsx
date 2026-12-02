import Link from "@/components/Link";
import { FaBluesky, FaLine, FaXTwitter } from "react-icons/fa6";
import CopyButton from "@/components/CopyButton";
import { SiMisskey, SiHatenabookmark } from "react-icons/si";

interface SocialButton {
  name: string;
  url: URL;
  icon: React.ReactNode;
  className: string;
}

export default async function ShareButtons(
  { shareText, shareUrl, fullTextHref }: { shareText: string, shareUrl: string, fullTextHref?: string }
) {
  const xShareURL = new URL("https://x.com/intent/post");
  xShareURL.searchParams.append("text", shareText);
  xShareURL.searchParams.append("url", shareUrl);

  const bskyShareURL = new URL("https://bsky.app/intent/compose");
  bskyShareURL.searchParams.append("text", `${shareText}\n${shareUrl}`);
  
  const misskeyShareURL = new URL("https://misskey-hub.net/share/");
  misskeyShareURL.searchParams.append("title", shareText);
  misskeyShareURL.searchParams.append("url", shareUrl);

  const hatenaShareURL = new URL("https://b.hatena.ne.jp/entry/panel/");
  hatenaShareURL.searchParams.append("btitle", shareText);
  hatenaShareURL.searchParams.append("url", shareUrl);

  const lineShareURL = new URL("https://line.me/R/share");
  lineShareURL.searchParams.append("text", `${shareText}\n${shareUrl}`);

  const socialButtons: SocialButton[] = [
    {
      name: "X",
      url: xShareURL,
      icon: <FaXTwitter size={24} aria-hidden />,
      className: "bg-black text-white"
    },
    {
      name: "Bluesky",
      url: bskyShareURL,
      icon: <FaBluesky size={24} aria-hidden />,
      className: "bg-[#0085FF] text-white"
    },
    {
      name: "Misskey",
      url: misskeyShareURL,
      icon: <SiMisskey size={24} aria-hidden />,
      className: "bg-[#B4E900] text-gray-700"
    },
    {
      name: "はてなブックマーク",
      url: hatenaShareURL,
      icon: <SiHatenabookmark size={24} aria-hidden />,
      className: "bg-[#00A4FF] text-white"
    },
    {
      name: "LINE",
      url: lineShareURL,
      icon: <FaLine size={24} aria-hidden />,
      className: "bg-[#00B900] text-white"
    }
  ];

  return (
    <ul className="flex flex-wrap gap-2 justify-between">
      {socialButtons.map((button) => (
        <li key={button.name} className="flex-1">
          <Link
            href={button.url.toString()}
            aria-label={`${button.name}で共有`}
            className={`btn ${button.className} w-full`}
          >
            {button.icon}
          </Link>
        </li>
      ))}
      <li>
        <CopyButton
          url={shareUrl}
          fullTextHref={fullTextHref}
          className="btn btn-neutral text-white flex-1"
        />
      </li>
    </ul>
  );
}