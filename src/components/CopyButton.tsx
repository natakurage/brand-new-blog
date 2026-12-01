"use client";

import { useRef } from "react";
import { MdContentCopy } from "react-icons/md";
import useClipboard from "@/app/hooks/useClipboard";
import CopyNoticeToast from "./CopyNoticeToast";

// 全文は fullTextHref から取得する。本文をページのデータに重ねて持たないため
export default function CopyButton({ url, fullTextHref, className }: { url: string, fullTextHref?: string, className?: string }) {
  const popoverRef = useRef<HTMLUListElement | null>(null);
  const { copy, notice } = useClipboard();

  const copyUrl = () => {
    closePopover();
    copy(url, "URLをコピーしました!");
  };

  const copyFullText = (href: string) => {
    closePopover();
    const text = fetch(href).then(async (response) => {
      if (!response.ok) {
        throw new Error(`${response.status} ${href}`);
      }
      return new Blob([await response.text()], { type: "text/plain" });
    });
    copy(text, "全文をコピーしました!");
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
        aria-label="Copy text"
        popoverTarget="copy-popover"
        className={className}
        style={{ anchorName: "--anchor-1"}}
      >
        <MdContentCopy size={24} />
      </button>
      <ul
        ref={popoverRef}
        id="copy-popover"
        popover="auto"
        style={{ positionAnchor: "--anchor-1" }}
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