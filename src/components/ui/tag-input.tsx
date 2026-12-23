import { Combobox as Base } from "@base-ui/react/combobox";
import { cn } from "cn";
import { Plus, X } from "lucide-react";
import { type ReactNode, useRef, useState } from "react";
import { isImeComposing } from "../../lib/ime";
import { matchesQuery } from "../../lib/match";
import { groupOptions, type Option } from "../../lib/option";
import { addTags, resolveTags, splitTags, TAG_SEPARATOR } from "../../lib/tags";
import { useCollapseOnLeave } from "../../lib/use-collapse-on-leave";
import { useOptionMemory } from "../../lib/use-option-memory";
import { type Unit, unitFor } from "../../locale/unit";
import { useMessages } from "../../locale/use-messages";
import { Button } from "./button";
import { countChars } from "./char-count";
import { SearchFailure } from "./choice-parts";
import { OptionPopup } from "./combobox";
import { Field, type FieldTexts, type FormProps } from "./field";
import { useFormValue } from "./form-reset";

interface TagInputProps extends FieldTexts, FormProps {
  /** 候補。よく使うタグや、一覧にある値を渡します */
  options?: readonly Option[];
  value?: readonly string[];
  defaultValue?: readonly string[];
  onValueChange?: (value: string[]) => void;
  /** 候補にない文字も、タグとして足せるか */
  canCreate?: boolean;
  /** 何も付けていないときに出す文 */
  placeholder?: string;
  /** 付けられる数の上限 */
  maxTags?: number;
  /** タグの数え方（「人」「件」など）。上限の文に使います */
  unit?: Unit;
  /** 1 つのタグの文字数の上限 */
  maxLength?: number;
  /** 欄の下に並べて、クリックで足せるようにする候補。付けたものは出ません */
  suggestions?: readonly string[];
  /** 付けるものの呼び方（「技能」「宛先」など）。説明と通知の文に使います */
  noun?: string;
  /** 渡すと、絞り込みは呼び出し側で行います。文字を書くたびに呼ぶので、当てはまる候補を options に渡します */
  onSearch?: (query: string) => void;
  /** 候補を取りに行っている間か */
  loading?: boolean;
  /** 候補を取りに行くのに失敗したときの文。渡している間、候補の面に出します */
  searchError?: ReactNode;
  /** searchError の横に「やり直す」を出し、クリックされたら呼びます */
  onRetry?: () => void;
  "aria-label"?: string;
}

/** 欄の下の候補を、最初に出す数 */
const SUGGESTION_LIMIT = 8;

