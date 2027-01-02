import { Collapsible } from "@base-ui/react/collapsible";
import { mergeProps } from "@base-ui/react/merge-props";
import { Tabs } from "@base-ui/react/tabs";
import { useRender } from "@base-ui/react/use-render";
import { cn } from "cn";
import { ChevronDown, ChevronsLeft, ChevronsRight, PanelRight } from "lucide-react";
import {
  createContext,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { dockAside, dragClosable, dragNav, NAV_SIZE, type NavState, readWidth } from "../../lib/panel-size";
import type { Tone } from "../../lib/tone";
import { useElementWidth } from "../../lib/use-element-width";
import { useMediaQuery } from "../../lib/use-media-query";
import { usePageScroll } from "../../lib/use-page-scroll";
import { useStored } from "../../lib/use-stored";
import { useValue } from "../../lib/use-value";
import { withChildren } from "../../lib/with-children";
import { useMessages } from "../../locale/use-messages";
import { IconButton } from "./icon-button";
import { IconTile } from "./icon-tile";
import { Popover } from "./popover";
import { ResizeHandle } from "./resize-handle";
import { Tooltip } from "./tooltip";

/** ナビの並べ方。list は名前つき、rail は左の細い帯、bar はスマホの下の並び */
type NavLook = "list" | "rail" | "bar";
const NavContext = createContext<{ look: NavLook; close: () => void }>({ look: "list", close: () => {} });

/** 下の並びの 1 つ分。項目の数で等分する */
const NAV_BAR_ITEM =
  "focus-ring -outline-offset-2! relative flex h-15 min-w-0 flex-1 cursor-pointer flex-col items-center justify-center gap-0.5 px-0.5 transition-[background-color,color] duration-(--duration-fast) [&_svg]:size-5";
const NAV_BAR_NAME =
  "w-full text-balance break-words text-center text-2xs leading-tight [line-break:strict] [word-break:auto-phrase]";
const navLight = (isCurrent: boolean) =>
  isCurrent ? "tone-beam font-bold" : "text-muted-foreground hover:bg-hover hover:text-foreground";

/** 別の AppFrame の中に置かれているか（文書のデモなど）。ページ全体に効く値は、いちばん外の枠だけが決める */
const InsideFrameContext = createContext(false);

interface AsideMeta {
  value: string;
  label: string;
  icon: ReactNode;
  count?: number;
  hasButton: boolean;
  mainMinWidth?: number;
}
/** 右のパネルと、その中身（AsidePanel）のやり取り。中身は、置いた場所からパネルの中へ描く */
const AsideContext = createContext<{
  put: (meta: AsideMeta) => void;
  remove: (value: string) => void;
  shown: string | null;
  body: HTMLElement | null;
  foot: HTMLElement | null;
  onKeyDown: (event: KeyboardEvent) => void;
}>({ put: () => {}, remove: () => {}, shown: null, body: null, foot: null, onKeyDown: () => {} });

interface AsidePanelProps {
  /** 中身を見分ける値。AppFrame の aside と同じ値のとき、開いています */
  value: string;
  /** 中身の名前。ヘッダーのボタンの説明と、パネルの見出しになります */
  label: string;
  /** ヘッダーのボタンに出すアイコン */
  icon: ReactNode;
  /** ボタンの右上に出す件数（コメントの数など）。0 は出しません */
  count?: number;
  /**
   * ヘッダーに、開くボタンを出します。名前や値の付いたボタンをアプリが自分で置くときは false にし、
   * AppFrame の aside と onAsideChange で、同じボタンから開け閉めします
   */
  button?: boolean;
  /**
   * この中身を並べるときに、本体に残す幅（rem）。省くと AppFrame の mainMinWidth です。
   * 本体を見ながら使うもの（入力を手伝う AI など）は小さくして、並べやすくします
   */
  mainMinWidth?: number;
  /** パネルの下に残る操作。中身を送っても、いつも見えます */
  actions?: ReactNode;
  /** 中身のまわりの余白をなくし、高さいっぱいに広げます。中身が自分でスクロールするときに使います */
  fill?: boolean;
  children: ReactNode;
}

/**
 * 右のパネルの中身です。AppFrame の中のどこにでも置けます。置いている間、ヘッダーの右端に開くボタンが出ます。
 * ボタンをもう一度押すと閉じ、別のボタンを押すと、開いたまま中身が入れ替わります
 */
export function AsidePanel({
  value,
  label,
  icon,
  count,
  button = true,
  mainMinWidth,
  actions,
  fill = false,
  children,
}: AsidePanelProps) {
  const { put, remove, shown, body, foot, onKeyDown } = useContext(AsideContext);
  useLayoutEffect(
    () => put({ value, label, icon, count, hasButton: button, mainMinWidth }),
    [put, value, label, icon, count, button, mainMinWidth],
  );
  useLayoutEffect(() => () => remove(value), [remove, value]);
  if (shown !== value) return null;
  return (
    <>
      {body &&
        createPortal(
          // portal の中のイベントは、置いた場所の親に伝わる。パネルの Esc は、ここで受ける
          <div
            role="presentation"
            onKeyDown={onKeyDown}
            className={fill ? "-m-4 flex h-[calc(100%+2rem)] flex-col" : "contents"}
          >
            {children}
          </div>,
          body,
        )}
      {foot &&
        actions &&
        createPortal(
          <div role="presentation" onKeyDown={onKeyDown} className="contents">
            {actions}
          </div>,
          foot,
        )}
    </>
  );
}

interface AppFrameProps {
  /**
   * アプリの名前。ヘッダーのいちばん左に出し、クリックするとトップの画面に移ります。
   * 画面の幅が変わっても、この左には何も置きません（置く props もありません）。header を false にするときは省けます
   */
  brand?: string;
  /**
   * false にすると、上のヘッダーを出しません。ヘッダーに置く物がアプリの名前しかなく、読む所を広く取りたいアプリで使います。
   * 左の移動とスマホの下の並びは、そのままです。AsidePanel を開くボタンも出ないので、アプリが自分のボタンを置き、aside と onAsideChange で開け閉めします
   */
  header?: boolean;
  /** 名前の左に添えるロゴの画像 */
  logo?: ReactNode;
  /** トップの画面の URL。アプリの名前のリンク先になります */
  homeHref?: string;
  /** アプリの名前をクリックしたときに呼びます。渡すと、ページを読み込み直さずに画面を切り替えられます */
  onHome?: () => void;
  /** アプリの名前のすぐ右に置くもの（バージョンや、ワークスペースの切り替えなど）。名前のリンクには入りません */
  headerStart?: ReactNode;
  /** ヘッダーの中央に置くもの（検索など） */
  headerCenter?: ReactNode;
  /** ヘッダーの右の端に置く操作 */
  headerActions?: ReactNode;
  /**
   * 画面の移動（NavGroup・NavItem・NavSection）。広い画面では左に名前つきで、小さい画面では左の細い帯で、いつも出します。
   * スマホでは画面の下に並べます。項目が 5 つを超えるときは、phoneNav で下に並べる項目を決めてください
   */
  nav?: ReactNode;
  /**
   * スマホの画面の下に並べる項目（NavItem）。4 つほどに決め、どの画面でも同じものを渡します。
   * ここにない画面へは、並べた項目の中の画面から移れるようにします。省くと nav の項目をすべて並べます（隠す項目はありません）
   */
  phoneNav?: ReactNode;
  /**
   * スマホの下の並びを、この画面では出しません。開いた 1 件を読み、下の端に入力欄を置く画面のように、下の並びが読む所を狭くするときだけ指定します。
   * 元の画面へ戻る操作を、画面の中に置いてください。細い帯と、名前つきの移動は隠しません
   */
  hidePhoneNav?: boolean;
  /**
   * ナビの状態。名前つき（open）か、アイコンだけの細い帯（rail）です。
   * 省くと、利用者が決めた状態を覚えます。中くらいの幅の画面では、open でも細い帯で出します
   */
  navState?: NavState;
  /** 覚えていないときの、ナビの状態 */
  defaultNavState?: NavState;
  /** ナビの状態が変わったときに呼びます */
  onNavStateChange?: (state: NavState) => void;
  /** 中くらいの幅（1024〜1280px）の画面で、ナビを細い帯にします。名前を読んで選ぶ長い一覧を nav に置くときは false にします。それより小さい画面では、いつも細い帯です */
  compactNav?: boolean;
  /** 開いている右のパネル（AsidePanel の value）。null で閉じます。省くと、開閉を自分で覚えます */
  aside?: string | null;
  /** 右のパネルを開いた・入れ替えた・閉じたときに呼びます */
  onAsideChange?: (value: string | null) => void;
  /** 右のパネルを並べるときに、本体に残す幅（rem）。残らないときは、本体の上に重ねます */
  mainMinWidth?: number;
  /** 覚えていないときの、右のパネルの幅（rem） */
  defaultAsideWidth?: number;
  /** ナビと右のパネルの幅、ナビの状態を覚える名前。null にすると覚えません */
  storageKey?: string | null;
  /**
   * 中身が自分でスクロールする画面（一覧と詳細・地図・エディターなど）で指定します。高さいっぱいに広げます。
   * true は余白を付けず、"padded" はまわりに余白を付けます
   */
  fill?: boolean | "padded";
  /**
   * 中身の幅の上限。normal は 80rem まで広げて中央に置きます。
   * full は幅いっぱいで、カードを並べる一覧のように、ページごとに上限が違うアプリで使います
   */
  contentWidth?: "normal" | "full";
  /**
   * いまのページを見分ける値（URL のパスなど）。渡すと、新しく開いたページは先頭から始まり、
   * ブラウザの戻る・進むでは、前に見ていた位置に戻ります
   */
  page?: string;
  /** 本体の後ろに敷く、動く背景（SceneBackground）。ヘッダーとナビの下には広がりません。中身を送っても、背景は動きません */
  background?: ReactNode;
  children: ReactNode;
}

/** 右のパネルが閉じ終わるまでの時間（ms）。--duration-base より少し長くする */
const LEAVE = 260;
const NAV_STATES: readonly unknown[] = ["open", "rail"];
/** 右のパネルの幅（px）。上限は、枠の幅の半分まで */
const ASIDE = { min: 256, max: 640 };

/** 覚えるときの tokens の幅（rem）を px にする */
const rem = (value: number) =>
  value *
  (typeof document === "undefined" ? 16 : Number.parseFloat(getComputedStyle(document.documentElement).fontSize));

/** タブの並び。どの名前も収まる幅ではアイコンと名前を出し、足りないときはアイコンだけにして説明で名前を出す */
function AsideTabList({ tabs }: { tabs: readonly AsideMeta[] }) {
  const [hasNames, setHasNames] = useState(false);
  const measure = useCallback((list: HTMLDivElement | null) => {
    if (!list) return;
    const update = () => {
      const names = [...list.querySelectorAll<HTMLElement>("[data-measure]")];
      // 1 つ分の幅に、いちばん長い名前とアイコン（1rem）・間（0.375rem）・左右の余白が入るか
      const need = Math.max(...names.map((name) => name.offsetWidth)) + rem(1.75);
      setHasNames(list.clientWidth / names.length >= need);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(list);
    // 書体が届くと、名前の幅が変わる
    void document.fonts.ready.then(update);
    return () => observer.disconnect();
  }, []);
  return (
    <Tabs.List ref={measure} className="flex shrink-0 gap-1.5 px-4 pt-4">
      {tabs.map((tab) => {
        const button = (
          <Tabs.Tab
            key={tab.value}
            value={tab.value}
            data-tone="primary"
            aria-label={tab.label}
            className="focus-ring -outline-offset-2! relative flex h-9 min-w-0 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-md bg-field text-muted-foreground text-xs shadow-[inset_0_0_0_1px_var(--border)] transition-[background-color,box-shadow,color] duration-(--duration-fast) hover:bg-hover-2 hover:text-foreground data-active:tone-picked data-active:font-bold data-active:text-foreground [&_svg]:size-4 [&_svg]:shrink-0"
          >
            {tab.icon}
            {hasNames && <span className="whitespace-nowrap">{tab.label}</span>}
            {/* 幅を測るための、見えない名前。選んだときの太字で測る */}
            <span aria-hidden data-measure="" className="invisible absolute whitespace-nowrap font-bold">
              {tab.label}
            </span>
          </Tabs.Tab>
        );
        return hasNames ? (
          button
        ) : (
          <Tooltip key={tab.value} text={tab.label} side="bottom">
            {button}
          </Tooltip>
        );
      })}
    </Tabs.List>
  );
}

/**
 * スマホの下の並び。親指が届く所に、決まった項目をいつも同じ場所に出す。
 * 幅で数を変えたり、残りを「メニュー」に入れたりしない（隠れた項目に気付けず、場所も覚えられないため）
 */
function NavBar({ children }: { children: ReactNode }) {
  const words = useMessages();
  return (
    <nav
      aria-label={words.appFrame.nav}
      data-toast-avoid=""
      className="z-30 flex shrink-0 border-t bg-frame px-1 pb-[env(safe-area-inset-bottom)] shadow-(--frame-shadow) [border-image:linear-gradient(to_right,var(--edge-light),var(--border)_50%)_1]"
    >
      <NavContext value={{ look: "bar", close: () => {} }}>{children}</NavContext>
    </nav>
  );
}

/**
 * アプリの枠です。ヘッダー・左の移動・中身・右のパネルを並べます。右のパネルの中身は AsidePanel で足します。
 * 境界線を引くと幅が変わり、ダブルクリックで元の幅に戻ります。移動は、どの幅でも隠しません。小さい画面では左の細い帯、スマホでは下の並びになります
 */
export function AppFrame({
  brand,
  header = true,
  logo,
  homeHref = "/",
  onHome,
  headerStart,
  headerCenter,
  headerActions,
  nav,
  phoneNav,
  hidePhoneNav = false,
  navState,
  defaultNavState = "open",
  onNavStateChange,
  compactNav = true,
  aside,
  onAsideChange,
  mainMinWidth = 40,
  defaultAsideWidth = 20,
  storageKey = "um-love-ui:frame",
  fill = false,
  contentWidth = "normal",
  page,
  background,
  children,
}: AppFrameProps) {
  const words = useMessages();
  const main = useRef<HTMLElement>(null);
  usePageScroll(main, page);
  const isNarrow = useMediaQuery("(max-width: 47.99rem)");
  const isPhone = useMediaQuery("(max-width: 39.99rem)");
  const isSmall = useMediaQuery("(max-width: 63.99rem)");
  const isWide = useMediaQuery("(min-width: 80rem)");
  // ヘッダーの下に出すもの（Sheet など）が、ない分の高さを空けないようにする
  const isInside = useContext(InsideFrameContext);
  useLayoutEffect(() => {
    if (header || isInside) return;
    const root = document.documentElement;
    root.style.setProperty("--app-header-height", "env(safe-area-inset-top, 0px)");
    return () => {
      root.style.removeProperty("--app-header-height");
    };
  }, [header, isInside]);

  const key = (name: string) => (storageKey === null ? null : `${storageKey}:${name}`);
  const [savedState, saveState] = useStored(key("nav"), (value) =>
    NAV_STATES.includes(value) ? (value as NavState) : undefined,
  );
  const [savedNavWidth, saveNavWidth] = useStored(key("nav-width"), (value) =>
    readWidth(value, NAV_SIZE.min, NAV_SIZE.max),
  );
  const [savedAsideWidth, saveAsideWidth] = useStored(key("aside-width"), (value) =>
    readWidth(value, ASIDE.min, ASIDE.max),
  );
  const state = navState ?? savedState ?? defaultNavState;
  // ドラッグ中の値。離したときに覚える
  const [drag, setDrag] = useState<{ nav?: number; aside?: number } | null>(null);
  const start = useRef(0);
  const changeNav = (next: NavState) => {
    if (next === state) return;
    saveState(next);
    onNavStateChange?.(next);
  };
  // 小さい画面では、必ず細い帯にする。決めた開閉は変えないので、広げると戻る
  const isCompact = isSmall || (compactNav && !isWide);
  const view: NavState = state === "open" && isCompact ? "rail" : state;
  const navWidth = drag?.nav ?? savedNavWidth;
  const openWidth = navWidth ?? rem(14);
  const hasNav = nav !== undefined;
  const hasSideNav = hasNav && !isPhone;
  const navPx = !hasSideNav ? 0 : view === "rail" ? NAV_SIZE.rail : openWidth;

  const [rowRef, rowWidth] = useElementWidth<HTMLDivElement>();
  const asideMax = Math.max(ASIDE.min, Math.min(ASIDE.max, rowWidth / 2));
  const asideWidth = Math.min(asideMax, drag?.aside ?? savedAsideWidth ?? rem(defaultAsideWidth));
  const [panels, setPanels] = useState<readonly AsideMeta[]>([]);
  const put = useCallback((meta: AsideMeta) => {
    setPanels((now) =>
      now.some((item) => item.value === meta.value)
        ? now.map((item) => (item.value === meta.value ? meta : item))
        : [...now, meta],
    );
  }, []);
  const remove = useCallback((value: string) => setPanels((now) => now.filter((item) => item.value !== value)), []);
  const [asideValue, setAsideValue] = useValue<string | null>(aside, null, onAsideChange);
  const opened = panels.find((item) => item.value === asideValue);
  const isAsideOpen = opened !== undefined;
  // 閉じる動きの間も中身が残るように、最後に開いていたものを覚える
  const last = useRef<AsideMeta | undefined>(undefined);
  if (opened) last.current = opened;
  const shown = opened ?? last.current;
  const title = shown?.label ?? "";
  // 画面の幅ではなく、並べた後に本体に残る幅で決める
  const isDocked = !isNarrow && dockAside(rowWidth - navPx, rem(shown?.mainMinWidth ?? mainMinWidth), asideWidth);
  // アプリが自分で置いたボタンで開くものは、まとめのボタンとタブに入れない
  const listed = panels.filter((item) => item.hasButton);
  const closeAside = () => setAsideValue(null);
  // 開いている中身を持つ画面から移ったら、閉じる（戻ったときに、勝手に開き直さない）
  const wasOpen = useRef(false);
  useEffect(() => {
    if (wasOpen.current && !isAsideOpen && asideValue !== null) setAsideValue(null);
    wasOpen.current = isAsideOpen;
  });
  // 重ねて開いたら、中を操作できるようにフォーカスを移し、閉じたら元の場所に戻す
  const asidePanel = useRef<HTMLElement>(null);
  const isCovering = isAsideOpen && !isDocked;
  useEffect(() => {
    if (!isCovering) return;
    const from = document.activeElement;
    // 出る動きが始まるまでは見えない扱いで、フォーカスを受け取れない
    const timer = setTimeout(() => asidePanel.current?.focus({ preventScroll: true }), 60);
    return () => {
      clearTimeout(timer);
      if (from instanceof HTMLElement && from.isConnected) from.focus({ preventScroll: true });
    };
  }, [isCovering]);
  const [asideBody, setAsideBody] = useState<HTMLElement | null>(null);
  const [asideFoot, setAsideFoot] = useState<HTMLElement | null>(null);
  // 閉じる動きが終わったら、中身を外す（見えない所で、読み込みや計測を続けない）
  const [isLeaving, setIsLeaving] = useState(false);
  useEffect(() => {
    if (isAsideOpen) {
      setIsLeaving(true);
      return;
    }
    const timer = setTimeout(() => setIsLeaving(false), LEAVE);
    return () => clearTimeout(timer);
  }, [isAsideOpen]);
  const shownValue = isAsideOpen || isLeaving ? (shown?.value ?? null) : null;
  // 重ねているときは、中のどこからでも Esc で閉じる。変換の取り消しと、中で開いたメニューやダイアログの Esc では閉じない
  const onEscape = (event: KeyboardEvent) => {
    if (event.key !== "Escape" || event.defaultPrevented || event.nativeEvent.isComposing || isDocked) return;
    if (event.currentTarget.contains(event.target as Node)) closeAside();
  };
  const latestEscape = useRef(onEscape);
  latestEscape.current = onEscape;
  const asideContext = useMemo(
    () => ({
      put,
      remove,
      shown: shownValue,
      body: asideBody,
      foot: asideFoot,
      onKeyDown: (event: KeyboardEvent) => latestEscape.current(event),
    }),
    [put, remove, shownValue, asideBody, asideFoot],
  );

  // 中くらいの幅では広げられないので、ボタンを出さない
  const navButton = isCompact
    ? undefined
    : view === "open"
      ? { label: words.appFrame.collapse, icon: <ChevronsLeft />, onClick: () => changeNav("rail") }
      : { label: words.appFrame.expand, icon: <ChevronsRight />, onClick: () => changeNav("open") };
  return (
    <AsideContext value={asideContext}>
      <InsideFrameContext value>
        <div className="haze flex h-dvh max-h-full flex-col">
          {/* ヘッダーがないときは、時計や切り欠きに中身が重ならないように、上の端を空ける */}
          {!header && <div aria-hidden className="h-[env(safe-area-inset-top)] shrink-0 bg-frame" />}
          {header && (
            <header className="flex h-(--app-header-height) shrink-0 items-center gap-3 border-b bg-frame px-3 shadow-(--frame-shadow) z-30 [border-image:linear-gradient(to_right,var(--edge-light),var(--border)_50%)_1] md:px-4">
              {/* 狭いときは、名前を途中で折る前に、headerStart を下の行へ回す */}
              <div className="flex min-w-0 flex-wrap items-center gap-x-3 sm:shrink-0">
                {/* いちばん左は、必ずアプリの名前。トップの画面へのリンクで、この左には何も置かない */}
                {brand !== undefined && (
                  <a
                    href={homeHref}
                    onClick={(event) => {
                      if (
                        !onHome ||
                        event.button !== 0 ||
                        event.metaKey ||
                        event.ctrlKey ||
                        event.shiftKey ||
                        event.altKey
                      )
                        return;
                      event.preventDefault();
                      onHome();
                    }}
                    className="focus-ring -mx-1.5 flex min-h-10 min-w-0 items-center gap-2.5 rounded-lg px-1.5 font-bold text-lg leading-tight transition-[background-color] duration-(--duration-fast) hover:bg-hover sm:shrink-0"
                  >
                    {logo && (
                      <span aria-hidden className="flex shrink-0 [&_img]:h-6.5 [&_img]:w-auto [&_svg]:size-6.5">
                        {logo}
                      </span>
                    )}
                    <span className="min-w-0 text-balance [line-break:strict]">{brand}</span>
                  </a>
                )}
                {headerStart && <div className="flex shrink-0 items-center">{headerStart}</div>}
              </div>
              <div className="mx-auto min-w-0 max-w-md flex-1 empty:-mr-3">{headerCenter}</div>
              <div className="flex shrink-0 items-center gap-1">
                {headerActions}
                {/* 右のパネルのスイッチ。狭い画面では 1 つにまとめ、開いた中のタブで切り替える */}
                {isNarrow && listed.length > 1 ? (
                  <IconButton
                    label={words.appFrame.aside}
                    icon={<PanelRight />}
                    tooltipSide="bottom"
                    pressed={opened?.hasButton ?? false}
                    variant={opened?.hasButton ? "outline" : "ghost"}
                    onClick={() =>
                      setAsideValue(opened?.hasButton ? null : (shown?.hasButton ? shown : listed[0]).value)
                    }
                  />
                ) : (
                  listed.map((item) => (
                    <IconButton
                      key={item.value}
                      label={item.label}
                      icon={item.icon}
                      count={item.count}
                      tooltipSide="bottom"
                      pressed={item.value === opened?.value}
                      variant={item.value === opened?.value ? "outline" : "ghost"}
                      onClick={() => setAsideValue(item.value === opened?.value ? null : item.value)}
                    />
                  ))
                )}
              </div>
            </header>
          )}
          {/* 閉じて右の外へ出した右のパネルの分だけ、画面が横に広がらないように切る */}
          <div ref={rowRef} className="relative flex min-h-0 flex-1 overflow-x-clip">
            {hasSideNav && (
              <>
                <div
                  style={{
                    width: view === "rail" ? "var(--app-nav-rail-width)" : (navWidth ?? "var(--app-nav-width)"),
                  }}
                  className={cn(
                    // 中身と横に並ぶ（広げると中身が狭まる）ので、上に乗って見える影は付けない
                    "relative z-10 flex shrink-0 overflow-hidden",
                    // ドラッグ中は、指に付いてくるように動きを止める
                    drag === null && "transition-[width] duration-(--duration-base) ease-standard",
                  )}
                >
                  <NavContext value={{ look: view === "rail" ? "rail" : "list", close: () => {} }}>
                    <nav
                      aria-label={words.appFrame.nav}
                      data-nav=""
                      className={cn(
                        "flex w-full min-w-0 flex-col gap-1 overflow-y-auto overflow-x-hidden border-r bg-frame p-2 [border-image:linear-gradient(to_bottom,var(--edge-light),var(--border)_50%)_1] [scrollbar-width:none]",
                        navButton && "pr-3",
                        // 細い帯では、名前に幅を渡す。右は、境界線の上のボタンが重ならない分だけ空ける
                        view === "rail" && (navButton ? "pr-2 pl-1" : "px-1"),
                      )}
                    >
                      {nav}
                    </nav>
                  </NavContext>
                </div>
                <ResizeHandle
                  label={words.appFrame.navWidth}
                  value={navPx}
                  min={NAV_SIZE.rail}
                  max={NAV_SIZE.max}
                  resizable={!isCompact}
                  onStart={() => {
                    start.current = navPx;
                    setDrag({ nav: savedNavWidth });
                  }}
                  onMove={(delta) => {
                    const next = dragNav(start.current + delta);
                    changeNav(next.state);
                    // 細い帯になる所まで寄せたら、途中で通った幅は覚えない（開き直すと元の幅）
                    setDrag({ nav: next.width ?? savedNavWidth });
                  }}
                  onEnd={() => {
                    setDrag((now) => {
                      if (now?.nav !== undefined) saveNavWidth(now.nav);
                      return null;
                    });
                  }}
                  onReset={() => {
                    saveNavWidth(undefined);
                    changeNav("open");
                  }}
                  onToggle={() => changeNav(view === "open" ? "rail" : "open")}
                  button={navButton}
                />
              </>
            )}
            {/* 背景は main の外に置く。main の中に置くと、中身と一緒に流れる */}
            <div className="relative flex min-w-0 flex-1">
              {background}
              <main
                ref={main}
                className={cn(
                  "relative min-w-0 flex-1",
                  fill ? "overflow-hidden" : "overflow-y-auto [scrollbar-gutter:stable]",
                  // 境界線のボタンが中身に重ならない余白。余白のある画面（fill でないとき）は、もともと空いている
                  fill === true && hasSideNav && navButton && "ml-3",
                )}
              >
                {fill === "padded" ? (
                  <div className="size-full p-4 md:p-6">{children}</div>
                ) : fill ? (
                  children
                ) : (
                  // 余白は "padded" と同じにする。画面を移っても、タイトルの場所が動かない。
                  // 縦に並べるのは、中身が grow で下の端まで伸びられるように。子は幅いっぱいのまま
                  <div
                    className={cn(
                      "mx-auto flex min-h-full w-full flex-col px-4 pt-4 pb-[calc(1.5rem+var(--toast-space,0px))] *:w-full *:min-w-0 md:px-6 md:pt-6",
                      contentWidth === "normal" && "max-w-7xl",
                    )}
                  >
                    {children}
                  </div>
                )}
              </main>
            </div>
            {shown && isDocked && (isAsideOpen || drag?.aside !== undefined) && (
              <ResizeHandle
                label={words.widthOf(title)}
                value={asideWidth}
                min={ASIDE.min}
                max={asideMax}
                onStart={() => {
                  start.current = asideWidth;
                  setDrag({ aside: asideWidth });
                }}
                onMove={(delta) => {
                  const next = dragClosable(start.current - delta, ASIDE.min, asideMax);
                  if (next !== null) setDrag({ aside: next });
                  else {
                    setDrag(null);
                    closeAside();
                  }
                }}
                onEnd={() => {
                  setDrag((now) => {
                    if (now?.aside !== undefined) saveAsideWidth(now.aside);
                    return null;
                  });
                }}
                onReset={() => saveAsideWidth(undefined)}
              />
            )}
            {shown && rowWidth > 0 && (
              // 並べる幅がないときは、本体の上に重ねる。後ろは暗くせず、そのまま使える。閉じるのは、開いたボタンで行う。
              // 閉じても外さない。開閉で動き、閉じる途中も中身が見える。並べるときは幅を、重ねるときは位置を動かす
              <aside
                ref={asidePanel}
                tabIndex={-1}
                aria-label={title}
                inert={!isAsideOpen}
                style={isDocked ? { width: isAsideOpen ? asideWidth : 0 } : undefined}
                onKeyDown={onEscape}
                className={cn(
                  "flex shrink-0 overflow-hidden outline-none",
                  isDocked ? "relative" : "absolute inset-y-0 right-0 z-25 w-full max-w-md shadow-(--raised-shadow)",
                  !isAsideOpen && "invisible",
                  !isAsideOpen && !isDocked && "translate-x-full",
                  drag === null && "duration-(--duration-base) ease-standard",
                  drag === null && (isDocked ? "transition-[width,visibility]" : "transition-[translate,visibility]"),
                )}
              >
                <div
                  style={{ width: isDocked ? asideWidth : "100%" }}
                  className="flex shrink-0 flex-col border-l bg-raised"
                >
                  <h2 className="flex shrink-0 items-center gap-2 border-b px-4 py-3.5 font-bold [&_svg]:size-4.5 [&_svg]:shrink-0 [&_svg]:text-muted-foreground">
                    <span aria-hidden>{shown.icon}</span>
                    <span className="min-w-0 truncate">{title}</span>
                  </h2>
                  {/* 狭い画面では、ヘッダーのボタンが 1 つなので、中のタブで入れ替える */}
                  {isNarrow && shown.hasButton && listed.length > 1 && (
                    <Tabs.Root value={shown.value} onValueChange={(next: string) => setAsideValue(next)}>
                      <AsideTabList tabs={listed} />
                    </Tabs.Root>
                  )}
                  {/* 中身が入れ替わったら、先頭から見せる */}
                  <div key={shown.value} ref={setAsideBody} className="min-h-0 flex-1 overflow-y-auto p-4" />
                  <footer
                    ref={setAsideFoot}
                    data-toast-avoid=""
                    className="flex flex-wrap gap-2 border-t px-4 py-3 empty:hidden"
                  />
                </div>
              </aside>
            )}
          </div>
          {hasNav && isPhone && !hidePhoneNav && <NavBar>{phoneNav ?? nav}</NavBar>}
        </div>
      </InsideFrameContext>
    </AsideContext>
  );
}

interface NavGroupProps {
  /** まとまりの名前。細い帯では線だけになり、スマホの下の並びでは出しません */
  label?: string;
  /** 下の端に寄せます（設定など、使う回数の少ないもの） */
  end?: boolean;
  children: ReactNode;
}

/** ナビの項目のまとまりです */
export function NavGroup({ label, end = false, children }: NavGroupProps) {
  const { look } = useContext(NavContext);
  // 下の並びでは、まとまりを分けずに続けて並べる
  if (look === "bar") return children;
  return (
    <div
      role="group"
      aria-label={label}
      data-toast-avoid={end ? "" : undefined}
      className={cn("flex flex-col gap-1 not-first:pt-3", end && "mt-auto")}
    >
      {label &&
        (look === "rail" ? (
          <span aria-hidden className="mx-2 my-1 h-px bg-border" />
        ) : (
          <span className="group-head px-2">{label}</span>
        ))}
      {children}
    </div>
  );
}

interface NavItemProps extends Omit<useRender.ComponentProps<"a">, "children"> {
  /** 移動先の名前 */
  label: string;
  /** 名前の左に出すアイコン。細い帯と、スマホの下の並びでは、アイコンの下に名前を小さく出します */
  icon: ReactNode;
  /** アイコンの代わりに、色のタイルに入れずに出す画像（いまの利用者の Avatar など） */
  image?: ReactNode;
  /** 機能の色 */
  tone?: Tone;
  /** いま開いている画面か */
  current?: boolean;
  /** 右に出す数（未読など） */
  count?: number;
  /** 名前の右の端に出す印（Menu を開く項目の山形など）。細い帯と、スマホの下の並びでは出しません */
  end?: ReactNode;
}

/** ナビの項目です。機能ごとに色を変えると、アイコンだけの細い帯でも見分けられます。render でルーターのリンクを渡せます。href も render も渡さなければボタンになり、Menu の trigger に置けます */
export function NavItem({
  label,
  icon,
  image,
  tone = "neutral",
  current = false,
  count,
  end,
  render,
  ...props
}: NavItemProps) {
  const { look, close } = useContext(NavContext);
  const isBar = look === "bar";
  const isCollapsed = look !== "list";
  // 開いている行の光も、アイコンと同じ機能の色にする
  const light = { "data-tone": tone };
  const body = (
    <>
      {image ? (
        <span aria-hidden className="flex shrink-0">
          {image}
        </span>
      ) : isBar ? (
        <span aria-hidden className={cn("flex", current && "text-tone-ink")}>
          {icon}
        </span>
      ) : (
        <IconTile tone={tone} active={current}>
          {icon}
        </IconTile>
      )}
      {isCollapsed ? (
        <span className={NAV_BAR_NAME}>{label}</span>
      ) : (
        <span className="min-w-0 flex-1 break-words text-left leading-snug [line-break:strict]">{label}</span>
      )}
      {!isCollapsed && count !== undefined && count > 0 && <span className="count-chip mr-1.5">{count}</span>}
      {!isCollapsed && end && (
        <span aria-hidden className="mr-1.5 flex shrink-0 [&_svg]:size-4">
          {end}
        </span>
      )}
      {isCollapsed && count !== undefined && count > 0 && (
        <span className="absolute top-0.5 left-[calc(50%+0.625rem)] min-w-4 rounded-full bg-muted px-1 text-center text-2xs text-foreground tabular-nums">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </>
  );
  const isButton = render === undefined && props.href === undefined;
  const link = useRender({
    defaultTagName: isButton ? "button" : "a",
    // render の要素に名前を書いても、項目の組み立て（アイコンと件数）を上書きしない
    render:
      render && typeof render !== "function"
        ? withChildren(render as ReactElement<Record<string, unknown>>, body)
        : render,
    props: mergeProps<"a">(
      {
        "aria-label": isCollapsed ? [label, count || null].filter(Boolean).join(" ") : undefined,
        ...light,
        ...(isButton && { type: "button" }),
        "aria-current": current ? "page" : undefined,
        onClick: close,
        className: isBar
          ? cn(NAV_BAR_ITEM, navLight(current))
          : cn(
              "focus-ring group/nav relative flex min-h-11 w-full shrink-0 cursor-pointer items-center gap-3 rounded-lg px-1.5 py-1.5 text-sm transition-[background-color,color] duration-(--duration-fast) -outline-offset-2!",
              current ? "tone-beam font-bold" : "text-muted-foreground hover:bg-hover hover:text-foreground",
              // 幅を狭めても名前は省略せず、折り返して全部読めるようにする。
              // 細い帯でも、アイコンの下に名前を小さく出す（指で使う画面には、ポインターを乗せて出る説明がない）
              isCollapsed && "min-h-14 flex-col justify-center gap-1 px-0",
            ),
        children: body,
      },
      props,
    ),
  });
  if (look !== "rail") return link;
  return (
    <Tooltip text={label} side="right">
      {link as ReactElement<Record<string, unknown>>}
    </Tooltip>
  );
}

interface NavSectionProps {
  /** 分野の名前 */
  label: string;
  /** 名前の左に出すアイコン */
  icon: ReactNode;
  /** 機能の色。親の NavItem と同じ色にすると、続きだと分かります */
  tone?: Tone;
  /** 中の項目の数。閉じている間だけ出します */
  count?: number;
  /** いまのページが、この中にあるか。true になると開きます */
  current?: boolean;
  open?: boolean;
  /** 省くと、current のときだけ開いた状態で始まります */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** 中の項目（NavSubItem の並び） */
  children: ReactNode;
}

/** 分野の中の項目。いまの項目の光は 1 つだけで、別の項目に移ると、そこまで滑る */
function NavSectionItems({ children }: { children: ReactNode }) {
  const list = useRef<HTMLDivElement>(null);
  const light = useRef<HTMLSpanElement>(null);
  // 光を、いまの項目の位置に合わせる。slide が false のときは、滑らせずにその場へ移す
  const place = useCallback((slide: boolean) => {
    const item = list.current?.querySelector<HTMLElement>("[aria-current=page]");
    const mark = light.current;
    if (!mark) return;
    const wasOn = mark.dataset.on !== undefined;
    if (!item) {
      delete mark.dataset.on;
      return;
    }
    // 光がなかった所にともるときは、上の端から滑らせず、その場に出す
    const isInstant = !wasOn || !slide;
    if (isInstant) mark.style.transition = "none";
    mark.style.translate = `0 ${item.offsetTop}px`;
    mark.style.height = `${item.offsetHeight}px`;
    mark.dataset.on = "";
    if (isInstant) {
      mark.getBoundingClientRect();
      mark.style.transition = "";
    }
  }, []);
  useLayoutEffect(() => place(true));
  // 描いた後に行の高さが変わっても（幅の変化や書体の読み込みで、名前の折り返しが変わる）、光を付いて行かせる。
  // 測った位置を覚えたままにすると、折り返した行より下で、光が別の行に重なる
  useLayoutEffect(() => {
    const element = list.current;
    if (!element || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => place(false));
    observer.observe(element);
    return () => observer.disconnect();
  }, [place]);
  return (
    <div
      ref={list}
      className="relative flex flex-col pb-2 before:absolute before:top-0 before:bottom-2 before:left-5.25 before:w-px before:bg-[color-mix(in_oklab,var(--tone)_38%,transparent)]"
    >
      <span
        ref={light}
        aria-hidden
        className="tone-beam pointer-events-none absolute top-0 right-0 left-5.25 rounded-r-md opacity-0 transition-[translate,opacity] duration-(--duration-slow) ease-out-strong before:absolute before:inset-y-1 before:-left-px before:w-0.75 before:rounded-full before:bg-tone before:shadow-[0_0_10px_0_var(--tone)] data-on:opacity-100"
      />
      {children}
    </div>
  );
}

/**
 * ナビの中の、開閉できるまとまりです。項目が多いときに、分野ごとに分けます。
 * 中を送っている間も、分野の名前は上に残ります。細い帯では横に、スマホの下の並びでは上に開いて選びます
 */
export function NavSection({
  label,
  icon,
  tone = "primary",
  count,
  current = false,
  open,
  defaultOpen = current,
  onOpenChange,
  children,
}: NavSectionProps) {
  const { look, close } = useContext(NavContext);
  const [isOpen, setIsOpen] = useValue(open, defaultOpen, onOpenChange);
  // 検索やリンクで中の項目に移ったときも、開いて見せる
  const [wasCurrent, setWasCurrent] = useState(current);
  if (current !== wasCurrent) {
    setWasCurrent(current);
    if (current && !isOpen) setIsOpen(true);
  }
  const [isPopped, setIsPopped] = useState(false);
  if (look !== "list")
    return (
      <Popover
        side={look === "bar" ? "top" : "right"}
        align={look === "bar" ? "center" : "start"}
        title={label}
        open={isPopped}
        onOpenChange={setIsPopped}
        trigger={
          <button
            type="button"
            data-tone={tone}
            data-current={current ? "" : undefined}
            className={cn(
              look === "bar"
                ? NAV_BAR_ITEM
                : "focus-ring -outline-offset-2! flex min-h-14 w-full shrink-0 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg px-0 py-1.5 transition-[background-color,color] duration-(--duration-fast) [&_svg]:size-4.5",
              navLight(current),
            )}
          >
            <span aria-hidden className={cn(current && "text-tone-ink")}>
              {icon}
            </span>
            <span className={NAV_BAR_NAME}>{label}</span>
          </button>
        }
      >
        {(hide) => (
          <NavContext
            value={{
              look: "list",
              close: () => {
                hide();
                close();
              },
            }}
          >
            <div data-tone={tone} className="-ml-3">
              <NavSectionItems>{children}</NavSectionItems>
            </div>
          </NavContext>
        )}
      </Popover>
    );
  return (
    <Collapsible.Root open={isOpen} onOpenChange={setIsOpen} data-tone={tone} className="relative shrink-0">
      <Collapsible.Trigger
        className={cn(
          "focus-ring -outline-offset-2! group/section flex min-h-9.5 w-full cursor-pointer items-center gap-3 rounded-lg py-1.5 pr-1.5 pl-3 text-left text-sm transition-[background-color,color] duration-(--duration-fast) [&_svg]:shrink-0",
          isOpen || current ? "font-bold text-foreground" : "text-muted-foreground hover:text-foreground",
          // 中を送っている間も、どの分野かが分かるように上に残す。下の項目が透けないよう、ナビの面の色を敷く
          isOpen && "in-data-nav:sticky in-data-nav:-top-2 in-data-nav:z-1 in-data-nav:bg-frame",
          "hover:bg-[image:linear-gradient(var(--hover),var(--hover))]",
        )}
      >
        <span
          aria-hidden
          className={cn(
            "flex size-5 items-center justify-center transition-[color] duration-(--duration-base) [&_svg]:size-4.5",
            (isOpen || current) && "text-tone-ink",
          )}
        >
          {icon}
        </span>
        <span className="min-w-0 flex-1 break-words leading-snug [line-break:strict]">{label}</span>
        {count !== undefined && (
          <span
            className={cn("count-chip transition-[opacity] duration-(--duration-base)", isOpen && "opacity-0")}
            aria-hidden={isOpen}
          >
            {count}
          </span>
        )}
        <ChevronDown
          aria-hidden
          className={cn(
            "size-4 text-muted-foreground transition-[rotate,color] duration-(--duration-base) ease-standard group-hover/section:text-foreground",
            isOpen && "rotate-180",
          )}
        />
      </Collapsible.Trigger>
      <Collapsible.Panel className="group/panel h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-(--duration-base) ease-standard data-ending-style:h-0 data-starting-style:h-0">
        <div className="transition-[opacity,translate] duration-(--duration-slow) ease-out-strong group-data-ending-style/panel:-translate-y-2 group-data-starting-style/panel:-translate-y-2 group-data-ending-style/panel:opacity-0 group-data-starting-style/panel:opacity-0">
          <NavSectionItems>{children}</NavSectionItems>
        </div>
      </Collapsible.Panel>
    </Collapsible.Root>
  );
}

interface NavSubItemProps extends Omit<useRender.ComponentProps<"a">, "children"> {
  /** 移動先の名前 */
  label: string;
  /** いま開いている画面か */
  current?: boolean;
  /** 名前の右に添える短い印（Badge・件数など）。名前と一緒に読み上げます */
  end?: ReactNode;
}

/** NavSection の中の項目です。render でルーターのリンクを渡せます */
export function NavSubItem({ label, current = false, end, render, ...props }: NavSubItemProps) {
  const { close } = useContext(NavContext);
  const body =
    end === undefined ? (
      label
    ) : (
      <>
        <span className="min-w-0 flex-1">{label}</span>
        {/* 印は太字にしない（いまの項目でも、名前だけを強くする） */}
        <span className="flex shrink-0 items-center font-normal text-muted-foreground text-xs tabular-nums">{end}</span>
      </>
    );
  return useRender({
    defaultTagName: "a",
    render:
      render && typeof render !== "function"
        ? withChildren(render as ReactElement<Record<string, unknown>>, body)
        : render,
    props: mergeProps<"a">(
      {
        "aria-current": current ? "page" : undefined,
        onClick: close,
        className: cn(
          "focus-ring -outline-offset-2! relative ml-5.5 flex min-h-8 items-center gap-2 rounded-r-md py-1 pr-2 pl-4.5 text-sm leading-snug wrap-anywhere transition-[background-color,color] duration-(--duration-fast) pointer-coarse:min-h-10",
          current ? "font-bold text-foreground" : "text-muted-foreground hover:bg-hover hover:text-foreground",
        ),
        children: body,
      },
      props,
    ),
  });
}
