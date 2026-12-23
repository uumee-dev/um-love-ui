import { Toast } from "@base-ui/react/toast";
import type { StatusTone } from "./tone";

/** 描くのは ToastProvider。コンポーネントの外からも呼べるよう、ここで 1 つだけ持つ */
export const toastManager: ReturnType<typeof Toast.createToastManager> = Toast.createToastManager();

interface ToastOptions {
  /** 見出しの下に添える 1 文 */
  description?: string;
  /** その場でできる操作（「元に戻す」など） */
  action?: { label: string; onClick: () => void };
  /** 前に出した通知の id。同じ場所の中身を置き換えます */
  id?: string;
  /** 出しておく時間（ミリ秒）。読むのに時間のかかる注意を、長めに出すときに渡します。Infinity にすると、閉じるまで出します */
  duration?: number;
}

/** 読み終わる長さ。操作があるときは、選ぶ時間を足す */
const READ_MS = 5000;
const ACTION_MS = 9000;

const timeoutOf = (kind: StatusTone | "loading", hasAction: boolean, duration?: number) => {
  if (duration !== undefined) return Number.isFinite(duration) ? duration : 0;
  if (kind === "loading" || kind === "danger") return 0;
  return hasAction ? ACTION_MS : READ_MS;
};

/** いま出ている通知（中身が同じかを見るため） */
const open = new Map<string, { id: string; count: number }>();

function show(
  kind: StatusTone | "loading",
  title: string,
  { description, action, id, duration }: ToastOptions = {},
): string {
  let toastId = id ?? "";
  const content = {
    title,
    description,
    type: kind,
    // 0 は、閉じるか置き換えるまで出す。失敗は、読み落とすと困るので自分では消さない
    timeout: timeoutOf(kind, action !== undefined, duration),
    actionProps: action && {
      children: action.label,
      // 操作した通知は役目が終わるので閉じる（先に閉じて、操作が出す次の通知を消さない）
      onClick: () => {
        toastManager.close(toastId);
        action.onClick();
      },
    },
  };
  if (id !== undefined) {
    // 中身が替わるので、前の文では数えない。数の印も消す
    for (const [key, item] of open) if (item.id === id) open.delete(key);
    // update ではなく add に id を渡す。出ていれば置き換わり、使う人が閉じた後なら出し直す（失敗が伝わらないままにしない）
    toastManager.add({ ...content, id, data: {} });
    return id;
  }
  // 同じ通知が続いたら、積まずに回数を数える。操作は 1 件ごとに違うので、まとめない
  const key = action || kind === "loading" ? undefined : JSON.stringify([kind, title, description]);
  const same = key === undefined ? undefined : open.get(key);
  if (same) {
    same.count += 1;
    toastManager.update(same.id, { ...content, data: { count: same.count } });
    return same.id;
  }
  toastId = toastManager.add({
    ...content,
    // 閉じるのは置き換えた後の古い通知かもしれないので、自分が数えられているときだけ消す
    onClose: () => key !== undefined && open.get(key)?.id === toastId && open.delete(key),
  });
  if (key !== undefined) open.set(key, { id: toastId, count: 1 });
  return toastId;
}

/** 操作の結果を、画面の下に数秒だけ出します。失敗は、閉じるまで残ります。戻り値の id を渡すと、同じ通知を置き換えられます */
export const toast = {
  /** 成功の通知を出し、通知の id を返します。数秒で消えます */
  success: (title: string, options?: ToastOptions) => show("success", title, options),
  /** 失敗の通知を出し、通知の id を返します。閉じるまで残ります */
  error: (title: string, options?: ToastOptions) => show("danger", title, options),
  /** お知らせの通知を出し、通知の id を返します。数秒で消えます */
  info: (title: string, options?: ToastOptions) => show("info", title, options),
  /** 注意の通知を出し、通知の id を返します。数秒で消えます */
  warning: (title: string, options?: ToastOptions) => show("warning", title, options),
  /** 終わるまで出し続けます。終わったら、id を渡して success か error に置き換えます */
  loading: (title: string, options?: ToastOptions) => show("loading", title, options),
  /** id の通知を閉じます */
  close: (id: string) => toastManager.close(id),
};
