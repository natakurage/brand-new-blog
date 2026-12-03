import AvatarIcon from "@/components/layout/AvatarIcon";

interface HeaderAuthorProps {
  author: string;
  avatar?: string;
  donate?: string;
  donateURL?: string;
  className?: string;
}

export default function HeaderAuthor({ author, avatar, donate, donateURL, className = "" }: HeaderAuthorProps) {
  return (
    <div className={`flex flex-row gap-3 items-center ${className}`}>
      <AvatarIcon
        donate={donate}
        donateURL={donateURL}
        avatar={avatar}
        size={40}
      />
      <span className="">{author}</span>
    </div>
  );
}