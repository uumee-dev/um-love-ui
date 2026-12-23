/**
 * SceneBackground の図形を描くシェーダー。画像は使わず、すべて計算で作る。
 * 面は文字の色をごく薄く重ね、光の当たった縁と面にだけプライマリカラーを使う
 */
import { MAX_EDGES, SOLID_PLACES } from "./scene-solids";

/** 図形の種類ごとに選べる形。先頭が既定で、並びの番号をシェーダーの uShape に渡す（solids の形は scene-solids.ts） */
const SHAPES = {
  lights: ["circle", "hexagon", "diamond", "square"],
  slabs: ["plate", "cube", "bar"],
  frames: ["square", "triangle", "hexagon", "circle"],
  solids: [],
  pillars: ["square", "round", "plate"],
  tunnel: ["square", "triangle", "hexagon", "circle"],
  blades: ["plate", "bar", "cross"],
  wave: ["square", "circle", "diamond", "cross"],
  dots: ["square", "circle", "diamond", "cross"],
} satisfies Record<string, string[]>;

export type ScenePattern = keyof typeof SHAPES;

export function shapeIndexOf(pattern: ScenePattern, shape: string | undefined) {
  const shapes: string[] = SHAPES[pattern];
  return Math.max(0, shapes.indexOf(shape ?? ""));
}

export const VERTEX_SHADER = `#version 300 es
void main() {
  vec2 corner = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
}`;

const COMMON = `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform float uUnit;
uniform float uScale;
uniform float uTime;
uniform float uStrength;
uniform int uShape;
uniform vec3 uFace;
uniform vec3 uInk;
out vec4 outColor;

float hash(vec2 p) {
  p = fract(p * vec2(0.1031, 0.1030));
  p += dot(p, p.yx + 33.33);
  return fract((p.x + p.y) * p.x * 43.7);
}

// ゆっくりうねる高さ（0〜1）。向きの違う波を重ねて、繰り返しを目立たなくする
float swell(vec2 p) {
  float t = uTime;
  float sum = sin(p.x * 0.55 + t * 0.31) + sin(p.y * 0.47 - t * 0.23)
    + sin((p.x + p.y) * 0.33 + t * 0.19) + sin((p.x - p.y) * 0.71 - t * 0.27);
  return 0.5 + sum * 0.125;
}

mat3 turn(vec3 angle) {
  vec3 s = sin(angle);
  vec3 c = cos(angle);
  return mat3(1.0, 0.0, 0.0, 0.0, c.x, s.x, 0.0, -s.x, c.x)
    * mat3(c.y, 0.0, -s.y, 0.0, 1.0, 0.0, s.y, 0.0, c.y)
    * mat3(c.z, s.z, 0.0, -s.z, c.z, 0.0, 0.0, 0.0, 1.0);
}

const vec3 LIGHT = vec3(-0.48, 0.72, -0.5);

// 箱に当たる光線。いちばん手前なら、tone に x: 面の濃さ、y: 光の濃さを入れる
bool hitBox(vec3 eye, vec3 ray, vec3 center, mat3 rotation, vec3 size, inout float nearest, out vec2 tone) {
  tone = vec2(0.0);
  vec3 from = (eye - center) * rotation;
  vec3 way = ray * rotation + vec3(1e-5);
  vec3 middle = -from / way;
  vec3 reach = size / abs(way);
  vec3 enter = middle - reach;
  vec3 leave = middle + reach;
  float t = max(max(enter.x, enter.y), enter.z);
  if (t > min(min(leave.x, leave.y), leave.z) || t < 0.0 || t > nearest) return false;
  nearest = t;
  vec3 normal = -sign(way) * step(enter.yzx, enter.xyz) * step(enter.zxy, enter.xyz);
  vec3 inside = size - abs(from + way * t) + abs(normal) * 9.0;
  float edge = min(min(inside.x, inside.y), inside.z);
  float lit = max(0.0, dot(rotation * normal, LIGHT));
  float rim = 1.0 - smoothstep(0.008, 0.016 + 0.0025 * t, edge);
  tone = vec2(0.05 + 0.22 * lit * lit, rim * (0.12 + 0.88 * lit) + 0.16 * pow(lit, 6.0));
  return true;
}

// 円柱に当たる光線（上下の面は、画面の外にあるので描かない）。返す値は hitBox と同じ
bool hitRound(vec3 eye, vec3 ray, vec3 center, float radius, float tall, inout float nearest, out vec2 tone) {
  tone = vec2(0.0);
  vec3 from = eye - center;
  float a = dot(ray.xz, ray.xz);
  float b = dot(from.xz, ray.xz);
  float inside = b * b - a * (dot(from.xz, from.xz) - radius * radius);
  if (inside < 0.0) return false;
  float t = (-b - sqrt(inside)) / a;
  float y = from.y + ray.y * t;
  if (t < 0.0 || t > nearest || abs(y) > tall) return false;
  nearest = t;
  vec3 normal = vec3((from.xz + ray.xz * t) / radius, 0.0).xzy;
  float lit = max(0.0, dot(normal, LIGHT));
  float facing = abs(dot(normal.xz, ray.xz)) / sqrt(a);
  float rim = max(1.0 - smoothstep(0.2, 0.3, facing), 1.0 - smoothstep(0.008, 0.016 + 0.0025 * t, tall - abs(y)));
  tone = vec2(0.05 + 0.22 * lit * lit, rim * 0.45 + 0.16 * pow(lit, 6.0));
  return true;
}

// 枠の輪郭までの距離。中心からの距離を、0: 四角、1: 三角、2: 六角、3: 円 の形で測る
float outline(vec2 p) {
  vec2 q = abs(p);
  if (uShape == 1) return max(q.x * 0.866 + p.y * 0.5, -p.y) * 1.45;
  if (uShape == 2) return max(q.x * 0.866 + q.y * 0.5, q.y) * 1.08;
  if (uShape == 3) return length(p);
  return max(q.x, q.y);
}

// 点の形。0: 四角、1: 円、2: ひし形、3: 十字
bool isInDot(vec2 p, float size) {
  vec2 q = abs(p);
  if (uShape == 1) return length(q) < size * 1.12;
  if (uShape == 2) return q.x + q.y < size * 1.4;
  if (uShape == 3) return max(q.x, q.y) < size * 1.4 && min(q.x, q.y) < size * 0.42;
  return max(q.x, q.y) < size;
}
`;

