import { ContextMenu as BaseContext } from "@base-ui/react/context-menu";
import { Menu as Base } from "@base-ui/react/menu";
import { cn } from "cn";
import { Check, ChevronRight } from "lucide-react";
import {
  createContext,
  type ReactElement,
  type ReactNode,
  type Ref,
  type RefObject,
  type SyntheticEvent,
  use,
  useState,
} from "react";
import type { Option } from "../../lib/option";
import { withChildren } from "../../lib/with-children";
import { useMessages } from "../../locale/use-messages";
import { OptionBody } from "./choice-parts";

interface MenuAction {
  /** 操作の名前 */
  label: string;
  /** 名前の左に出すアイコン */
  icon?: ReactNode;
  /** 右に出す補足（件数・いまの値など） */
  meta?: ReactNode;
  /** 選んだときに呼びます */
  onSelect?: () => void;
  /** 渡すと、リンクになります */
  href?: string;
  /** ルーターのリンクにするときの要素（<Link to="…" /> など） */
  render?: ReactElement<Record<string, unknown>>;
  /** 元に戻せない操作で指定します。赤い字になります。順番は変わらないので、"separator" で分けて最後に置きます */
  danger?: boolean;
  disabled?: boolean;
}

interface MenuCheck {
  /** 項目の名前 */
  label: string;
  /** オンかどうか。選んでもメニューは閉じません */
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  /** 右に出す補足（出せない理由など） */
  meta?: ReactNode;
  disabled?: boolean;
}

interface MenuSubmenu {
  /** 項目の名前 */
  label: string;
  /** 名前の左に出すアイコン */
  icon?: ReactNode;
  /** 横に開く項目 */
  items: readonly MenuEntry[];
  disabled?: boolean;
}

interface MenuChoice {
  /** 1 つを選ぶ項目の、まとまりの名前 */
  heading?: string;
  /** 選択肢 */
  options: readonly Option[];
  value: string;
  onValueChange: (value: string) => void;
}

interface MenuGroup {
  /** 操作のまとまりの名前 */
  heading: string;
  /** まとまりの中の項目 */
  items: readonly MenuEntry[];
}

/** メニューの 1 件。操作・オンとオフ・横に開く項目・見出しを付けたまとまり・1 つを選ぶまとまり・線（"separator"）のどれかです */
export type MenuEntry = MenuAction | MenuCheck | MenuSubmenu | MenuGroup | MenuChoice | "separator";

const POPUP =
  "surface-float float-motion max-h-(--available-height) min-w-48 max-w-80 overflow-y-auto p-1.5 outline-none";
const HEADING = "px-2.5 pt-2 pb-1 text-muted-foreground text-xs";

const EmptyText = createContext<string | undefined>(undefined);

function Entry({ entry }: { entry: MenuEntry }) {
  if (entry === "separator") return <Base.Separator className="mx-2.5 my-1.5 h-px bg-border" />;
  if ("options" in entry)
    return (
      <Base.RadioGroup value={entry.value} onValueChange={entry.onValueChange}>
        {entry.heading && <Base.GroupLabel className={HEADING}>{entry.heading}</Base.GroupLabel>}
        {entry.options.map((option) => (
          <Base.RadioItem
            key={option.value}
            value={option.value}
            disabled={option.disabled}
            closeOnClick
            className="row data-checked:font-bold"
          >
            <OptionBody option={option} indicator={<Base.RadioItemIndicator render={<Check />} />} />
          </Base.RadioItem>
        ))}
      </Base.RadioGroup>
    );
  if ("items" in entry && "heading" in entry)
    return (
      <Base.Group>
        <Base.GroupLabel className={HEADING}>{entry.heading}</Base.GroupLabel>
        <Entries items={entry.items} />
      </Base.Group>
    );
  if ("items" in entry)
    return (
      <Base.SubmenuRoot disabled={entry.disabled}>
        <Base.SubmenuTrigger className="row">
          {entry.icon}
          <span className="min-w-0 flex-1 truncate">{entry.label}</span>
          <ChevronRight className="text-muted-foreground" />
        </Base.SubmenuTrigger>
        <Base.Portal>
          <Base.Positioner sideOffset={4} alignOffset={-6} collisionPadding={8} className="z-60">
            <Base.Popup className={POPUP}>
              <Entries items={entry.items} />
            </Base.Popup>
          </Base.Positioner>
        </Base.Portal>
      </Base.SubmenuRoot>
    );
  if ("checked" in entry)
    return (
      <Base.CheckboxItem
        data-tone="primary"
        checked={entry.checked}
        onCheckedChange={entry.onCheckedChange}
        disabled={entry.disabled}
        className="row"
      >
        <span className="flex w-4 justify-center">
          <span aria-hidden className={cn("lamp", entry.checked && "lamp-on")} />
        </span>
        <span className="min-w-0 flex-1 truncate">{entry.label}</span>
        {entry.meta && <span className="pl-4 text-muted-foreground text-xs">{entry.meta}</span>}
      </Base.CheckboxItem>
    );
  const body = (
    <>
      {entry.icon}
      <span className="min-w-0 flex-1 truncate">{entry.label}</span>
      {entry.meta && <span className="pl-4 text-muted-foreground text-xs tabular-nums">{entry.meta}</span>}
    </>
  );
  const className = cn("row", entry.danger && "text-danger-ink");
  // リンクの項目には無効がないので、無効のときは操作の項目として出す
  return (entry.href || entry.render) && !entry.disabled ? (
    <Base.LinkItem
      {...(entry.href && { href: entry.href })}
      render={entry.render && withChildren(entry.render, body)}
      onClick={entry.onSelect}
      closeOnClick
      className={className}
    >
      {body}
    </Base.LinkItem>
  ) : (
    <Base.Item onClick={entry.onSelect} disabled={entry.disabled} className={className}>
      {body}
    </Base.Item>
  );
}

