import { describe, expect, test } from "vitest";
import { canSaveAll, dirtyOf, saveAll } from "../src/lib/leave-guard";

describe("leave-guard", () => {
  test("変更のある入力だけを数える", () => {
    expect(dirtyOf([{ dirty: true }, { dirty: false }])).toHaveLength(1);
  });
  test("保存の操作がない入力が混じると、まとめて保存できない", () => {
    expect(canSaveAll([{ dirty: true, onSave: () => true }])).toBe(true);
    expect(canSaveAll([{ dirty: true }])).toBe(false);
  });
  test("失敗が出たら、残りは保存しない", async () => {
    const saved: number[] = [];
    const done = await saveAll([
      { dirty: true, onSave: () => saved.push(1) },
      { dirty: true, onSave: async () => false },
      { dirty: true, onSave: () => saved.push(3) },
    ]);
    expect(done).toBe(false);
    expect(saved).toEqual([1]);
  });
  test("await の前に投げた例外も失敗にして、残りは保存しない", async () => {
    const saved: number[] = [];
    const done = await saveAll([
      {
        dirty: true,
        onSave: () => {
          throw new Error("x");
        },
      },
      { dirty: true, onSave: () => saved.push(2) },
    ]);
    expect(done).toBe(false);
    expect(saved).toEqual([]);
  });
  test("例外と保存できない理由は、失敗にする", async () => {
    const throws = async () => {
      throw new Error("x");
    };
    expect(await saveAll([{ dirty: true, onSave: throws }])).toBe(false);
    expect(await saveAll([{ dirty: true, onSave: () => true, blockedReason: "x" }])).toBe(false);
    expect(await saveAll([{ dirty: true, onSave: () => undefined }])).toBe(true);
  });
});
