import { Autocomplete as Base } from "@base-ui/react/autocomplete";
import { Dialog } from "@base-ui/react/dialog";
import { Search } from "lucide-react";
import type { ReactNode } from "react";
import { groupOptions, type Option } from "../../lib/option";
import { useValue } from "../../lib/use-value";
import { useMessages } from "../../locale/use-messages";
import { GROUP_LABEL, OptionBody, SearchFailure } from "./choice-parts";
import { Spinner } from "./spinner";

interface CommandMenuProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** 開ける画面・データ・操作など。group で種類ごとにまとめます */
  options: readonly Option[];
  /** 候補を選んだときに、その value を渡して呼びます */
  onSelect: (value: string) => void;
  /** 検索の欄に何も書いていないときに出す文 */
  placeholder?: string;
  /** 検索の文字。サーバーで検索するときに受け取り、当てはまるものだけを options に渡します */
  query?: string;
  /** 渡すと、絞り込みをアプリで行います。検索の文字が変わったときに呼びます */
  onQueryChange?: (query: string) => void;
  /** サーバーで検索している間か */
  loading?: boolean;
  /** 候補を取りに行くのに失敗したときの文。渡している間、候補の面に出します */
  searchError?: ReactNode;
  /** searchError の横に「やり直す」を出し、クリックされたら呼びます */
  onRetry?: () => void;
  /** 当てはまるものがないときの文 */
  empty?: ReactNode;
}

/** どの画面からも開ける検索です。画面・データ・操作を 1 つの欄から選びます */
export function CommandMenu({
  open,
  onOpenChange,
  options,
  onSelect,
  placeholder = useMessages().commandMenu.placeholder,
  query,
  onQueryChange,
  loading = false,
  searchError,
  onRetry,
  empty = useMessages().commandMenu.empty,
}: CommandMenuProps) {
  const words = useMessages();
  const [text, setText] = useValue(query, "", onQueryChange);
  const { contains } = Base.useFilter();
  const pick = (option: Option) => {
    onOpenChange(false);
    onSelect(option.value);
  };
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange} onOpenChangeComplete={(isOpen) => !isOpen && setText("")}>
      <Dialog.Portal>
        <Dialog.Backdrop className="scrim" />
        <Dialog.Viewport className="fixed inset-0 z-50 flex items-start justify-center p-3 sm:pt-[12dvh]">
          <Dialog.Popup
            aria-label={placeholder}
            className="surface-float flex max-h-[min(34rem,80dvh)] w-full max-w-xl flex-col overflow-hidden rounded-xl! outline-none transition-[opacity,scale] duration-(--duration-base) ease-out-strong data-ending-style:opacity-0 data-starting-style:scale-98 data-starting-style:opacity-0"
          >
            <Base.Root
              open
              inline
              items={groupOptions(options)}
              value={text}
              onValueChange={setText}
              itemToStringValue={(option: Option) => option.label}
              // アプリで絞り込んだものは、そのまま出す
              filter={
                query === undefined && onQueryChange === undefined
                  ? (option: Option, typed: string) =>
                      contains(option, typed, (item: Option) => `${item.label} ${item.description ?? ""}`)
                  : null
              }
              autoHighlight="always"
              keepHighlight
            >
              <span className="flex h-14 shrink-0 items-center gap-3 border-b px-4">
                {loading ? (
                  <Spinner size="md" label={words.commandMenu.searching} />
                ) : (
                  <Search aria-hidden className="size-5 text-muted-foreground" />
                )}
                <Base.Input
                  aria-label={placeholder}
                  placeholder={placeholder}
                  className="h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground"
                />
              </span>
              <div className="min-h-0 flex-1 overflow-y-auto p-2">
                {searchError && !loading && <SearchFailure onRetry={onRetry}>{searchError}</SearchFailure>}
                <Base.Empty>
                  {(loading || !searchError) && (
                    <p className="px-2.5 py-8 text-center text-muted-foreground text-sm">
                      {loading ? words.commandMenu.busy : empty}
                    </p>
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
                            onClick={() => pick(option)}
                            className="row"
                          >
                            <OptionBody option={option} />
                          </Base.Item>
                        )}
                      </Base.Collection>
                    </Base.Group>
                  )}
                </Base.List>
              </div>
            </Base.Root>
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
