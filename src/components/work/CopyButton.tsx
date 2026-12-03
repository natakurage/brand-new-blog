"use client";

import { useId, useRef } from "react";
import { MdContentCopy } from "react-icons/md";
import useClipboard from "@/app/hooks/useClipboard";
import CopyNoticeToast from "@/components/CopyNoticeToast";

// 全文は fullTextHref から取得する。本文をページのデータに重ねて持たないため
export default function CopyButton({ url, fullTextHref, className }: { url: string, fullTextHref?: string, className?: string }) {
  const popoverRef = useRef<HTMLUListElement | null>(null);
  const popoverId = useId();
  // アンカー名は CSS の識別子なので、useId の記号を除く
  const anchorName = `--copy-${popoverId.replace(/[^\w-]/g, "")}`;
  const { copy, notice } = useClipboard();

  const copyUrl = () => {
    closePopover();
    copy(url, "URLをコピーしました！");
  };

  const copyFullText = (href: string) => {
    closePopover();
    const text = fetch(href).then(async (response) => {
      if (!response.ok) {
        throw new Error(`${response.status} ${href}`);
      }
      return new Blob([await response.text()], { type: "text/plain" });
    });
    copy(text, "全文をコピーしました！");
  };

  const closePopover = () => {
    if (popoverRef.current) {
      popoverRef.current.hidePopover();
    }
  };

  return (
    <>
      <CopyNoticeToast notice={notice} />
      <button
        aria-label="コピー"
        popoverTarget={popoverId}
        className={className}
        style={{ anchorName }}
      >
        <MdContentCopy size={24} />
      </button>
      <ul
        ref={popoverRef}
        id={popoverId}
        popover="auto"
        style={{ positionAnchor: anchorName }}
        className="dropdown dropdown-end menu p-2 shadow bg-base-100 rounded-box w-52"
      >
        <li>
          <button onClick={copyUrl}>
            URLをコピー
          </button>
        </li>
        {
          fullTextHref !== undefined && (
            <li>
              <button onClick={() => copyFullText(fullTextHref)}>
                全文をコピー
              </button>
            </li>
          )
        }
      </ul>
    </>
  );
}