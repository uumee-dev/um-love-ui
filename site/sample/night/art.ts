/*
 * 夜の街の店の絵。写真のファイルを持たず、SVG を組み立てて data URI にする。
 * 開いている間は看板と窓に灯りがともり、閉まると、同じ絵のまま灯りだけが消える
 */
import { GLYPHS } from "./glyphs";

const W = 1600;
const H = 900;
/** 地面の高さ。ここから下は、濡れた道に灯りが映る */
const GROUND = 700;

type Point = [number, number];

/** 同じ店は、いつも同じ絵になるように、決まった並びの乱数を使う */
function random(seed: number) {
  let now = seed * 7919 + 17;
  return () => {
    now = (now * 48271) % 2147483647;
    return now / 2147483647;
  };
}

const rect = (x: number, y: number, w: number, h: number, fill: string, more = "") =>
  `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="${fill}" ${more}/>`;
const circle = (x: number, y: number, r: number, fill: string, more = "") =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${more}/>`;
const path = (d: string, fill: string, more = "") => `<path d="${d}" fill="${fill}" ${more}/>`;
const linear = (id: string, stops: [number, string, number?][], isAcross = false) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="${isAcross ? 1 : 0}" y2="${isAcross ? 0 : 1}">${stops
    .map(([at, color, opacity = 1]) => `<stop offset="${at}" stop-color="${color}" stop-opacity="${opacity}"/>`)
    .join("")}</linearGradient>`;

/** 字を並べる。(x, y) は左上、size は 1 字の高さ */
function letters(text: string, x: number, y: number, size: number, fill: string, isVertical = false) {
  let at = 0;
  return [...text]
    .map((letter) => {
      const [width, d] = GLYPHS[letter];
      const scale = size / 100;
      const left = isVertical ? x + ((100 - width) / 2) * scale : x + at;
      const top = isVertical ? y + at : y;
      at += (isVertical ? 108 : width * 1.04) * scale;
      return `<path transform="translate(${left.toFixed(1)} ${top.toFixed(1)}) scale(${scale})" d="${d}" fill="${fill}"/>`;
    })
    .join("");
}
const widthOf = (text: string, size: number) =>
  [...text].reduce((sum, letter) => sum + GLYPHS[letter][0] * 1.04, 0) * (size / 100);

/** ネオン管。にじむ光・色・白い芯の 3 つを重ねる。消えている間は、管だけが残る */
function neon(d: string, color: string, isLit: boolean, width = 9) {
  const line = (w: number, stroke: string, more = "") =>
    `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
  if (!isLit) return line(width * 0.8, "#4a4360");
  return (
    line(width * 5, color, 'opacity=".55" filter="url(#g3)"') +
    line(width * 2.2, color, 'filter="url(#g1)"') +
    line(width, color) +
    line(width * 0.42, "#fff", 'opacity=".9"')
  );
}

/** 内側から光る看板 */
function board(
  text: string,
  x: number,
  y: number,
  size: number,
  {
    color,
    ink = "#fff",
    isVertical = false,
    isLit,
  }: { color: string; ink?: string; isVertical?: boolean; isLit: boolean },
) {
  const pad = size * 0.24;
  const w = (isVertical ? size : widthOf(text, size)) + pad * 2;
  const h = (isVertical ? [...text].length * size * 1.08 : size) + pad * 2;
  const face = rect(x, y, w, h, isLit ? color : "#2a2540", 'rx="6"');
  return (
    (isLit ? rect(x, y, w, h, color, 'opacity=".75" filter="url(#g3)"') : "") +
    face +
    (isLit ? rect(x, y, w, h, "url(#sheen)", 'rx="6"') : "") +
    letters(text, x + pad, y + pad, size, isLit ? ink : "#57506e", isVertical) +
    rect(x, y, w, h, "none", 'rx="6" stroke="#0a0816" stroke-width="4"')
  );
}

/** 提灯 */
function lantern(x: number, y: number, size: number, color: string, isLit: boolean, text?: string) {
  const w = size * 0.78;
  return (
    `<path d="M${x},${y - size * 0.9}V${y - size / 2}" stroke="#0a0816" stroke-width="3"/>` +
    (isLit ? circle(x, y, size * 0.9, color, 'opacity=".6" filter="url(#g3)"') : "") +
    `<ellipse cx="${x}" cy="${y}" rx="${w / 2}" ry="${size / 2}" fill="${isLit ? color : "#3a2c3f"}"/>` +
    (isLit ? `<ellipse cx="${x}" cy="${y}" rx="${w * 0.3}" ry="${size * 0.36}" fill="#ffe9b8" opacity=".55"/>` : "") +
    [-0.28, -0.1, 0.1, 0.28]
      .map(
        (at) =>
          `<path d="M${x - w * 0.46},${y + at * size}H${x + w * 0.46}" stroke="#0a0816" opacity=".22" stroke-width="2"/>`,
      )
      .join("") +
    rect(x - w * 0.24, y - size * 0.54, w * 0.48, size * 0.09, "#120d1e") +
    rect(x - w * 0.24, y + size * 0.46, w * 0.48, size * 0.09, "#120d1e") +
    (text
      ? letters(
          text,
          x - size * 0.19,
          y - size * 0.19 * [...text].length,
          size * 0.38,
          isLit ? "#2a0d12" : "#1b1428",
          true,
        )
      : "")
  );
}

