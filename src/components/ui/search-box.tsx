import { Autocomplete as Base } from "@base-ui/react/autocomplete";
import { cn } from "cn";
import { Search, X } from "lucide-react";
import { type ReactNode, type Ref, useState } from "react";
import { isImeComposing } from "../../lib/ime";
import { groupOptions, type Option } from "../../lib/option";
import { useMessages } from "../../locale/use-messages";
import {
  CONTROL_SIZES,
  type ControlSize,
  GROUP_LABEL,
  LIST_POPUP,
  Loading,
  OptionBody,
  SearchFailure,
} from "./choice-parts";

interface SearchBoxProps {
  /** 検索の文字 */
  value: string;
  onValueChange: (value: string) => void;
  /** 何を検索するか（「写真を検索」など）。読み上げ用の名前にもなります */
  placeholder: string;
  /** 当てはまる結果。group で種類ごとにまとめます。絞り込みはアプリで行います */
  options: readonly Option[];
  /** 結果を選んだときに、その value を渡して呼びます。検索の文字は残ります */
  onSelect: (value: string) => void;
  /** 結果を選ばずに Enter を押したときに呼びます。すべての結果の画面を開くときに使います */
  onSubmit?: (query: string) => void;
  /** 結果の中身。当てはまる文字の強調や抜き出しを出すときに使います。省くと、名前と説明を出します */
  renderOption?: (option: Option) => ReactNode;
  /** 結果の下に置くもの（「すべての結果」へのリンクなど）。関数にすると、結果を閉じる関数を受け取れます */
  footer?: ReactNode | ((close: () => void) => ReactNode);
  /** 検索の文字がない間、欄の右に置くもの（ショートカットの表示など） */
  end?: ReactNode;
  /** 検索している間か */
  loading?: boolean;
  /** 検索に失敗したときの文。渡している間、結果の面に出します */
  searchError?: ReactNode;
  /** searchError の横に「やり直す」を出し、クリックされたら呼びます */
  onRetry?: () => void;
  /** 当てはまるものがないときの文 */
  empty?: ReactNode;
  size?: ControlSize;
  /** 入力欄の要素。ショートカットでフォーカスを移すときに使います */
  ref?: Ref<HTMLInputElement>;
}

/** アプリの上の端などに置く検索の欄です。書くと、当てはまるものを欄の下に種類ごとに出します */
export function SearchBox({
  value,
  onValueChange,
  placeholder,
  options,
  onSelect,
  onSubmit,
  renderOption,
  footer,
  end,
  loading = false,
  searchError,
  onRetry,
  empty = useMessages().commandMenu.empty,
  size = "md",
  ref,
}: SearchBoxProps) {
  const words = useMessages();
  const [isOpen, setIsOpen] = useState(false);
  const [highlighted, setHighlighted] = useState<Option>();
  const hasQuery = value.trim() !== "";
  return (
    <Base.Root
      items={groupOptions(options)}
      filter={null}
      value={value}
      // 結果を選んでも、欄の文字は書いたままにする
      onValueChange={(next, details) => details.reason !== "item-press" && onValueChange(next)}
      itemToStringValue={(option: Option) => option.label}
      open={isOpen && hasQuery}
      onOpenChange={setIsOpen}
      openOnInputClick
      onItemHighlighted={setHighlighted}
    >
      <Base.InputGroup
        className={cn("control control-well flex w-full min-w-0 items-center gap-2 px-3", CONTROL_SIZES[size])}
      >
        <Search aria-hidden className="size-4 shrink-0 text-muted-foreground" />
        <Base.Input
          ref={ref}
          type="search"
          enterKeyHint="search"
          aria-label={placeholder}
          placeholder={placeholder}
          // 欄に戻ったら、前に書いた文字の結果を出し直す
          onFocus={() => setIsOpen(true)}
          onKeyDown={(event) => {
            if (isImeComposing(event.nativeEvent)) return event.preventBaseUIHandler();
            // 結果を閉じている間の Esc で、書いた文字を消さない
            if (event.key === "Escape" && !(isOpen && hasQuery)) event.preventBaseUIHandler();
            if (event.key !== "Enter" || highlighted || !hasQuery || !onSubmit) return;
            event.preventDefault();
            setIsOpen(false);
            event.currentTarget.blur();
            onSubmit(value.trim());
          }}
          className="h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden"
        />
        {hasQuery ? (
          <Base.Clear
            aria-label={words.searchInput.clear}
            className="focus-ring -mr-1.5 flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground hover:text-foreground [&_svg]:size-4"
          >
            <X />
          </Base.Clear>
        ) : (
          end && <span className="flex shrink-0 text-muted-foreground">{end}</span>
        )}
      </Base.InputGroup>
      <Base.Portal>
        <Base.Positioner sideOffset={6} collisionPadding={8} className="z-60">
          <Base.Popup
            aria-label={placeholder}
            aria-busy={loading || undefined}
            className={cn(
              LIST_POPUP,
              "max-h-[min(36rem,var(--available-height))] w-[calc(var(--anchor-width)+12rem)] p-0!",
            )}
          >
            <div className="flex min-h-0 flex-1 flex-col overflow-y-auto p-1.5">
              {loading && <Loading />}
              {searchError && !loading && <SearchFailure onRetry={onRetry}>{searchError}</SearchFailure>}
              <Base.Empty>
                {!loading && !searchError && (
                  <p className="px-2.5 py-6 text-center text-muted-foreground text-sm">{empty}</p>
                )}
              </Base.Empty>
              <Base.List>
                {(group: { value: string; items: Option[] }) => (
                  <Base.Group key={group.value} items={group.items}>
                    {group.value && <Base.GroupLabel className={GROUP_LABEL}>{group.value}</Base.GroupLabel>}
                    <Base.Collection>
                      {(option: Option) => (
                        <Base.Item
                          key={option.value}
                          value={option}
                          disabled={option.disabled}
                          onClick={() => {
                            setIsOpen(false);
                            onSelect(option.value);
                          }}
                          className="row"
                        >
                          {renderOption ? renderOption(option) : <OptionBody option={option} />}
                        </Base.Item>
                      )}
                    </Base.Collection>
                  </Base.Group>
                )}
              </Base.List>
            </div>
            {footer && (
              <div className="flex shrink-0 items-center gap-2 border-t px-3 py-2 text-muted-foreground text-xs">
                {typeof footer === "function" ? footer(() => setIsOpen(false)) : footer}
              </div>
            )}
          </Base.Popup>
        </Base.Positioner>
      </Base.Portal>
    </Base.Root>
  );
}