/** タグ（分類・技能・宛先など）をいくつも付けます。候補から選ぶか、新しい文字をそのまま足します。カンマや読点で区切るか、欄を離れても決まります */
export function TagInput({
  label,
  description,
  error,
  optional,
  help,
  action,
  options = [],
  value,
  defaultValue,
  onValueChange,
  canCreate = true,
  noun = useMessages().tagInput.noun,
  placeholder = useMessages().tagInput.placeholder(noun),
  disabled,
  name,
  required,
  readOnly,
  maxTags,
  unit = useMessages().tagInput.unit,
  maxLength,
  suggestions = [],
  onSearch,
  loading = false,
  searchError,
  onRetry,
  "aria-label": ariaLabel,
}: TagInputProps) {
  const words = useMessages();
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [showsAll, setShowsAll] = useState(false);
  const [over, setOver] = useState<string>();
  const composing = useRef(false);
  const room = useCollapseOnLeave();
  const [tags, setTags, reset] = useFormValue<readonly string[]>(
    value,
    defaultValue,
    [],
    (next) => onValueChange?.([...next]),
    () => {
      setQuery("");
      setOver(undefined);
    },
  );
  const isLocked = disabled || readOnly;
  const isFull = maxTags !== undefined && tags.length >= maxTags;
  const typed = query.trim();
  const seen = useOptionMemory(options);
  const known = (name: string) => seen.get(name) ?? [...seen.values()].find((option) => option.label === name);
  const isTooLong = maxLength !== undefined && countChars(typed) > maxLength;
  const isNew = canCreate && !isFull && !isTooLong && typed !== "" && !known(typed) && !tags.includes(typed);
  const fullText = maxTags === undefined ? "" : words.tagInput.full(noun, maxTags, unitFor(unit, maxTags));
  // 書いた文字を先頭に置く。似た候補があっても、Enter で書いたとおりのタグになる
  const items: Option[] = [
    ...(isNew ? [{ value: typed, label: typed, icon: <Plus /> }] : []),
    // 上限に達したら、まだ付けていない候補は選べなくする
    ...(isFull ? options.map((option) => ({ ...option, disabled: !tags.includes(option.value) })) : options),
  ];
  const optionOf = (tag: string): Option => known(tag) ?? { value: tag, label: tag };
  /** 値を付けて、付けられなかった理由を出す。付けられなかった値を返す */
  const add = (added: readonly string[]) => {
    const result = addTags(tags, added, { maxTags, maxLength });
    if (result.tags.length !== tags.length) setTags(result.tags);
    if (result.over === "count") setOver(fullText);
    else if (result.over === "length" && maxLength !== undefined) setOver(words.tagInput.tooLong(noun, maxLength));
    else setOver(undefined);
    return result.rejected.map((tag) => optionOf(tag).label);
  };
  /** 書いた文字・貼り付けた文字を、タグにする */
  const commit = (text: string) => {
    if (isLocked) return;
    const { added, refused } = resolveTags(splitTags(text), known, canCreate);
    const rejected = add(added);
    if (refused.length > 0) setOver(words.tagInput.refused(words.list(refused)));
    // 付けられなかった文字は、消さずに欄へ残す
    setQuery(words.list([...rejected, ...refused]));
  };
  /** 下の候補を足す。欄に書きかけた文字は、そのまま残す */
  const pick = (tag: string) => {
    if (!isLocked) add([tag]);
  };
  const rest = suggestions.filter((name) => !tags.includes(known(name)?.value ?? name));
  const shown = showsAll ? rest : rest.slice(0, SUGGESTION_LIMIT);
  return (
    <Field label={label} description={description} error={error} optional={optional} help={help} action={action}>
      {reset}
      <Base.Root
        multiple
        autoHighlight
        items={groupOptions(items)}
        filter={onSearch ? null : (option: Option, text) => matchesQuery(text, [option.label, option.description])}
        value={tags.map(optionOf)}
        onValueChange={(next: Option[], details) => {
          // 閉じている間の Esc は、付けたタグをすべて消してしまう
          if (details.reason === "escape-key") return;
          if (maxTags !== undefined && next.length > Math.max(maxTags, tags.length)) return;
          setTags(next.map((option) => option.value));
          setOver(undefined);
          setQuery("");
          onSearch?.("");
        }}
        open={isOpen}
        onOpenChange={(open) => {
          setIsOpen(open);
          if (open) onSearch?.(typed);
        }}
        inputValue={query}
        onInputValueChange={(next, details) => {
          // 候補を閉じたときと Esc で、書きかけの文字を消さない（欄を離れたときにタグにする）
          if (details.reason === "input-clear" || details.reason === "escape-key") return;
          if (!composing.current && TAG_SEPARATOR.test(next)) return commit(next);
          setQuery(next);
          setOver(undefined);
          if (details.reason === "input-change") onSearch?.(next);
        }}
        isItemEqualToValue={(a: Option, b: Option) => a.value === b.value}
        disabled={disabled}
        name={name}
        required={required}
        readOnly={readOnly}
      >
        <Base.InputGroup className="control control-well w-full min-w-0">
          <Base.Chips className="relative flex min-h-10 flex-wrap items-center gap-1.5 p-1.5 pointer-coarse:min-h-11">
            {tags.map((tag) => (
              <Base.Chip
                key={tag}
                aria-label={optionOf(tag).label}
                className="inline-flex h-7 max-w-full items-center rounded-sm bg-hover-2 pl-2.5 text-sm outline-none data-highlighted:outline-2 data-highlighted:outline-ring"
              >
                <span className="truncate">{optionOf(tag).label}</span>
                {readOnly || disabled ? (
                  <span className="w-2.5" />
                ) : (
                  <Base.ChipRemove
                    aria-label={words.tagInput.remove(optionOf(tag).label)}
                    className="flex h-full items-center px-1.5 text-muted-foreground hover:text-foreground [&_svg]:size-3.5"
                  >
                    <X />
                  </Base.ChipRemove>
                )}
              </Base.Chip>
            ))}
            <Base.Input
              aria-label={ariaLabel}
              placeholder={tags.length === 0 ? placeholder : undefined}
              onCompositionStart={() => {
                composing.current = true;
              }}
              onCompositionEnd={(event) => {
                composing.current = false;
                const text = event.currentTarget.value;
                if (TAG_SEPARATOR.test(text)) commit(text);
              }}
              onKeyDown={(event) => {
                // 変換中の Enter・矢印・Backspace は、変換に任せる
                if (isImeComposing(event.nativeEvent)) return event.preventBaseUIHandler();
                // 候補を閉じている間の Enter は Base UI が何もしないので、書いた文字をここで決める
                if (event.key !== "Enter" || (isOpen && !isTooLong) || !typed) return;
                event.preventDefault();
                commit(query);
              }}
              onPaste={(event) => {
                const text = event.clipboardData.getData("text");
                if (!TAG_SEPARATOR.test(text)) return;
                // 1 行の欄は改行を落とすので、貼り付ける前の文字を分ける
                event.preventDefault();
                commit(query + text);
              }}
              onFocus={room.onFocus}
              onBlur={(event) => {
                if (!typed) return room.onBlur(event);
                // タグになった文字は、欄のいた場所に並ぶ。先に詰めて、下が動かないようにする
                commit(query);
                room.collapse();
              }}
              // タグで行が埋まると欄だけが次の行に回るので、書いていない間は並びから外す
              className={cn(
                "h-7 min-w-24 flex-1 bg-transparent px-1.5 text-sm outline-none pointer-coarse:text-base placeholder:text-muted-foreground",
                tags.length > 0 && !query && room.isCollapsed && "absolute w-px min-w-0 p-0 opacity-0",
              )}
            />
          </Base.Chips>
        </Base.InputGroup>
        <OptionPopup
          empty={searchError || isFull ? null : canCreate ? words.tagInput.writeNew(noun) : words.tagInput.empty(noun)}
          loading={loading}
          header={
            <>
              {isFull && <p className="shrink-0 px-2.5 py-2 text-muted-foreground text-sm">{fullText}</p>}
              {searchError && !loading && <SearchFailure onRetry={onRetry}>{searchError}</SearchFailure>}
            </>
          }
        />
      </Base.Root>
      {over && (
        <p role="status" className="text-danger-ink text-xs">
          {over}
        </p>
      )}
      {!isLocked && !isFull && rest.length > 0 && (
        <div
          role="group"
          aria-label={words.tagInput.suggestions(noun)}
          className="flex flex-wrap items-center gap-1.5"
          // 入力欄からフォーカスを移さない（移すと欄の高さが変わり、候補が動いてクリックが外れる）
          onMouseDown={(event) => event.preventDefault()}
        >
          {shown.map((name) => (
            <Button
              key={name}
              size="sm"
              icon={<Plus />}
              disabled={known(name)?.disabled}
              onClick={() => pick(known(name)?.value ?? name)}
            >
              {known(name)?.label ?? name}
            </Button>
          ))}
          {rest.length > SUGGESTION_LIMIT && (
            <Button size="sm" variant="ghost" aria-expanded={showsAll} onClick={() => setShowsAll(!showsAll)}>
              {showsAll ? words.tagInput.less : words.tagInput.more(rest.length - SUGGESTION_LIMIT)}
            </Button>
          )}
        </div>
      )}
    </Field>
  );
}