/** 後ろ姿の大人。height は地面からの高さ */
function person(x: number, height: number, { color = "#0b0918", umbrella = "" } = {}) {
  const y = GROUND + 26;
  const h = height;
  return (
    path(
      `M${x - h * 0.12},${y} L${x - h * 0.1},${y - h * 0.42} Q${x - h * 0.17},${y - h * 0.72} ${x},${y - h * 0.8} Q${x + h * 0.17},${y - h * 0.72} ${x + h * 0.1},${y - h * 0.42} L${x + h * 0.12},${y} L${x + h * 0.02},${y} L${x},${y - h * 0.36} L${x - h * 0.02},${y}z`,
      color,
    ) +
    circle(x, y - h * 0.88, h * 0.075, color) +
    (umbrella
      ? `<path d="M${x + h * 0.08},${y - h * 0.5}V${y - h * 1.1}" stroke="${color}" stroke-width="4"/>` +
        path(
          `M${x - h * 0.32},${y - h * 0.98} Q${x + h * 0.08},${y - h * 1.42} ${x + h * 0.48},${y - h * 0.98} Q${x + h * 0.28},${y - h * 1.04} ${x + h * 0.08},${y - h * 0.98} Q${x - h * 0.12},${y - h * 1.04} ${x - h * 0.32},${y - h * 0.98}z`,
          umbrella,
        )
      : "")
  );
}

/** 店の中に見えるもの。窓の左下を基準に描く */
type Inside = "bottles" | "tables" | "shelves" | "discs" | "stage" | "posters" | "bread" | "steam";

