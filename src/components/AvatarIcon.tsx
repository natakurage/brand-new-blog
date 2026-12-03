import Link from "@/components/Link";
import Image from "next/image";

// size は表示の幅（px）。丸い枠を埋めるように切り抜くので、元の画像の寸法は使わない
export default function AvatarIcon({ donate, donateURL, avatar, size }: {
  donate?: string;
  donateURL?: string;
  avatar?: string;
  size: number;
}) {
  const avatarImage = avatar ? (
    <Image
      src={avatar}
      alt=""
      fill
      sizes={`${size}px`}
    />
  ) : null;
  return (
    <div className={donate ? "tooltip" : undefined} data-tip={donate || undefined}>
      <div className="avatar">
        <div className="relative ring-primary hover:ring-secondary ring-offset-base-100 rounded-full ring-4 ring-offset-0" style={{ width: size }}>
          {
            donateURL ? (
              <Link
                href={donateURL}
                aria-label={donate || "支援する"}
                className="absolute inset-0"
              >
                {avatarImage}
              </Link>
            ) : avatarImage
          }
        </div>
      </div>
    </div>
  );
}
