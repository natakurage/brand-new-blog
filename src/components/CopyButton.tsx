"use client";

import { useState, useRef } from "react";
import { MdContentCopy } from "react-icons/md";
import useTimeout from "@/app/hooks/useTimeout";

type CopyMessageType = "URLをコピーしました!" | "全文をコピーしました!";

// 全文は fullTextHref から取得する。本文をページのデータに重ねて持たないため
export default function CopyButton({ url, fullTextHref, className }: { url: string, fullTextHref?: string, className?: string }) {
  const popoverRef = useRef<HTMLUListElement | null>(null);
  const [copied, setCopied] = useState(false);
  const [copyMessage, setCopyMessage] = useState<CopyMessageType | null>();
  const { set: setButtonDisappear } = useTimeout(() => {
    setCopied(false);
  }, 3000);

  const notify = (message: CopyMessageType) => {
    setCopied(true);
    setCopyMessage(message);
    setButtonDisappear();
  };

  const copyUrl = () => {
    closePopover();
    navigator.clipboard.writeText(url);
    notify("URLをコピーしました!");
  };

  // Safari はクリックから時間がたった書き込みを拒むので、取得を待たずに Promise のまま ClipboardItem に渡す
  const copyFullText = async (href: string) => {
    closePopover();
    const text = fetch(href).then(async (response) => {
      if (!response.ok) {
        throw new Error(`${response.status} ${href}`);
      }
      return new Blob([await response.text()], { type: "text/plain" });
    });
    await navigator.clipboard.write([new ClipboardItem({ "text/plain": text })]);
    notify("全文をコピーしました!");
  };

  const closePopover = () => {
    if (popoverRef.current) {
      popoverRef.current.hidePopover();
    }
  };

  return (
    <>
    {
      copied && <div className="toast toast-bottom toast-end z-50 max-w-sm text-wrap">
        <div className="alert alert-success">
          <span className="font-bold">{copyMessage}</span>
        </div>
      </div>
    }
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