function inside(kind: Inside, x: number, y: number, w: number, h: number, next: () => number, tint: string) {
  const dark = "#1c0f1d";
  const row = (count: number, draw: (at: number, index: number) => string) =>
    Array.from({ length: count }, (_, index) => draw(x + ((index + 0.5) / count) * w, index)).join("");
  const guest = (at: number, size: number) =>
    circle(at, y + h - size * 1.12, size * 0.26, dark) +
    path(
      `M${at - size * 0.48},${y + h} Q${at - size * 0.46},${y + h - size * 0.8} ${at},${y + h - size * 0.84} Q${at + size * 0.46},${y + h - size * 0.8} ${at + size * 0.48},${y + h}z`,
      dark,
    );
  const lamps = (count: number) =>
    row(
      count,
      (at) =>
        `<path d="M${at},${y}V${y + h * 0.2}" stroke="${dark}" stroke-width="3"/>` +
        circle(at, y + h * 0.27, 26, "#fff2c4", 'opacity=".7" filter="url(#g1)"') +
        path(
          `M${at - 26},${y + h * 0.27} L${at - 9},${y + h * 0.18} H${at + 9} L${at + 26},${y + h * 0.27}z`,
          "#fff6dc",
        ),
    );
  switch (kind) {
    case "bottles": {
      const shelf = (top: number) =>
        rect(x, top, w, 5, dark) +
        row(Math.floor(w / 24), (at) => {
          const tall = h * (0.12 + next() * 0.1);
          const color = ["#ffd58a", "#7fe3ff", "#ff8fc8", "#b9a2ff", "#9af0c8"][Math.floor(next() * 5)];
          return (
            rect(at - 7, top - tall, 14, tall, color, 'opacity=".85" rx="3"') +
            rect(at - 3, top - tall - 9, 6, 10, color, 'opacity=".7"')
          );
        });
      return (
        shelf(y + h * 0.3) +
        shelf(y + h * 0.58) +
        guest(x + w * 0.2, h * 0.34) +
        guest(x + w * 0.48, h * 0.37) +
        guest(x + w * 0.8, h * 0.33)
      );
    }
    case "tables":
      return (
        lamps(Math.max(2, Math.round(w / 130))) +
        guest(x + w * 0.17, h * 0.4) +
        guest(x + w * 0.42, h * 0.42) +
        guest(x + w * 0.78, h * 0.39) +
        rect(x, y + h - h * 0.12, w, h * 0.12, dark)
      );
    case "shelves":
      return [0.24, 0.48, 0.72, 0.96]
        .map(
          (at) =>
            row(Math.floor(w / 13), (left) => {
              const tall = h * (0.12 + next() * 0.07);
              return rect(
                left - 5,
                y + h * at - tall,
                10,
                tall,
                ["#c96f4a", "#e6b45c", "#5a7f8f", "#8b4f6e", "#efe0c0", "#40645a"][Math.floor(next() * 6)],
              );
            }) + rect(x, y + h * at, w, 6, dark),
        )
        .join("");
    case "discs":
      return (
        row(
          Math.max(3, Math.round(w / 105)),
          (at) =>
            circle(at, y + h * 0.32, 36, "#120b1c") +
            circle(at, y + h * 0.32, 25, "none", 'stroke="#fff" stroke-opacity=".16" stroke-width="2"') +
            circle(at, y + h * 0.32, 12, tint),
        ) +
        guest(x + w * 0.26, h * 0.38) +
        guest(x + w * 0.66, h * 0.41) +
        rect(x, y + h - h * 0.1, w, h * 0.1, dark)
      );
    case "stage":
      return (
        [0.2, 0.5, 0.8]
          .map((at, index) =>
            path(
              `M${x + w * at},${y} L${x + w * (at - 0.22)},${y + h} H${x + w * (at + 0.22)}z`,
              ["#ff5fb0", "#8f7bff", "#4fd8ff"][index],
              'opacity=".38"',
            ),
          )
          .join("") + row(Math.floor(w / 46), (at, index) => guest(at, h * (0.3 + (index % 3) * 0.035)))
      );
    case "posters":
      return row(
        3,
        (at, index) =>
          rect(at - w * 0.13, y + h * 0.1, w * 0.26, h * 0.74, ["#ff7a59", "#54c7d9", "#f3c552"][index]) +
          circle(at, y + h * 0.38, w * 0.07, dark, 'opacity=".55"') +
          rect(at - w * 0.09, y + h * 0.66, w * 0.18, 8, dark, 'opacity=".55"'),
      );
    case "bread":
      return (
        lamps(3) +
        [0.68, 0.94]
          .map(
            (at) =>
              row(
                Math.floor(w / 62),
                (left) =>
                  `<ellipse cx="${left}" cy="${y + h * at - 15}" rx="25" ry="15" fill="#c98442"/><path d="M${left - 12},${y + h * at - 22}l8,9m4,-12l8,9" stroke="#f4cf93" stroke-width="4"/>`,
              ) + rect(x, y + h * at, w, 6, dark),
          )
          .join("")
      );
    case "steam":
      return lamps(2) + guest(x + w * 0.22, h * 0.42) + guest(x + w * 0.5, h * 0.4) + guest(x + w * 0.77, h * 0.43);
  }
}

export interface Scene {
  seed: number;
  /** 空の上・下の色 */
  sky: [string, string];
  /** 看板の灯り */
  sign: string;
  /** 2 つめの灯り（ネオンや縦の看板） */
  accent: string;
  /** 店の中の明かり */
  glow: string;
  wall: string;
  view: Inside;
  /** 店の上の看板と、縦の看板の字 */
  name: string;
  side: string;
  /** ネオンの形。中心が (0, 0)、大きさは 100 ほど */
  mark: string;
  form: "shop" | "stall" | "roof" | "basement";
  /** 店の上の形。省くと、平らな壁と看板 */
  front?: "marquee" | "gable" | "awning";
  /** 扉を左に置く */
  isDoorLeft?: boolean;
  /** 写す範囲の左上と幅。同じ大きさの店が並んで見えないように、寄り方を変える */
  frame?: [number, number, number];
  lanterns?: number;
  rain?: boolean;
}

/** 奥の街。遠いほど空の色に近い */
function skyline(scene: Scene, next: () => number, isFar: boolean) {
  let x = -30;
  let out = "";
  const base = isFar ? 330 : 250;
  while (x < W) {
    const w = 70 + next() * (isFar ? 90 : 130);
    const top = base + next() * (isFar ? 190 : 230);
    out += rect(x, top, w, GROUND - top, isFar ? "url(#far)" : "url(#near)");
    const step = isFar ? 17 : 25;
    for (let row = top + 18; row < GROUND - 60; row += step * 1.35)
      for (let at = x + 12; at < x + w - 14; at += step)
        if (next() > (isFar ? 0.7 : 0.76))
          out += rect(
            at,
            row,
            step * 0.42,
            step * 0.55,
            next() > 0.72 ? scene.accent : "#ffd9a0",
            `opacity="${(0.25 + next() * 0.5).toFixed(2)}"`,
          );
    if (next() > 0.62)
      out +=
        circle(Math.round(x + w / 2), Math.round(top - 8), 4, "#ff5a6e") +
        rect(x + w / 2 - 1.5, top - 8, 3, 10, "#1a1430");
    x += w + next() * 10;
  }
  return out;
}

