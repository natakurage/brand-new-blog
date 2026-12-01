"use client";

import { useRef, useState } from "react";
import { MdClose, MdContentCopy } from "react-icons/md";
import { PiExport } from "react-icons/pi";
import useTimeout from "@/app/hooks/useTimeout";
import { absoluteUrlOf, hasRawFormats, rawHref } from "@/lib/site/href";
import { kindsLabel } from "@/lib/site/labels";
import { itemKinds, type Addressable } from "@/lib/model/types";

const formats = {
  normal: "通常",
  txt: "プレーンテキスト(.txt)",
  md: "Markdown(.md)",
} as const;

const rawKindsLabel = kindsLabel(itemKinds);

const separators = {
  newline: "改行(\\n)",
  comma: "カンマ(,)",
  space: "スペース(\" \")",
} as const;

const separatorValues = {
  comma: ",",
  newline: "\n",
  space: " ",
} as const;

type Format = keyof typeof formats;
type Scope = "page" | "all";
type Separator = keyof typeof separators;

export default function ListExporter(
  { origin, pageItems, allItems }: { origin: string; pageItems: Addressable[]; allItems?: Addressable[] }
) {
  const modalRef = useRef<HTMLDialogElement>(null);
  const [scope, setScope] = useState<Scope>("page");
  // 全項目が表示中の項目より多いときだけ、範囲を選べる
  const canChooseScope = !!allItems && allItems.length > pageItems.length;
  const items = canChooseScope && scope === "all" ? allItems : pageItems;
  const scopes: Record<Scope, string> = {
    page: `表示中の項目（${pageItems.length}件）`,
    all: `すべての項目（${allItems?.length ?? 0}件）`,
  };
  const [format, setFormat] = useState<Format>("normal");
  const [separator, setSeparator] = useState<Separator>("newline");
  const [copied, setCopied] = useState(false);
  const { set: setButtonDisappear } = useTimeout(() => {
    setCopied(false);
  }, 3000);

  // 形式を選べるのは本文の形式を持つ種類だけ。ほかは通常の URL のまま書き出す
  const canChooseFormat = items.some(hasRawFormats);
  const urlOf = (item: Addressable): string => (
    format !== "normal" && hasRawFormats(item) ? new URL(rawHref(item, format), origin).href : absoluteUrlOf(item, origin)
  );

  const exportedContent = () => items.map(urlOf).join(separatorValues[separator]);

  const handleCopy = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    navigator.clipboard.writeText(exportedContent());
    setCopied(true);
    setButtonDisappear();
  };

  return (
    <>
      {
        copied && <div className="toast toast-bottom toast-end z-50 max-w-sm text-wrap">
          <div className="alert alert-success">
            <span className="font-bold">URLをコピーしました!</span>
          </div>
        </div>
      }
      <dialog ref={modalRef} className="modal">
        <div className="modal-box">
          <form method="dialog">
            <button className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2">
              <MdClose size={24} />
            </button>
          </form>
          <form className="flex flex-col space-y-1">
            <h2 className="text-2xl font-bold mb-4">URL一覧をエクスポート</h2>
            {
              canChooseScope && <>
                <h3 className="font-bold">範囲</h3>
                <div className="flex flex-wrap gap-2 mb-4">
                  {
                    (["page", "all"] as const).map((s) => (
                      <label className="w-full flex items-center gap-2" key={s}>
                        <input
                          type="radio"
                          name="scope"
                          value={s}
                          checked={scope === s}
                          onChange={() => setScope(s)}
                        />
                        {scopes[s]}
                      </label>
                    ))
                  }
                </div>
              </>
            }
            {
              canChooseFormat && <>
                <h3 className="font-bold">{rawKindsLabel}のフォーマット</h3>
                <p className="text-sm text-base-content/70">{rawKindsLabel}以外は通常のURLで書き出します。</p>
                <div className="flex flex-wrap gap-2">
                  {
                    (["normal", "txt", "md"] as const).map((f) => (
                      <label className="w-full flex items-center gap-2" key={formats[f]}>
                        <input
                          type="radio"
                          name="format"
                          value={f}
                          checked={format === f}
                          onChange={() => setFormat(f)}
                        />
                        {formats[f]}
                      </label>
                    ))
                  }
                </div>
              </>
            }
            <h3 className="font-bold mt-4">区切り文字</h3>
              <div className="flex flex-wrap gap-2">
              {
                (["newline", "comma", "space"] as const).map((s) => (
                  <label className="w-full flex items-center gap-2" key={separators[s]}>
                    <input
                      type="radio"
                      name="separator"
                      value={s}
                      checked={separator === s}
                      onChange={() => setSeparator(s)}
                    />
                    {separators[s]}
                  </label>
                ))
              }
            </div>
          </form>
          <div className="mt-4">
            <div className="flex items-center justify-between mb-2">
            <h3 className="font-bold">エクスポートされたURL</h3>
              <button
                className="btn btn-sm btn-ghost btn-circle"
                onClick={(e) => handleCopy(e)}
              >
                <MdContentCopy size={20} className="inline mr-2" />
              </button>
            </div>
            <textarea
              className="w-full h-40 p-2 border rounded"
              value={exportedContent()}
              readOnly
            />
          </div>
        </div>
        <form method="dialog" className="modal-backdrop">
          <button>閉じる</button>
        </form>
      </dialog>
      <button
        className="btn btn-neutral"
        onClick={() => modalRef.current?.showModal()}
      >
        <PiExport size={20} />
        URLをエクスポート
      </button>
    </>
  );
};