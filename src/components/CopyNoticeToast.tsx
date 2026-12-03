import type { CopyNotice } from "@/app/hooks/useClipboard";

// 読み上げは場所の中身の変化を伝えるので、通知がないときも場所は置いておく。ボタンと同じく段落の中にも置かれるので span にする
export default function CopyNoticeToast({ notice }: { notice: CopyNotice | null }) {
  return (
    <span role="status" className="toast toast-bottom toast-end z-50 max-w-sm text-wrap">
      {notice && (
        <span className={`alert ${notice.ok ? "alert-success" : "alert-error"}`}>
          <span className="font-bold">{notice.message}</span>
        </span>
      )}
    </span>
  );
}
