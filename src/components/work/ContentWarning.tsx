import { MdWarning } from "react-icons/md";

export default function ContentWarning({ warningContent }: { warningContent: string }) {
  return (
    <div className="my-4 space-y-2">
      <div className="alert alert-warning">
        <MdWarning size={24} />
          {warningContent}
      </div>
    </div>
  );
}