/** 図形ごとの処理。p は画面の高さを -1〜1 とした座標、wide は横の端の座標。x: 面の濃さ、y: 光の濃さを返す */
const SHADES: Record<ScenePattern, string> = {
  // 遠くの灯り: ピントの外れた丸い光が、ゆっくり横へ漂い、明るくなったり暗くなったりする。
  // 形は 0: 円、1: 六角、2: ひし形、3: 四角。角のある形は、にじみを狭くして角を残す。
  // 灯りの大きさと込み具合は、画面の広さによらない（uUnit を 1 とした座標で置く）
  lights: `
float lampAt(vec2 p) {
  vec2 q = abs(p);
  if (uShape == 1) return max(q.x * 0.866 + q.y * 0.5, q.y) * 1.08;
  if (uShape == 2) return (q.x + q.y) * 0.8;
  if (uShape == 3) return max(q.x, q.y) * 1.15;
  return length(p);
}
vec2 shade(vec2 p, float wide) {
  float unit = uRes.y * 0.5 * uScale / uUnit;
  vec2 half_ = vec2(wide, 1.0) * unit;
  vec2 at = p * unit;
  int count = int(clamp(half_.x * half_.y * 2.75, 6.0, 48.0));
  vec2 result = vec2(0.0);
  for (int i = 0; i < count; i++) {
    float id = float(i);
    float size = mix(0.14, 0.55, pow(hash(vec2(id, 1.0)), 2.0));
    // 端の外まで動いてから、反対の端に戻る。戻る所は見えない
    float reach = half_.x + size;
    float x = fract(hash(vec2(id, 2.0)) + uTime * (0.004 + 0.016 * size) / reach) * 2.0 * reach - reach;
    float y = mix(-1.0, 0.75, pow(hash(vec2(id, 3.0)), 1.3)) * half_.y + 0.08 * sin(uTime * 0.15 + id);
    float disc = 1.0 - smoothstep(size * (uShape == 0 ? 0.45 : 0.65), size, lampAt(at - vec2(x, y)));
    if (disc <= 0.0) continue;
    float blink = 0.35 + 0.65 * smoothstep(-0.4, 0.8, sin(uTime * (0.12 + 0.1 * hash(vec2(id, 4.0))) + id * 2.4));
    // 上限は、濃さ 0.4 のとき、灯りが後ろを通っても補足の字のコントラストが 4.5 を保つ明るさ
    float power = disc * blink * mix(0.4, 0.3, size * 1.8);
    // 3 割は白っぽい灯り。地が透けて灰色にならないように、光の色を混ぜる
    result = max(result, hash(vec2(id, 5.0)) > 0.7 ? vec2(power * 0.25, power * 0.4) : vec2(0.0, power));
  }
  return result;
}`,
  // 浮かぶ板: 左右の端に置いた板が、ゆっくり回る
  slabs: `
vec2 shade(vec2 p, float wide) {
  vec3 eye = vec3(0.0, 0.0, -5.0);
  vec3 ray = normalize(vec3(p, 2.6));
  float nearest = 99.0;
  vec2 result = vec2(0.0);
  vec2 tone;
  for (int i = 0; i < 8; i++) {
    float id = float(i);
    float side = i % 2 == 0 ? 1.0 : -1.0;
    float z = mod(id * 2.7, 5.0) - 0.5;
    float spread = (z + 5.0) / 2.6;
    float y = (hash(vec2(id, 8.0)) * 1.8 - 0.9) * spread + 0.12 * sin(uTime * 0.2 + id * 2.0);
    vec3 center = vec3(side * wide * (0.62 + 0.3 * hash(vec2(id, 3.0))) * spread, y, z);
    vec3 size = vec3(0.35 + 0.5 * hash(vec2(id, 1.0)), 0.5 + 0.5 * hash(vec2(id, 2.0)), 0.1);
    if (uShape == 1) size = vec3(0.6 * size.y);
    if (uShape == 2) size = vec3(0.12, size.y * 1.5, 0.12);
    mat3 rotation = turn(vec3(id * 1.3 + uTime * 0.07, id * 2.1 + uTime * 0.1 * side, id));
    if (hitBox(eye, ray, center, rotation, size, nearest, tone)) result = tone * exp(-0.13 * (z + 0.5));
  }
  return result;
}`,
  // 重なる枠: 大きさの違う四角い枠が、軸をずらして回る
  frames: `
vec2 shade(vec2 p, float wide) {
  vec3 eye = vec3(-wide * 1.15, 0.05, -6.0);
  vec3 ray = normalize(vec3(p, 2.6));
  vec2 result = vec2(0.0);
  for (int i = 0; i < 6; i++) {
    float id = float(i);
    mat3 rotation = turn(vec3(0.5 + uTime * 0.05 + id * 0.2, uTime * 0.07 + id * 0.24, id * 0.16));
    vec3 from = eye * rotation;
    vec3 way = ray * rotation;
    float t = -from.z / way.z;
    float edge = outline(from.xy + way.xy * t) - (2.1 - id * 0.3);
    if (t < 0.0 || edge > 0.0 || edge < -0.11) continue;
    float near = clamp(0.5 - (t - 6.0) * 0.25, 0.08, 1.0);
    float lit = abs(dot(rotation * vec3(0.0, 0.0, 1.0), LIGHT));
    float rim = smoothstep(-0.025, -0.012, edge);
    result = max(result, vec2(0.08 + 0.1 * lit, rim * near * 0.9 + 0.12 * near * lit));
  }
  return result;
}`,
  // 立体の骨組み: 辺の位置は scene-solids.ts で計算して受け取る
  solids: `
uniform vec4 uLines[${SOLID_PLACES.length * MAX_EDGES}];
uniform vec2 uNears[${SOLID_PLACES.length * MAX_EDGES}];
uniform vec3 uPlaces[${SOLID_PLACES.length}];
uniform int uCounts[${SOLID_PLACES.length}];
vec2 shade(vec2 p, float wide) {
  vec2 result = vec2(0.0);
  for (int i = 0; i < ${SOLID_PLACES.length}; i++) {
    vec2 at = p - vec2(uPlaces[i].x * wide, uPlaces[i].y);
    if (length(at) > uPlaces[i].z * 1.4) continue;
    for (int j = 0; j < uCounts[i]; j++) {
      vec4 line = uLines[i * ${MAX_EDGES} + j];
      vec2 nears = uNears[i * ${MAX_EDGES} + j];
      vec2 along = line.zw - line.xy;
      float k = clamp(dot(at - line.xy, along) / max(dot(along, along), 1e-6), 0.0, 1.0);
      float near = mix(0.1, 1.0, clamp(mix(nears.x, nears.y, k), 0.0, 1.0));
      if (length(at - line.xy - along * k) > 0.0022 + 0.0016 * near) continue;
      result = max(result, i == 1 ? vec2(0.0, near * 0.95) : vec2(0.5 * near, 0.0));
    }
  }
  return result;
}`,
  // 並ぶ柱: 左右に並んで奥へ続く柱を、光が手前から奥へ通り過ぎる
  pillars: `
vec2 shade(vec2 p, float wide) {
  vec3 eye = vec3(0.0, 0.2, -3.0);
  vec3 ray = normalize(vec3(p.x, p.y + 0.04, 1.5));
  float nearest = 99.0;
  vec2 result = vec2(0.0);
  vec2 tone;
  float glow = mod(uTime * 1.1, 26.0) - 4.0;
  for (int i = 0; i < 24; i++) {
    float id = float(i / 2);
    float side = i % 2 == 0 ? 1.0 : -1.0;
    float z = id * 1.7;
    vec3 center = vec3(side * (2.0 + 0.5 * wide), -0.2 + 0.5 * hash(vec2(id, side + 4.0)), z);
    vec3 size = vec3(0.32, 1.5 + 1.1 * hash(vec2(id, side)), 0.32);
    if (uShape == 2) size.x = 0.05;
    bool isHit = uShape == 1
      ? hitRound(eye, ray, center, 0.38, size.y, nearest, tone)
      : hitBox(eye, ray, center, turn(vec3(0.0, side * 0.35, 0.0)), size, nearest, tone);
    if (!isHit) continue;
    float light = exp(-pow((z - glow) * 0.45, 2.0));
    result = vec2(tone.x * 0.8, tone.y * (0.22 + 0.9 * light) + 0.16 * light) * exp(-0.07 * z);
  }
  return result;
}`,
  // 奥へ続く枠: 少しずつ傾いた枠の中を、ゆっくり進む
  tunnel: `
vec2 shade(vec2 p, float wide) {
  vec2 result = vec2(0.0);
  float walk = uTime * 0.09;
  for (int i = 0; i < 12; i++) {
    float z = 12.0 - float(i) - fract(walk);
    float id = float(i) - floor(walk);
    float angle = 0.05 * z + 0.12 * sin(uTime * 0.05);
    vec2 at = mat2(cos(angle), sin(angle), -sin(angle), cos(angle)) * p * z * 0.42;
    // 四角は、画面の横長に合わせて広げる。ほかの形は、ゆがませない
    if (uShape == 0) at.x /= mix(1.0, wide, 0.75);
    float edge = outline(at) - 1.0;
    if (edge < 0.0 || edge > 0.07) continue;
    float fade = smoothstep(12.0, 7.0, z) * smoothstep(0.1, 1.6, z);
    float isLit = step(0.72, hash(vec2(mod(id, 64.0) + 80.0, 5.0)));
    result = max(result, vec2(0.16, 0.12 + 0.6 * isLit) * fade);
  }
  return result;
}`,
  // ねじれる羽根: 細い板の列が画面を横切り、波のようにねじれる
  blades: `
vec2 shade(vec2 p, float wide) {
  vec3 eye = vec3(0.0, 0.0, -6.0);
  vec3 ray = normalize(vec3(mat2(0.94, 0.34, -0.34, 0.94) * (p + vec2(0.0, 0.18)), 2.6));
  float nearest = 99.0;
  vec2 result = vec2(0.0);
  vec2 tone;
  float middle = floor(ray.x / ray.z * 6.0 / 0.24 + 0.5);
  for (int i = -5; i <= 5; i++) {
    float id = middle + float(i);
    vec3 center = vec3(id * 0.24, 0.28 * sin(id * 0.13 - uTime * 0.12), 0.0);
    mat3 rotation = turn(vec3(id * 0.11 + uTime * 0.16, 0.0, 0.0));
    vec3 size = uShape == 1 ? vec3(0.04, 0.95, 0.04) : vec3(0.05, 0.95, 0.012);
    if (hitBox(eye, ray, center, rotation, size, nearest, tone)) result = tone;
    if (uShape == 2 && hitBox(eye, ray, center, rotation, size.xzy, nearest, tone)) result = tone;
  }
  return result;
}`,
  // 点の波（立体）: 奥行きのある点の面が波打つ
  wave: `
vec2 shade(vec2 p, float wide) {
  vec2 result = vec2(0.0);
  for (int i = 0; i < 34; i++) {
    float z = 1.3 + float(i) * 0.2;
    float column = floor(p.x * z / 0.2 + 0.5);
    float height = swell(vec2(column * 0.36, float(i) * 0.4) * 1.3);
    vec2 at = p - vec2(column * 0.2 / z, (height * 1.1 - 1.75) / z + 0.42);
    if (!isInDot(at, 0.014 / sqrt(z))) continue;
    float fade = smoothstep(8.0, 3.0, z);
    result = max(result, vec2(0.28, smoothstep(0.55, 0.8, height)) * fade);
  }
  return result;
}`,
  // 点の波（平面）: 等間隔の点の大きさが、波のように変わる。点の間隔は画面の広さによらない
  dots: `
vec2 shade(vec2 p, float wide) {
  const float GAP = 0.2;
  vec2 grid = p * uRes.y * 0.5 * uScale / uUnit / GAP;
  vec2 cell = floor(grid);
  float height = swell(cell * 0.6);
  float rise = smoothstep(0.35, 0.85, height);
  if (!isInDot(grid - cell - 0.5, mix(0.035, 0.2, rise))) return vec2(0.0);
  return vec2(0.2, smoothstep(0.52, 0.8, height) * 0.8);
}`,
};

const MAIN = `
void main() {
  // 1 画素を 4 か所で調べて、図形の縁のぎざぎざを消す
  const vec2 SPOTS[4] = vec2[4](vec2(-0.125, -0.375), vec2(0.375, -0.125), vec2(0.125, 0.375), vec2(-0.375, 0.125));
  vec2 tone = vec2(0.0);
  float wide = uRes.x / uRes.y / uScale;
  for (int i = 0; i < 4; i++) {
    tone += min(shade((gl_FragCoord.xy + SPOTS[i] - uRes * 0.5) / uRes.y * 2.0 / uScale, wide), vec2(1.0));
  }
  tone = clamp(tone * 0.25 * uStrength * 2.0, 0.0, 1.0);
  // 背景の色は CSS で塗ってあるので、重ねる色と不透明度だけを出す
  float face = tone.x * (1.0 - tone.y);
  outColor = vec4(uFace * face + uInk * tone.y, face + tone.y);
}`;

export const fragmentShaderOf = (pattern: ScenePattern) => `${COMMON}${SHADES[pattern]}${MAIN}`;