/** 両隣の建物。店を真ん中に見せるため、暗くして、縦の看板だけを出す */
function neighbors(next: () => number, left: number, right: number) {
  const block = (x: number, w: number, top: number) => {
    let out = rect(x, top, w, GROUND - top, "url(#side)");
    for (let row = top + 34; row < GROUND - 190; row += 78)
      for (let at = x + 26; at < x + w - 50; at += 74)
        out +=
          rect(at, row, 44, 48, next() > 0.62 ? "#ffcf8f" : "#17122a", `opacity="${next() > 0.5 ? 0.75 : 0.5}"`) +
          rect(at + 20, row, 4, 48, "#0d0a1a");
    out +=
      rect(x + 24, GROUND - 150, w - 48, 150, "#0e0b1b") +
      Array.from({ length: 9 }, (_, index) => rect(x + 24, GROUND - 150 + index * 17, w - 48, 2, "#241d3a")).join("");
    return out;
  };
  // 隣の店の灯り。字は書かず、主役の看板と競わないように小さくする
  const lights = [
    [left - 74, 330, 34, 150],
    [left - 190, 470, 92, 34],
    [left - 300, 380, 30, 120],
    [right + 60, 380, 34, 130],
    [right + 124, 520, 78, 32],
  ]
    .filter(() => next() > 0.22)
    .map(([x, y, w, h]) => {
      const color = ["#ff4f9a", "#4fd8ff", "#ffb84a", "#9a7bff", "#5ff0b0"][Math.floor(next() * 5)];
      const isTube = next() > 0.5;
      return (
        rect(x, y, w, h, color, 'opacity=".5" filter="url(#g3)"') +
        (isTube
          ? rect(x, y, w, h, "#0c0917", 'rx="8"') +
            rect(x + 5, y + 5, w - 10, h - 10, "none", `rx="6" stroke="${color}" stroke-width="4"`)
          : rect(x, y, w, h, color, 'rx="5" opacity=".85"') + rect(x, y, w, h, "url(#sheen)", 'rx="5"')) +
        (h > w
          ? [0.2, 0.42, 0.64]
              .map((at) =>
                rect(x + w * 0.3, y + h * at, w * 0.4, w * 0.36, isTube ? color : "#160c22", 'opacity=".75"'),
              )
              .join("")
          : rect(x + w * 0.16, y + h * 0.38, w * 0.68, h * 0.24, isTube ? color : "#160c22", 'opacity=".75"'))
      );
    })
    .join("");
  return block(-40, left + 34, 130 + next() * 90) + block(right + 6, W - right + 40, 90 + next() * 110) + lights;
}

const wires = `<g fill="none" stroke="#0a0816" stroke-width="3" opacity=".85"><path d="M-20,150Q520,270 1010,170T1640,120"/><path d="M-20,190Q560,320 1080,200T1640,170"/><path d="M180,0Q430,200 1640,60"/></g>`;

