import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { toneAt, TONES } from "../src/lib/tone";
import { DEFAULT_THEME, parseTheme, THEMES } from "../src/theme/themes";

describe("parseTheme", () => {
  it("保存した値を読む", () =>
    expect(parseTheme('{"theme":"kon","mode":"light"}')).toEqual({ theme: "kon", mode: "light" }));
  it.each([null, "", "壊れた値", "3", '{"theme":"ない","mode":"ない"}'])("読めない値（%s）は既定にする", (raw) =>
    expect(parseTheme(raw)).toEqual(DEFAULT_THEME),
  );
});

/*
 * tokens.css の値を、テーマ × ライト / ダークごとに計算して、文字と地の差を確かめる。
 * 値を替えたときに、どれか 1 つのテーマだけ読めなくなるのを防ぐ
 */
const css = readFileSync(new URL("../src/styles/tokens.css", import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
type Vars = Record<string, string>;

/** selector に当てはまる宣言を、書いた順に重ねる */
function collect(matches: (selector: string) => boolean): Vars {
  const vars: Vars = {};
  for (const [, selectors, body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (!selectors.split(",").some((selector) => matches(selector.trim()))) continue;
    for (const [, name, value] of body.matchAll(/(--[\w-]+):\s*([^;]+);/g)) vars[name] = value.trim();
  }
  return vars;
}

type Lab = [l: number, a: number, b: number];

function resolve(vars: Vars, value: string): string {
  const next = value.replace(/var\((--[\w-]+)\)/g, (_, name: string) => {
    if (!(name in vars)) throw new Error(`${name} がない`);
    return resolve(vars, vars[name]);
  });
  return next.replace(/calc\(([\d.]+) \* ([\d.]+)\)/g, (_, a: string, b: string) => String(Number(a) * Number(b)));
}

function lab(vars: Vars, name: string): Lab {
  const value = resolve(vars, `var(${name})`);
  const color = /^oklch\(([\d.]+) ([\d.]+) ([\d.]+)\)$/.exec(value);
  if (!color) throw new Error(`${name} を読めない: ${value}`);
  const [l, c, h] = color.slice(1).map(Number);
  return [l, c * Math.cos((h * Math.PI) / 180), c * Math.sin((h * Math.PI) / 180)];
}

const mix = (top: Lab, base: Lab, ratio: number) => top.map((value, i) => value * ratio + base[i] * (1 - ratio)) as Lab;

/** 相対輝度。画面に出せない色は、出せる範囲に切り詰める（ブラウザと近い値になる） */
function luminance([l, a, b]: Lab): number {
  const x = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const y = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const z = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const clip = (value: number) => Math.min(1, Math.max(0, value));
  return (
    0.2126 * clip(4.0767416621 * x - 3.3077115913 * y + 0.2309699292 * z) +
    0.7152 * clip(-1.2684380046 * x + 2.6097574011 * y - 0.3413193965 * z) +
    0.0722 * clip(-0.0041960863 * x - 0.7034186147 * y + 1.707614701 * z)
  );
}

function contrast(a: Lab, b: Lab): number {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (high + 0.05) / (low + 0.05);
}

const CASES = THEMES.flatMap((theme) => ["light", "dark"].map((mode) => [theme.id, mode] as const));

describe.each(CASES)("%s の %s", (theme, mode) => {
  const applies = (selector: string) =>
    selector === ":root" || selector === `:root[data-theme="${theme}"]` || (mode === "dark" && selector === ".dark");
  const vars = collect(applies);
  const at = (name: string) => lab(vars, name);

  it.each(["--background", "--card", "--popover", "--muted"])("%s の上の文字が読める", (surface) => {
    expect(contrast(at("--foreground"), at(surface))).toBeGreaterThan(7);
    expect(contrast(at("--muted-foreground"), at(surface))).toBeGreaterThan(4.5);
  });
  it("塗りのボタンの文字と、文字に使うプライマリカラーが読める", () => {
    expect(contrast(at("--primary-foreground"), at("--primary"))).toBeGreaterThan(4.5);
    expect(contrast(at("--primary-ink"), at("--card"))).toBeGreaterThan(4.5);
    expect(contrast(at("--primary-ink"), mix(at("--primary"), at("--card"), 0.18))).toBeGreaterThan(4.5);
  });
  it("元に戻せない操作の塗りと、エラー・増減の文字が読める", () => {
    expect(contrast(at("--primary-foreground"), at("--danger"))).toBeGreaterThan(4.5);
    for (const name of ["--danger-ink", "--gain"]) expect(contrast(at(name), at("--card"))).toBeGreaterThan(4.5);
  });
  it.each([...TONES, "primary", "success", "warning", "danger", "info"])("色 %s の文字が読める", (tone) => {
    const toned = collect((selector) => applies(selector) || selector === `[data-tone="${tone}"]`);
    expect(contrast(lab(toned, "--tone-ink"), at("--background"))).toBeGreaterThan(4.5);
    expect(contrast(lab(toned, "--tone-ink"), mix(lab(toned, "--tone"), at("--card"), 0.18))).toBeGreaterThan(4);
  });
});

describe("toneAt", () => {
  it("人数が色の数を超えたら、先頭に戻る", () => expect(toneAt(TONES.length)).toBe(TONES[0]));
});
