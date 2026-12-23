import { X } from "lucide-react";
import type { ReactNode } from "react";
import type { StatusTone } from "../../lib/tone";
import { useMessages } from "../../locale/use-messages";
import { IconButton } from "./icon-button";
import { StatusIcon } from "./status-icon";

interface NoticeProps {
  /** 通知の種類。色とアイコンが変わります */
  tone?: StatusTone;
  /** 通知の見出し */
  title: ReactNode;
  /** 何が起きていて、どうすればよいか */
  children?: ReactNode;
  /** その場でできる操作（Button） */
  action?: ReactNode;
  /** 渡すと、閉じるボタンを出します */
  onClose?: () => void;
}

/** 画面に残す通知です。すぐ消えてよいものは toast を使います */
export function Notice({ tone = "info", title, children, action, onClose }: NoticeProps) {
  const words = useMessages();
  return (
    <div
      role={tone === "danger" ? "alert" : "status"}
      data-tone={tone}
      className="tone-tile flex w-full items-start gap-3 rounded-lg px-4 py-3 text-foreground! text-sm"
    >
      <StatusIcon tone={tone} />
      <div className="min-w-0 flex-1 wrap-anywhere">
        <p className="font-bold leading-5">{title}</p>
        {children && <div className="pt-0.5 text-muted-foreground leading-relaxed">{children}</div>}
        {action && <div className="flex flex-wrap gap-2 pt-2.5">{action}</div>}
      </div>
      {onClose && (
        <span className="-my-1.5 -mr-2">
          <IconButton label={words.close} icon={<X />} size="sm" onClick={onClose} />
        </span>
      )}
    </div>
  );
}