/** 道に面した店 */
function shop(scene: Scene, isLit: boolean, next: () => number) {
  const x = 610;
  const w = 640;
  const top = 250;
  const winX = scene.isDoorLeft ? x + 206 : x + 36;
  const winY = GROUND - 262;
  const winW = 398;
  const winH = 210;
  const doorX = scene.isDoorLeft ? x + 44 : x + w - 168;
  const isDown = scene.form === "basement";
  const bandW = widthOf(scene.name, 74);
  let out = rect(x, top, w, GROUND - top, "url(#wall)");
  // 2 階の窓
  for (const at of [0, 1, 2])
    out +=
      rect(x + 60 + at * 190, top + 34, 130, 62, at === 1 && isLit ? scene.glow : "#15102a", 'opacity=".55"') +
      rect(x + 123 + at * 190, top + 34, 4, 62, "#0d0a1a");
  out += rect(x - 14, top - 16, w + 28, 18, "#120d20");
  // 店の中
  out += rect(winX, winY, winW, winH, isLit ? "url(#inside)" : "#130f24");
  if (isLit) out += `<g clip-path="url(#pane)">${inside(scene.view, winX, winY, winW, winH, next, scene.sign)}</g>`;
  else
    out += path(
      `M${winX},${winY + winH} L${winX + 150},${winY} H${winX + 210} L${winX + 60},${winY + winH}z`,
      "#fff",
      'opacity=".03"',
    );
  for (const at of [0, 0.5, 1]) out += rect(winX + winW * at - 5, winY - 5, 10, winH + 10, "#0f0b1c");
  out += rect(winX - 5, winY - 8, winW + 10, 10, "#0f0b1c") + rect(winX - 12, winY + winH, winW + 24, 14, "#0f0b1c");
  // 扉
  out += rect(doorX, winY - 8, 124, GROUND - winY + 8, "#0f0b1c");
  if (isDown) {
    // 地下へ下りる階段。奥から灯りが上がってくる
    out += rect(doorX + 10, winY + 4, 104, GROUND - winY - 4, isLit ? "url(#inside)" : "#130f24");
    for (const at of [0, 1, 2, 3, 4])
      out += rect(
        doorX + 10 + at * 7,
        GROUND - 22 - at * 24,
        104 - at * 14,
        20,
        "#1a1026",
        `opacity="${0.9 - at * 0.12}"`,
      );
  } else
    out +=
      rect(doorX + 12, winY + 6, 100, GROUND - winY - 22, isLit ? "url(#inside)" : "#171129", 'opacity=".8"') +
      rect(doorX + 58, winY + 6, 6, GROUND - winY - 22, "#0f0b1c") +
      rect(doorX + 72, winY + 116, 6, 52, "#d9b98a", `opacity="${isLit ? 1 : 0.25}"`);
  // 看板。字は、窓の上に置く
  const mark = (left: number, up: number, size: number) =>
    `<g transform="translate(${left} ${up}) scale(${size})">${neon(scene.mark, scene.accent, isLit)}</g>`;
  if (scene.front === "marquee") {
    // 電球で縁取った、張り出しの看板
    const left = x - 34;
    const wide = w + 68;
    const up = winY - 190;
    if (isLit) out += rect(left, up, wide, 158, scene.sign, 'opacity=".7" filter="url(#g3)"');
    out +=
      rect(left, up, wide, 158, isLit ? scene.sign : "#2a2540", 'rx="10"') +
      rect(left + 26, up + 26, wide - 52, 106, isLit ? "#fff4dc" : "#221c36", 'rx="4"');
    out +=
      letters(
        scene.name,
        left + wide / 2 - widthOf(scene.name, 92) / 2 - 60,
        up + 34,
        92,
        isLit ? "#2a0f1e" : "#4b4160",
      ) + mark(left + wide - 130, up + 79, 0.8);
    for (let at = 0; at <= 28; at++)
      for (const y of [up + 13, up + 145])
        out += circle(Math.round(left + 14 + (at * (wide - 28)) / 28), y, 6, isLit ? "#fff3c4" : "#3a3350");
    if (isLit)
      out += `<path d="M${left + 14},${up + 13}H${left + wide - 14}M${left + 14},${up + 145}H${left + wide - 14}" stroke="#ffd98c" stroke-width="16" opacity=".6" filter="url(#g1)"/>`;
  } else if (scene.front === "gable") {
    // 瓦の屋根と、のれん
    const middle = x + w / 2;
    out +=
      path(
        `M${x - 70},${winY - 40} Q${x + 130},${winY - 96} ${middle},${winY - 262} Q${x + w - 130},${winY - 96} ${x + w + 70},${winY - 40} L${x + w + 40},${winY - 12} H${x - 40}z`,
        "#141c33",
      ) +
      `<path d="M${x - 70},${winY - 40} Q${x + 130},${winY - 96} ${middle},${winY - 262} Q${x + w - 130},${winY - 96} ${x + w + 70},${winY - 40}" fill="none" stroke="#33446e" stroke-width="12"/>`;
    out +=
      mark(middle, winY - 158, 0.86) +
      board(scene.name, middle - widthOf(scene.name, 56) / 2 - 13, winY - 88, 56, { color: scene.sign, isLit });
    for (const at of [0, 1])
      out += path(`M${doorX + 6 + at * 57},${winY} h54 v96 q-27,10 -54,0z`, isLit ? "#1f5fa8" : "#1b2138");
    out += letters("ゆ", doorX + 34, winY + 18, 58, isLit ? "#fff" : "#4b5170");
  } else {
    out +=
      rect(x + 8, winY - 116, w - 16, 92, "#0c0917") +
      board(scene.name, scene.isDoorLeft ? x + w - widthOf(scene.name, 74) - 74 : x + 36, winY - 124, 74, {
        color: scene.sign,
        ink: "#fffaf2",
        isLit,
      });
    if (bandW < 330) out += mark(scene.isDoorLeft ? x + 104 : x + w - 104, winY - 70, 0.86);
    if (scene.front === "awning")
      // 縞の日よけ
      for (let at = 0; at < 14; at++) {
        const wide = (w + 24) / 14;
        const left = x - 12 + at * wide;
        out += path(
          `M${left},${winY - 26} h${wide} l${(at - 6.5) * 2},50 q${-wide / 2},16 ${-wide},0z`,
          isLit ? (at % 2 ? "#fff1da" : scene.sign) : at % 2 ? "#3a3350" : "#221a35",
        );
      }
    else
      out += path(
        `M${x - 6},${winY - 26} H${x + w + 6} L${x + w + 26},${winY - 4} H${x - 26}z`,
        isLit ? scene.sign : "#221a35",
        `opacity="${isLit ? 0.55 : 1}"`,
      );
  }
  // 縦の看板は、壁から道へ出す
  const sideY = scene.front === "gable" ? winY - 20 : [...scene.side].length > 2 ? top - 40 : top + 38;
  out +=
    rect(x + w - 2, sideY + 32, 34, 8, "#0a0816") +
    board(scene.side, x + w + (scene.front ? 44 : 26), sideY, 66, {
      color: scene.accent,
      ink: "#160c22",
      isVertical: true,
      isLit,
    });
  for (let at = 0; at < (scene.lanterns ?? 0); at++)
    out += lantern(x + 6 + at * 62, winY + 30, 74, scene.accent, isLit);
  // 店先の鉢植え
  out +=
    path(`M${x - 60},${GROUND + 8}v-60h52v60z`, "#0f0b1c") +
    [-34, -14, 8, 26, -50]
      .map(
        (lean, index) =>
          `<path d="M${x - 34},${GROUND - 48}q${lean * 0.5},-60 ${lean * 1.5},${-84 + (index % 3) * 16}" stroke="${isLit ? "#2f6b57" : "#16202a"}" stroke-width="9" stroke-linecap="round" fill="none"/>`,
      )
      .join("");
  return out;
}

