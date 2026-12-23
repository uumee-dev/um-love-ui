import { describe, expect, it } from "vitest";
import { formatBytes, matchesAccept, sortFiles } from "../src/lib/file";

const file = (name: string, size = 10, type = "") => ({ name, size, type, lastModified: 1 });

describe("ファイル", () => {
  it("大きさを読める単位にする", () => {
    expect(formatBytes(512)).toBe("512 B");
    expect(formatBytes(1536)).toBe("1.5 KB");
    expect(formatBytes(5 * 1024 * 1024)).toBe("5 MB");
    expect(formatBytes(5 * 1024 * 1024, true)).toBe("5.0 MB");
    expect(formatBytes(1600 * 1024 * 1024, true)).toBe("1.6 GB");
  });
  it("accept は拡張子と MIME のどちらでも書ける", () => {
    expect(matchesAccept(file("A.PDF"), ".pdf")).toBe(true);
    expect(matchesAccept(file("a.png", 1, "image/png"), "image/*")).toBe(true);
    expect(matchesAccept(file("a.txt", 1, "text/plain"), "image/*,.pdf")).toBe(false);
  });
  it("受け取れないものは、理由を付けて返す", () => {
    const { accepted, rejected } = sortFiles(
      [file("a.jpg"), file("b.txt"), file("c.jpg", 999), file("held.jpg"), file("d.jpg"), file("e.jpg")],
      [file("held.jpg")],
      { accept: ".jpg", maxSize: 100, maxFiles: 3 },
    );
    expect(accepted.map((item) => item.name)).toEqual(["a.jpg", "d.jpg"]);
    expect(rejected.map((item) => item.file.name)).toEqual(["b.txt", "c.jpg", "held.jpg", "e.jpg"]);
    expect(rejected.every((item) => item.reason)).toBe(true);
  });
});
