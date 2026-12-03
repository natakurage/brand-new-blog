import { useState } from "react";
import useTimeout from "./useTimeout";

export type CopyNotice = { ok: boolean; message: string };

// 書き込みの結果を待ってから通知する。Promise<Blob> は、Safari がクリックから時間がたった書き込みを拒むので、取得を待たずに渡すためのもの
export default function useClipboard() {
  const [notice, setNotice] = useState<CopyNotice | null>(null);
  const { set: hideLater } = useTimeout(() => setNotice(null), 3000);

  const copy = async (data: string | Promise<Blob>, successMessage: string) => {
    // 同じ通知が続くと中身が変わらず、2回目が読み上げられない
    setNotice(null);
    try {
      await (typeof data === "string"
        ? navigator.clipboard.writeText(data)
        : navigator.clipboard.write([new ClipboardItem({ "text/plain": data })]));
      setNotice({ ok: true, message: successMessage });
    } catch {
      setNotice({ ok: false, message: "コピーできませんでした" });
    }
    hideLater();
  };

  return { copy, notice };
}
