import { describe, expect, it, vi } from "vitest";
import { keepOnIme } from "../src/components/ui/overlay-parts";

const press = (reason: string, isComposing: boolean) => ({
  reason,
  event: { isComposing } as unknown as Event,
  cancel: vi.fn<() => void>(),
});

describe("Dialog・Sheet・Popover を閉じる Esc", () => {
  it("変換を取り消す Esc では閉じない", () => {
    const set = vi.fn<(open: boolean) => void>();
    const details = press("escape-key", true);
    keepOnIme(set)(false, details);
    expect(set).not.toHaveBeenCalled();
    expect(details.cancel).toHaveBeenCalledOnce();
  });
  it("変換中でない Esc と、ほかの閉じ方では閉じる", () => {
    const set = vi.fn<(open: boolean) => void>();
    keepOnIme(set)(false, press("escape-key", false));
    keepOnIme(set)(false, press("outside-press", true));
    expect(set.mock.calls).toEqual([[false], [false]]);
  });
});
