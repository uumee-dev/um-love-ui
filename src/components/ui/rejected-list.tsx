import { CircleAlert, X } from "lucide-react";
import { useMessages } from "../../locale/use-messages";
import { IconButton } from "./icon-button";

/** 受け取らなかったファイル */
export interface Rejected {
  id: string;
  name: string;
  reason: string;
}

export const newId = () => Math.random().toString(36).slice(2);

export const toRejected = (rejected: readonly { file: { name: string }; reason: string }[]): Rejected[] =>
  rejected.map(({ file, reason }) => ({ id: newId(), name: file.name, reason }));

/** 受け取らなかったファイルと、その理由。FileInput と FileDropArea で同じ */
export function RejectedList({
  rejected,
  onChange,
}: {
  rejected: readonly Rejected[];
  onChange: (rejected: readonly Rejected[]) => void;
}) {
  const words = useMessages();
  if (rejected.length === 0) return null;
  return (
    <ul role="alert" className="flex flex-col gap-1">
      {rejected.map((item) => (
        <li key={item.id} className="flex items-center gap-2 rounded-md bg-danger/12 py-1 pr-1 pl-3 text-xs">
          <CircleAlert aria-hidden className="size-4 shrink-0 text-danger-ink" />
          <span className="min-w-0 flex-1 py-1 [overflow-wrap:anywhere]">
            <span className="font-bold">{item.name}</span>
            <span className="block text-danger-ink">{item.reason}</span>
          </span>
          <IconButton
            size="sm"
            label={words.fileInput.dismiss}
            icon={<X />}
            onClick={() => onChange(rejected.filter((other) => other.id !== item.id))}
          />
        </li>
      ))}
    </ul>
  );
}
