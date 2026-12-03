"use client";

import { MdContentCopy } from "react-icons/md";
import useClipboard from "@/app/hooks/useClipboard";
import CopyNoticeToast from "@/components/CopyNoticeToast";

export default function CopyCodeButton({
  code,
  className
}: { code: string, className?: string }
) {
  const { copy, notice } = useClipboard();

  return (
    <>
      <CopyNoticeToast notice={notice} />
      <button
        aria-label="コードをコピー"
        className={className}
        onClick={() => copy(code, "コピーしました！")}
      >
        <MdContentCopy size={24} />
      </button>
    </>
  );
}