/** 屋台。屋根の下に、のれんと提灯が並ぶ */
function stall(scene: Scene, isLit: boolean, next: () => number) {
  const x = 560;
  const w = 720;
  const top = 330;
  let out =
    path(`M${x - 46},${top + 66} L${x + 34},${top} H${x + w - 34} L${x + w + 46},${top + 66}z`, "#1a1229") +
    rect(x - 46, top + 62, w + 92, 12, "#0c0917");
  out += rect(x + 10, top + 74, w - 20, 210, isLit ? "url(#inside)" : "#130f24");
  if (isLit)
    out += `<g clip-path="url(#pane)">${inside("steam", x + 10, top + 100, w - 20, 184, next, scene.sign)}</g>`;
  // のれん
  const cloth = 5;
  for (let at = 0; at < cloth; at++) {
    const left = x + 20 + (at * (w - 40)) / cloth;
    const wide = (w - 40) / cloth - 8;
    out += path(`M${left},${top + 74} h${wide} v84 q${-wide / 2},12 ${-wide},0z`, isLit ? scene.sign : "#2b2038");
    const letter = [...scene.name][at];
    if (letter)
      out += letters(
        letter,
        left + wide / 2 - (GLYPHS[letter][0] * 0.62) / 2,
        top + 84,
        62,
        isLit ? "#fff6e6" : "#4b4160",
      );
  }
  out +=
    rect(x - 10, top + 284, w + 20, 26, "#2a1a22") + rect(x + 10, top + 310, w - 20, GROUND - top - 316, "#120d1c");
  for (const at of [0.06, 0.94]) out += rect(x + w * at - 7, top + 70, 14, GROUND - top - 66, "#0f0b1a");
  for (let at = 0; at < 4; at++)
    out +=
      rect(x + 110 + at * 158, GROUND - 62, 66, 12, "#33222a") +
      `<path d="M${x + 122 + at * 158},${GROUND - 50}l-8,66m50,-66l8,66" stroke="#33222a" stroke-width="7"/>`;
  out +=
    circle(x + 82, GROUND + 6, 40, "none", 'stroke="#0c0917" stroke-width="10"') +
    circle(x + w - 82, GROUND + 6, 40, "none", 'stroke="#0c0917" stroke-width="10"');
  out +=
    lantern(x - 22, top + 146, 104, scene.accent, isLit, scene.side) +
    lantern(x + w + 22, top + 146, 104, scene.accent, isLit, scene.side);
  if (isLit)
    out += [0, 1, 2]
      .map(
        (at) =>
          `<path d="M${x + 210 + at * 150},${top - 6}q-34,-46 4,-92t0,-96" stroke="#ffe6c8" stroke-width="26" stroke-linecap="round" fill="none" opacity=".16" filter="url(#g2)"/>`,
      )
      .join("");
  return out;
}

