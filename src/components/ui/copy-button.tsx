import { Check, Copy } from "lucide-react";
import { useEffect, useState } from "react";
import { copyText } from "../../lib/clipboard";
import { toast } from "../../lib/toast";
import { useMessages } from "../../locale/use-messages";
import { Button } from "./button";
import { IconButton } from "./icon-button";

interface CopyButtonProps {
  /** コピーする文 */
  text: string;
  /** 操作の名前（「URL をコピー」など） */
  label?: string;
  /** 名前も出します。渡さないと、アイコンだけにします */
  showLabel?: boolean;
  /** コピーできたときに出す名前 */
  copiedLabel?: string;
  size?: "sm" | "md" | "lg";
}

/** 文をコピーするボタンです。コピーできたことを、その場の印で返します */
export function CopyButton({
  text,
  label = useMessages().copyButton.label,
  showLabel = false,
  copiedLabel = useMessages().copyButton.copied,
  size = "sm",
}: CopyButtonProps) {
  const words = useMessages();
  const [isCopied, setIsCopied] = useState(false);
  useEffect(() => {
    if (!isCopied) return;
    const timer = setTimeout(() => setIsCopied(false), 1600);
    return () => clearTimeout(timer);
  }, [isCopied]);
  const copy = async () => {
    if (await copyText(text)) setIsCopied(true);
    else toast.error(words.copyButton.failed, { description: words.copyButton.hint });
  };
  const name = isCopied ? copiedLabel : label;
  const icon = isCopied ? <Check /> : <Copy />;
  return showLabel ? (
    <Button size={size} icon={icon} onClick={copy}>
      {/* 2 つの名前を重ねて幅を取り、コピーの前後でボタンの幅が変わらないようにする */}
      <span className="grid *:col-start-1 *:row-start-1">
        <span>{name}</span>
        <span aria-hidden className="invisible">
          {label}
        </span>
        <span aria-hidden className="invisible">
          {copiedLabel}
        </span>
      </span>
    </Button>
  ) : (
    <IconButton size={size} label={name} icon={icon} onClick={copy} />
  );
}
