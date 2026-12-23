import { Search, X } from "lucide-react";
import { useValue } from "../../lib/use-value";
import { useMessages } from "../../locale/use-messages";
import type { ControlSize } from "./choice-parts";
import { IconButton } from "./icon-button";
import { Input } from "./input";

interface SearchInputProps {
  /** 検索の文字。省くと自分で持ち、name を付けた普通のフォームで使えます */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** 何を検索するか（「写真を検索」など）。読み上げ用の名前にもなります */
  placeholder: string;
  size?: ControlSize;
  /** <form> で送るときの名前 */
  name?: string;
  disabled?: boolean;
}

/** 検索の入力欄です。文字があるときだけ、消すボタンを出します */
export function SearchInput({
  value,
  defaultValue = "",
  onValueChange,
  placeholder,
  size = "md",
  name,
  disabled,
}: SearchInputProps) {
  const words = useMessages();
  const [text, setText] = useValue(value, defaultValue, onValueChange);
  return (
    <Input
      type="search"
      enterKeyHint="search"
      name={name}
      disabled={disabled}
      aria-label={placeholder}
      placeholder={placeholder}
      value={text}
      onValueChange={setText}
      size={size}
      start={<Search aria-hidden />}
      end={
        text !== "" &&
        !disabled && <IconButton label={words.searchInput.clear} icon={<X />} size="sm" onClick={() => setText("")} />
      }
    />
  );
}