/** 屋上。電球の下に席が並び、奥に街が見える */
function roof(scene: Scene, isLit: boolean) {
  let out = rect(0, GROUND - 6, W, H, "url(#deck)");
  for (let at = 0; at < 14; at++)
    out += rect(0, GROUND + 8 + at * at * 1.5, W, 2 + at * 0.3, "#07060f", 'opacity=".5"');
  out +=
    rect(0, GROUND - 124, W, 9, "#0d0a1a") +
    Array.from({ length: 41 }, (_, at) => rect(at * 40, GROUND - 120, 5, 118, "#0d0a1a")).join("");
  const strings: [Point, Point, number][] = [
    [[-20, 200], [860, 250], 90],
    [[860, 250], [1630, 170], 100],
    [[-20, 300], [860, 250], 70],
    [[860, 250], [1630, 330], 70],
  ];
  out += rect(852, 236, 16, GROUND - 236, "#0d0a1a");
  for (const [[ax, ay], [bx, by], drop] of strings) {
    out += `<path d="M${ax},${ay}Q${(ax + bx) / 2},${(ay + by) / 2 + drop * 2} ${bx},${by}" fill="none" stroke="#0a0816" stroke-width="3"/>`;
    for (let step = 1; step < 14; step++) {
      const t = step / 14;
      const x = (1 - t) * (1 - t) * ax + 2 * (1 - t) * t * ((ax + bx) / 2) + t * t * bx;
      const y = (1 - t) * (1 - t) * ay + 2 * (1 - t) * t * ((ay + by) / 2 + drop * 2) + t * t * by + 12;
      out +=
        (isLit ? circle(Math.round(x), Math.round(y), 24, "#ffc873", 'opacity=".55" filter="url(#g1)"') : "") +
        circle(Math.round(x), Math.round(y), 8, isLit ? "#fff0c9" : "#3a3350");
    }
  }
  for (const [x, size] of [
    [560, 1],
    [1010, 1.12],
    [1390, 0.95],
    [230, 0.9],
  ] as Point[]) {
    const y = GROUND + 70 * size;
    out +=
      `<ellipse cx="${x}" cy="${y - 104 * size}" rx="${78 * size}" ry="${15 * size}" fill="${isLit ? "#6b4152" : "#2a2038"}"/>` +
      rect(x - 5, y - 100 * size, 10, 100 * size, "#0c0917") +
      (isLit
        ? circle(x, y - 122 * size, 34, "#ffb65c", 'opacity=".8" filter="url(#g1)"') +
          rect(x - 8, y - 136 * size, 16, 30 * size, "#ffe2a8", 'rx="4"')
        : "");
    // 閉まった後は、席にだれもいない
    for (const side of isLit ? [-1, 1] : []) {
      const sx = x + side * 112 * size;
      out +=
        circle(sx, y - 178 * size, 19 * size, "#0b0918") +
        path(
          `M${sx - 34 * size},${y - 60 * size}q-4,${-96 * size} ${34 * size},${-98 * size}q${38 * size},2 ${34 * size},${98 * size}z`,
          "#0b0918",
        ) +
        rect(sx - 38 * size, y - 62 * size, 76 * size, 10, "#1b1429") +
        rect(sx - 4, y - 60 * size, 8, 62 * size, "#1b1429");
    }
  }
  out +=
    board(scene.name, 960, 392, 76, { color: scene.sign, isLit }) +
    rect(990, 500, 10, 90, "#0d0a1a") +
    rect(1180, 500, 10, 90, "#0d0a1a");
  out += `<g transform="translate(700 440)">${neon(scene.mark, scene.accent, isLit)}</g>`;
  return out;
}

const cache = new Map<string, string>();

