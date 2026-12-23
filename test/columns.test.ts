import { describe, expect, it } from "vitest";
import { columnsFor } from "../src/lib/columns";

describe("columnsFor", () => {
  it("最後の段に 1 つだけ残らない列数にする", () => {
    expect(columnsFor(4, 3)).toBe(2);
    expect(columnsFor(5, 4)).toBe(3);
    expect(columnsFor(6, 5)).toBe(4);
    expect(columnsFor(8, 7)).toBe(6);
  });

  it("入りきるときは、入る数のまま", () => {
    expect(columnsFor(2, 4)).toBe(4);
    expect(columnsFor(4, 4)).toBe(4);
  });

  it("避けられないときは、入る数のまま", () => {
    expect(columnsFor(5, 2)).toBe(2);
    expect(columnsFor(3, 1.8)).toBe(1);
  });
});
