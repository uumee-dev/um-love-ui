import { Toast as Base } from "@base-ui/react/toast";
import { X } from "lucide-react";
import { type ReactNode, useEffect, useState } from "react";
import { toastManager } from "../../lib/toast";
import type { StatusTone } from "../../lib/tone";
import { useMessages } from "../../locale/use-messages";
import { Button } from "./button";
import { IconButton } from "./icon-button";
import { Spinner } from "./spinner";
import { StatusIcon } from "./status-icon";

/** 画面の下の端から空ける量（px）と、通知どうしを重ねない間隔 */
const EDGE = 12;
const GAP = 8;

/**
 * 通知を、下の操作（data-toast-avoid の帯）に重ねないために、下の端から何 px 上げるか。
 * 帯は出たり消えたりするので、通知が出ている間だけ測り続ける
 */
function useToastBottom(viewport: HTMLDivElement | null, isShown: boolean) {
  const [bottom, setBottom] = useState(EDGE);
  useEffect(() => {
    if (!viewport || !isShown) return;
    const measure = () => {
      const { left, right } = viewport.getBoundingClientRect();
      const height = viewport.firstElementChild?.getBoundingClientRect().height ?? 0;
      const bars = [...document.querySelectorAll("[data-toast-avoid]")]
        .filter((bar) => !bar.closest("[inert]"))
        .map((bar) => bar.getBoundingClientRect())
        .filter((bar) => bar.height > 0 && bar.left < right && bar.right > left)
        .toSorted((a, b) => b.bottom - a.bottom);
      let next = EDGE;
      for (const bar of bars) {
        const low = window.innerHeight - next;
        if (bar.top < low && bar.bottom > low - height) next = window.innerHeight - bar.top + GAP;
      }
      setBottom(Math.round(next));
      // 通知の下に隠れた中身も、上まで送って読めるように、スクロールする所の下に同じ分の余白を足す
      document.documentElement.style.setProperty("--toast-space", `${Math.round(height + GAP)}px`);
    };
    measure();
    const timer = window.setInterval(measure, 150);
    return () => {
      window.clearInterval(timer);
      document.documentElement.style.removeProperty("--toast-space");
    };
  }, [viewport, isShown]);
  return bottom;
}

/** 同じ通知が続いた回数 */
const countOf = (data: unknown) => (data as { count?: number } | undefined)?.count ?? 1;

function ToastViewport() {
  const words = useMessages();
  const { toasts } = Base.useToastManager();
  const [viewport, setViewport] = useState<HTMLDivElement | null>(null);
  const bottom = useToastBottom(viewport, toasts.length > 0);
  return (
    // 上の帯と、引き出しの見出しを塞がないように、下に出す。隅では気付かないので、画面の中央に置く
    <Base.Viewport
      ref={setViewport}
      style={{ bottom }}
      className="fixed inset-x-3 z-70 mx-auto h-(--toast-frontmost-height) max-w-lg outline-none transition-[bottom] duration-(--duration-base)"
    >
      {toasts.map((item) => (
        <Base.Root
          key={item.id}
          toast={item}
          data-tone={item.type === "loading" ? "neutral" : item.type}
          swipeDirection={["down", "left"]}
          className="absolute inset-x-0 bottom-0 z-[calc(100-var(--toast-index))] h-(--toast-height) not-data-expanded:h-(--toast-frontmost-height) origin-bottom translate-x-(--toast-swipe-movement-x) transition-[translate,scale,opacity,height] duration-(--duration-slow) ease-standard not-data-expanded:translate-y-[calc(var(--toast-index)*-0.6rem+var(--toast-swipe-movement-y))] not-data-expanded:scale-[calc(1-var(--toast-index)*0.05)] data-expanded:translate-y-[calc(var(--toast-offset-y)*-1-var(--toast-index)*0.5rem+var(--toast-swipe-movement-y))] data-ending-style:translate-y-4 data-starting-style:translate-y-full data-ending-style:opacity-0 data-limited:opacity-0 data-starting-style:opacity-0"
        >
          {/* 重なっている間は、後ろの通知も前の通知の高さにそろえ、はみ出す中身は切る */}
          <Base.Content className="surface-toast relative flex h-full items-center gap-3 overflow-hidden py-2.5 pr-2.5 pl-3 transition-opacity duration-(--duration-base) data-behind:not-data-expanded:*:opacity-0">
            {/* 種類か回数が替わるたびに、描き直して光らせる */}
            <span
              key={`${item.type} ${countOf(item.data)}`}
              aria-hidden
              className="pointer-events-none absolute inset-0 animate-[toast-flash_calc(var(--duration-slow)*2)_var(--ease-out-strong)] bg-tone opacity-0"
            />
            <span className="relative flex size-9 shrink-0 items-center justify-center rounded-full bg-tone/25">
              {item.type === "loading" ? (
                <Spinner size="md" label={words.toast.busy} />
              ) : (
                <StatusIcon tone={item.type as StatusTone} />
              )}
            </span>
            <div className="relative min-w-0 flex-1 wrap-anywhere">
              <div>
                <Base.Title className="inline font-bold" />
                {countOf(item.data) > 1 && (
                  <span className="pl-2 font-bold text-sm text-tone-ink tabular-nums">×{countOf(item.data)}</span>
                )}
              </div>
              <Base.Description className="text-foreground/80 text-sm leading-relaxed" />
              {item.actionProps && item.description && (
                <div className="pt-2">
                  <Base.Action render={<Button size="sm" />} />
                </div>
              )}
            </div>
            {/* 説明がなければ題と同じ行に置いて低くし、あるときは文の幅を狭めないように下に置く */}
            {item.actionProps && !item.description && (
              <Base.Action className="relative" render={<Button size="sm" />} />
            )}
            <Base.Close render={<IconButton label={words.close} icon={<X />} size="sm" />} />
          </Base.Content>
        </Base.Root>
      ))}
    </Base.Viewport>
  );
}

/** toast で出した通知を描きます。アプリの根元に 1 つ置きます */
export function ToastProvider({ children }: { children: ReactNode }) {
  return (
    <>
      {/* 受け手がない間の通知は捨てられる。children の最初の effect が出す通知も受け取れるように、先に置く */}
      <Base.Provider toastManager={toastManager} limit={3}>
        <Base.Portal>
          <ToastViewport />
        </Base.Portal>
      </Base.Provider>
      {children}
    </>
  );
}