/** 店の絵。isLit を false にすると、同じ絵のまま、店の灯りだけが消える。isWide は、字を左に重ねる大きな絵のために、引いて写す */
export function nightScene(scene: Scene, isLit: boolean, isWide = false) {
  const key = `${scene.seed}:${isLit}:${isWide}`;
  const made = cache.get(key);
  if (made) return made;
  const next = random(scene.seed);
  const isRoof = scene.form === "roof";
  const isStall = scene.form === "stall";
  const pane = isStall ? [570, 404, 700, 210] : [scene.isDoorLeft ? 816 : 646, 438, 398, 210];
  const city = skyline(scene, next, true) + rect(0, 200, W, GROUND - 200, "url(#haze)") + skyline(scene, next, false);
  const front = isRoof
    ? ""
    : (isStall ? neighbors(next, 360, 1470) : neighbors(next, 560, 1370)) +
      (isStall ? stall(scene, isLit, next) : shop(scene, isLit, next));
  const street = isRoof
    ? rect(0, 0, W, GROUND, "url(#haze)") + roof(scene, isLit)
    : // 濡れた道。店を上下に返して映し、縦ににじませる
      rect(0, GROUND, W, H - GROUND, "url(#road)") +
      `<g clip-path="url(#ground)"><g transform="translate(0 ${GROUND * 2}) scale(1 -1)" opacity="${isLit ? 0.62 : 0.3}" filter="url(#wet)"><use href="#front"/></g>` +
      (isLit
        ? `<ellipse cx="900" cy="${GROUND + 30}" rx="560" ry="74" fill="${scene.glow}" opacity=".28" filter="url(#g3)"/>`
        : "") +
      Array.from({ length: 16 }, () =>
        rect(
          next() * W - 80,
          GROUND + 14 + next() * 180,
          90 + next() * 240,
          3 + next() * 4,
          "#080614",
          'opacity=".55" rx="2"',
        ),
      ).join("") +
      "</g>" +
      rect(0, GROUND - 2, W, 8, "#1d1730");
  const people = isRoof
    ? ""
    : person(isStall ? 430 : 470, 210, { umbrella: scene.rain ? "#2b1f45" : "" }) +
      person(isStall ? 1392 : 1340, 196, { color: "#0d0a1c", umbrella: scene.rain ? "#3a1f3d" : "" }) +
      (scene.seed % 2 ? person(isStall ? 372 : 404, 196) : "");
  // 雨は、店の中の描き方が変わっても同じ所に降らせる
  const drop = random(scene.seed + 1);
  const rain = scene.rain
    ? `<g stroke="#cfd8ff" stroke-width="2" opacity=".2">${Array.from({ length: 130 }, () => {
        const x = drop() * 1700;
        const y = drop() * H;
        const long = 26 + drop() * 46;
        return `<path d="M${x.toFixed(0)},${y.toFixed(0)}l${(-long * 0.16).toFixed(0)},${long.toFixed(0)}"/>`;
      }).join("")}</g>`
    : "";
  const blur = (id: string, size: string, room: number) =>
    `<filter id="${id}" x="${-room}%" y="${-room}%" width="${100 + room * 2}%" height="${100 + room * 2}%"><feGaussianBlur stdDeviation="${size}"/></filter>`;
  const [left, up, wide] = isWide ? [0, 0, W] : (scene.frame ?? [230, 80, 1330]);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${left} ${up} ${wide} ${((wide * H) / W).toFixed(0)}" width="${W}" height="${H}"><defs>${linear(
    "sky",
    [
      [0, scene.sky[0]],
      [0.78, scene.sky[1]],
    ],
  )}${linear("far", [
    [0, scene.sky[1]],
    [1, "#2a1c48"],
  ])}${linear("near", [
    [0, "#1c1536"],
    [1, "#130e26"],
  ])}${linear("side", [
    [0, "#15102a"],
    [1, "#0f0b1f"],
  ])}${linear("haze", [
    [0, scene.sky[1], 0],
    [1, scene.sky[1], 0.5],
  ])}${linear("wall", [
    [0, scene.wall],
    [1, "#17101f"],
  ])}${linear("inside", [
    [0, "#fff0cf"],
    [0.35, scene.glow],
    [1, scene.glow, 0.78],
  ])}${linear("sheen", [
    [0, "#fff", 0.34],
    [0.5, "#fff", 0],
    [1, "#000", 0.16],
  ])}${linear("road", [
    [0, "#171129"],
    [1, "#07060f"],
  ])}${linear("deck", [
    [0, "#241a35"],
    [1, "#0b0815"],
  ])}${blur("g1", "9", 60)}${blur("g2", "16", 60)}${blur("g3", "34", 120)}${blur("wet", "5 20", 5)}<clipPath id="pane"><rect x="${pane[0]}" y="${pane[1]}" width="${pane[2]}" height="${pane[3]}"/></clipPath><clipPath id="ground"><rect y="${GROUND}" width="${W}" height="${H - GROUND}"/></clipPath></defs>${rect(0, 0, W, H, "url(#sky)")}${city}<g id="front">${front}</g>${street}${isRoof ? "" : wires}${people}${rain}</svg>`;
  const uri = `data:image/svg+xml,${encodeURIComponent(svg)}`;
  cache.set(key, uri);
  return uri;
}
