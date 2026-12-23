import { Autocomplete as Base } from "@base-ui/react/autocomplete";
import { cn } from "cn";
import { type ReactNode, useState } from "react";
import { isImeComposing } from "../../lib/ime";
import { matchesQuery } from "../../lib/match";
import { groupOptions, type Option } from "../../lib/option";
import {
  CONTROL_SIZES,
  type ControlSize,
  GROUP_LABEL,
  LIST_POPUP,
  Loading,
  OptionBody,
  SearchFailure,
} from "./choice-parts";
import { Field, type FieldTexts, type FormProps } from "./field";
import { useFormValue } from "./form-reset";

interface SuggestInputProps extends FieldTexts, FormProps {
  /** 候補。選ぶと、その名前が欄に入ります */
  options: readonly Option[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** 何も入力していないときに出す文 */
  placeholder?: string;
  /** 渡すと、絞り込みは呼び出し側で行います。文字を書くたびに呼ぶので、当てはまる候補を options に渡します */
  onSearch?: (query: string) => void;
  /** 候補を取りに行っている間か */
  loading?: boolean;
  /** 候補を取りに行くのに失敗したときの文。渡している間、候補の面に出します */
  searchError?: ReactNode;
  /** searchError の横に「やり直す」を出し、クリックされたら呼びます */
  onRetry?: () => void;
  /** 当てはまる候補がないときの文。渡さなければ、候補の面を出しません */
  empty?: ReactNode;
  /** 欄の中の左に置くもの */
  start?: ReactNode;
  size?: ControlSize;
  /** 等幅の字にします（ファイル名・ID・パスなど） */
  mono?: boolean;
  /** 書ける文字数の上限。超える分は書けません */
  maxLength?: number;
  "aria-label"?: string;
}

/** 自由に書ける入力欄に、候補を添えます。候補にない文字も、そのまま値になります */
export function SuggestInput({
  label,
  description,
  error,
  optional,
  help,
  action,
  options,
  value,
  defaultValue,
  onValueChange,
  placeholder,
  onSearch,
  loading = false,
  searchError,
  onRetry,
  empty,
  start,
  size = "md",
  mono = false,
  maxLength,
  disabled,
  name,
  required,
  readOnly,
  "aria-label": ariaLabel,
}: SuggestInputProps) {
  const [text, setText, reset] = useFormValue(value, defaultValue, "", onValueChange);
  const [isOpen, setIsOpen] = useState(false);
  return (
    <Field label={label} description={description} error={error} optional={optional} help={help} action={action}>
      {reset}
      <Base.Root
        items={groupOptions(options)}
        value={text}
        onValueChange={(next, details) => {
          setText(next);
          if (details.reason === "input-change") onSearch?.(next);
        }}
        filter={onSearch ? null : (option: Option, query) => matchesQuery(query, [option.label, option.description])}
        open={isOpen}
        onOpenChange={setIsOpen}
        itemToStringValue={(option: Option) => option.label}
        openOnInputClick
        disabled={disabled}
        name={name}
        required={required}
        readOnly={readOnly}
      >
        <Base.InputGroup
          data-slot="control-line"
          className={cn("control control-well flex w-full min-w-0 items-center gap-2 px-3", CONTROL_SIZES[size])}
        >
          {start && <span className="flex shrink-0 text-muted-foreground [&_svg]:size-4">{start}</span>}
          <Base.Input
            aria-label={ariaLabel}
            placeholder={placeholder}
            maxLength={maxLength}
            onKeyDown={(event) => {
              // 変換中の Enter と矢印は、変換に任せる
              if (isImeComposing(event.nativeEvent)) return event.preventBaseUIHandler();
              // 候補を閉じている間の Esc で、書いた文字を消さない。外側のダイアログは閉じられる
              if (event.key === "Escape" && !isOpen) event.preventBaseUIHandler();
            }}
            className={cn(
              "h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground",
              mono && "font-mono",
            )}
          />
        </Base.InputGroup>
        <Base.Portal>
          <Base.Positioner sideOffset={6} collisionPadding={8} className="z-60">
            <Base.Popup
              className={cn(LIST_POPUP, !loading && !empty && !searchError && "data-empty:hidden")}
              aria-busy={loading || undefined}
            >
              {loading && <Loading />}
              {searchError && !loading && <SearchFailure onRetry={onRetry}>{searchError}</SearchFailure>}
              <Base.Empty>
                {!loading && !searchError && empty && (
                  <p className="px-2.5 py-3 text-muted-foreground text-sm">{empty}</p>
                )}
              </Base.Empty>
              <Base.List>
                {(group: { value: string; items: Option[] }) => (
                  <Base.Group key={group.value} items={group.items}>
                    {group.value && <Base.GroupLabel className={GROUP_LABEL}>{group.value}</Base.GroupLabel>}
                    <Base.Collection>
                      {(option: Option) => (
                        <Base.Item key={option.value} value={option} disabled={option.disabled} className="row">
                          <OptionBody option={option} />
                        </Base.Item>
                      )}
                    </Base.Collection>
                  </Base.Group>
                )}
              </Base.List>
            </Base.Popup>
          </Base.Positioner>
        </Base.Portal>
      </Base.Root>
    </Field>
  );
}
