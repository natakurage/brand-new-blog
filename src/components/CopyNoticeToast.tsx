import type { CopyNotice } from "@/app/hooks/useClipboard";

export default function CopyNoticeToast({ notice }: { notice: CopyNotice | null }) {
  if (!notice) {
    return null;
  }
  return (
    <div className="toast toast-bottom toast-end z-50 max-w-sm text-wrap">
      <div className={`alert ${notice.ok ? "alert-success" : "alert-error"}`}>
        <span className="font-bold">{notice.message}</span>
      </div>
    </div>
  );
}