const keyOf = (entry: MenuEntry, index: number) => {
  if (entry === "separator") return `line-${index}`;
  return "label" in entry ? entry.label : (entry.heading ?? `choice-${index}`);
};

function Entries({ items }: { items: readonly MenuEntry[] }) {
  const words = useMessages();
  const emptyText = use(EmptyText) ?? words.menu.empty;
  if (items.length === 0) return <p className="px-2.5 py-2 text-muted-foreground text-sm">{emptyText}</p>;
  return items.map((entry, index) => <Entry key={keyOf(entry, index)} entry={entry} />);
}

interface MenuProps {
  /** 開くボタン（Button・IconButton） */
  trigger: ReactElement<Record<string, unknown>>;
  /** 開いて出す操作の一覧 */
  items: readonly MenuEntry[];
  /** 開くボタンとそろえる位置 */
  align?: "start" | "center" | "end";
  /** 開く側 */
  side?: "top" | "bottom" | "left" | "right";
  /** 項目が 1 つもないときに出す文 */
  emptyText?: string;
}

/** 操作の一覧です。項目は配列で渡します。右クリックで開くときは、同じ配列を ContextMenu に渡します */
export function Menu({ trigger, items, align = "start", side = "bottom", emptyText }: MenuProps) {
  return (
    <Base.Root modal={false}>
      <Base.Trigger render={trigger} />
      <MenuPanel items={items} align={align} side={side} emptyText={emptyText} />
    </Base.Root>
  );
}

interface MenuPanelProps extends Pick<MenuProps, "items" | "align" | "side"> {
  /** トリガーを使わずに開くとき、位置と、閉じた後のフォーカスの戻り先にする要素 */
  anchor?: RefObject<HTMLElement | null>;
  /** トリガーを使わないときの、メニューの名前 */
  label?: string;
  popupRef?: Ref<HTMLDivElement>;
  emptyText?: string;
}

/** メニューの面。Root の中に置きます。公開しません */
export function MenuPanel({
  items,
  align = "end",
  side = "bottom",
  anchor,
  label,
  popupRef,
  emptyText,
}: MenuPanelProps) {
  return (
    <Base.Portal>
      <Base.Positioner anchor={anchor} align={align} side={side} sideOffset={6} collisionPadding={8} className="z-60">
        <Base.Popup ref={popupRef} aria-label={label} className={POPUP} finalFocus={anchor}>
          <EmptyText value={emptyText}>
            <Entries items={items} />
          </EmptyText>
        </Base.Popup>
      </Base.Positioner>
    </Base.Portal>
  );
}

interface ContextMenuProps {
  /** 右クリックで出す操作の一覧 */
  items: readonly MenuEntry[];
  /** 右クリックを受け取る範囲 */
  children: ReactNode;
  /** 項目が 1 つもないときに出す文 */
  emptyText?: string;
  /** 開くときに true、閉じるときに false で呼びます。押した場所で操作を変えるときは、範囲の onContextMenuCapture で場所を控えてから、ここで決めます */
  onOpenChange?: (open: boolean) => void;
  /** 範囲を包む要素を替えます。表の行（<tr />）のように、div で包めない場所で渡します */
  render?: ReactElement<Record<string, unknown>>;
}

/** 右クリック（タッチでは長押し）で開く、操作の一覧です。同じ操作は、見えるボタンからも選べるようにします */
export function ContextMenu({
  items,
  children,
  render,
  onOpenChange,
  emptyText = useMessages().menu.empty,
}: ContextMenuProps) {
  return (
    <BaseContext.Root onOpenChange={(open) => onOpenChange?.(open)}>
      <BaseContext.Trigger render={render} className={render ? undefined : "h-full min-w-0"}>
        {children}
      </BaseContext.Trigger>
      <BaseContext.Portal>
        <BaseContext.Positioner collisionPadding={8} className="z-60">
          <BaseContext.Popup className={POPUP}>
            <EmptyText value={emptyText}>
              <Entries items={items} />
            </EmptyText>
          </BaseContext.Popup>
        </BaseContext.Positioner>
      </BaseContext.Portal>
    </BaseContext.Root>
  );
}

interface RowContextMenuProps {
  /** 行の data-row の値から、その行の操作を返します。無い行は undefined */
  items: (row: string) => readonly MenuEntry[] | undefined;
  /** 行（tr） */
  children: ReactNode;
}

/** 表の tbody。右クリックのメニューは行ごとに持たず、表で 1 つにして、押した行の操作を出します。公開しません */
export function RowContextMenu({ items, children }: RowContextMenuProps) {
  const [row, setRow] = useState("");
  /** 操作のない所では、ブラウザのメニューのままにする */
  const pick = (event: SyntheticEvent) => {
    const key = event.target instanceof Element ? event.target.closest("tr[data-row]")?.getAttribute("data-row") : null;
    if (key != null && items(key)) setRow(key);
    else event.stopPropagation();
  };
  return (
    <BaseContext.Root>
      <BaseContext.Trigger
        render={<tbody className="[&>tr:last-child>td]:border-b-0" />}
        onContextMenuCapture={pick}
        onTouchStartCapture={pick}
      >
        {children}
      </BaseContext.Trigger>
      <BaseContext.Portal>
        <BaseContext.Positioner collisionPadding={8} className="z-60">
          <BaseContext.Popup className={POPUP}>
            <Entries items={items(row) ?? []} />
          </BaseContext.Popup>
        </BaseContext.Positioner>
      </BaseContext.Portal>
    </BaseContext.Root>
  );
}
