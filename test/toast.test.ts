import { afterEach, describe, expect, it, vi } from "vitest";
import { toast, toastManager } from "../src/lib/toast";

/** 追加した通知の id を順に返し、閉じるときの処理を控える */
function watch() {
  let next = 0;
  const closes = new Map<string, () => void>();
  const add = vi.spyOn(toastManager, "add").mockImplementation((options) => {
    const id = options.id ?? `t${next++}`;
    closes.set(id, () => options.onClose?.());
    return id;
  });
  const update = vi.spyOn(toastManager, "update").mockImplementation(() => {});
  return { add, update, closes };
}

afterEach(() => vi.restoreAllMocks());

describe("toast を出しておく時間", () => {
  it("duration を渡すと、種類の決まりより優先する", () => {
    const { add } = watch();
    toast.warning("容量が残りわずかです", { duration: 20000 });
    expect(add).toHaveBeenLastCalledWith(expect.objectContaining({ timeout: 20000 }));
    toast.error("保存できませんでした", { duration: 3000 });
    expect(add).toHaveBeenLastCalledWith(expect.objectContaining({ timeout: 3000 }));
  });
  it("Infinity は、閉じるまで出す", () => {
    const { add } = watch();
    toast.info("再起動が必要です", { duration: Number.POSITIVE_INFINITY });
    expect(add).toHaveBeenLastCalledWith(expect.objectContaining({ timeout: 0 }));
  });
});

describe("toast の回数の数え方", () => {
  it("同じ通知は、積まずに数える", () => {
    const { add, update } = watch();
    const first = toast.success("保存しました");
    expect(toast.success("保存しました")).toBe(first);
    expect(add).toHaveBeenCalledTimes(1);
    expect(update).toHaveBeenLastCalledWith(first, expect.objectContaining({ data: { count: 2 } }));
  });
  it("閉じられた後に置き換えても、同じ id で出し直す", () => {
    const { add, closes } = watch();
    const id = toast.loading("書き出しています");
    closes.get(id)?.();
    toast.error("書き出せませんでした", { id });
    expect(add).toHaveBeenLastCalledWith(expect.objectContaining({ id, type: "danger", timeout: 0 }));
  });
  it("id で中身を置き換えた通知は、前の文では数えない", () => {
    const { add, update, closes } = watch();
    const old = toast.info("読み込みました");
    toast.success("書き出しました", { id: old });
    expect(update).not.toHaveBeenCalled();
    expect(add).toHaveBeenLastCalledWith(expect.objectContaining({ id: old, data: {} }));
    const fresh = toast.info("読み込みました");
    expect(fresh).not.toBe(old);
    expect(add).toHaveBeenCalledTimes(3);
    // 置き換えた古い通知が閉じても、新しい通知の回数は残る
    closes.get(old)?.();
    expect(toast.info("読み込みました")).toBe(fresh);
  });
});
