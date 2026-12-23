import { describe, expect, it } from "vitest";
import { matchesHotkey } from "../src/lib/hotkey";
import { fitKeys } from "../src/lib/row-keys";

const press = (key: string, modifiers: object = {}) => ({
  key,
  ctrlKey: false,
  metaKey: false,
  shiftKey: false,
  altKey: false,
  ...modifiers,
});

describe("ショートカット", () => {
  it("mod は Ctrl でも ⌘ でもよい", () => {
    expect(matchesHotkey(press("k", { ctrlKey: true }), "mod+k")).toBe(true);
    expect(matchesHotkey(press("k", { metaKey: true }), "mod+k")).toBe(true);
    expect(matchesHotkey(press("k"), "mod+k")).toBe(false);
  });
  it("指定していない修飾キーがあれば当てはまらない", () => {
    expect(matchesHotkey(press("S", { ctrlKey: true, shiftKey: true }), "mod+s")).toBe(false);
    expect(matchesHotkey(press("S", { ctrlKey: true, shiftKey: true }), "mod+shift+s")).toBe(true);
    expect(matchesHotkey(press("Escape"), "escape")).toBe(true);
  });
});

describe("行の key", () => {
  it("足りない分を振り、余りを外す", () => {
    expect(fitKeys([], 2, 0)).toEqual({ keys: [0, 1], next: 2 });
    expect(fitKeys([0, 1], 3, 2)).toEqual({ keys: [0, 1, 2], next: 3 });
    expect(fitKeys([0, 1, 2], 1, 3)).toEqual({ keys: [0], next: 3 });
  });
});
