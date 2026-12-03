"use client";

import type { CcLicenseId } from "@/lib/model/license";
import { ccLicenses } from "@/lib/model/license";
import { MdContentCopy } from "react-icons/md";
import useClipboard from "@/app/hooks/useClipboard";
import CopyNoticeToast from "@/components/CopyNoticeToast";

interface LicenseInfo {
  workType: string;
  title: string;
  creator: string;
  year: number;
  url?: string;
  id: CcLicenseId;
}

export default function CopyLicenseButton({
  workType,
  title,
  creator,
  year,
  url,
  id,
  className
}: LicenseInfo & { className?: string }
) {
  const { copy, notice } = useClipboard();

  const modifiedTitle = title.replace(/「(.*?)」/g, '『$1』');
  const textToCopy = `${creator}による${workType}「${modifiedTitle}」(${year})は、${id} (${ccLicenses[id].deedUrl})のもとで提供されています。${url}`;


  return (
    <>
      <CopyNoticeToast notice={notice} />
      <button
        aria-label="ライセンス情報をコピー"
        className={className}
        onClick={() => copy(textToCopy, "ライセンス情報をコピーしました！")}
      >
        <MdContentCopy size={24} />
      </button>
    </>
  );
}