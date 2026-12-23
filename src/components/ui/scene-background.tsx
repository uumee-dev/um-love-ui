import { cn } from "cn";
import { useEffect, useRef } from "react";
import { fragmentShaderOf, shapeIndexOf, VERTEX_SHADER, type ScenePattern } from "../../lib/scene-patterns";
import { createSolid, isSolid, MIXED_SOLIDS, projectSolids, SOLID_PLACES } from "../../lib/scene-solids";

interface SceneBackgroundBaseProps extends Omit<React.ComponentProps<"div">, "children" | "color"> {
  /** 光の当たる所の色を CSS の色で指定します。既定は、カラーテーマのプライマリカラーです */
  color?: string;
  /** 図形の大きさを、既定に対する倍率で指定します */
  scale?: number;
  /** 動く速さを、既定に対する倍率で指定します。0 を指定すると静止します */
  speed?: number;
  /** 図形の濃さを 0〜1 で指定します。文章を背景に直に置く画面では、0.4 までにします。ライトでは、同じ値でも薄く出ます */
  strength?: number;
  /**
   * 図形のぼかしの強さを px で指定します。図形の輪郭が線に見えると、上に置いた面のふちや区切りの線と見分けられなくなるので、既定で 12 にします。
   * lights は輪郭を持たないので、既定は 0 です。ほかの図形で 0 を指定すると輪郭がくっきり出るので、上に何も置かない所で使います
   */
  blur?: number;
  /** 図形の代わりに表示する画像の URL を指定します */
  image?: string;
}

type SceneBackgroundProps = SceneBackgroundBaseProps &
  (
    | {
        /**
         * 図形の種類を指定します。lights は遠くの灯り、slabs は浮かぶ立体、frames は重なる枠、solids は立体の骨組み、pillars は並ぶ柱、
         * tunnel は奥へ続く枠、blades はねじれる羽根、wave は点の波（立体）、dots は点の波（平面）です
         */
        pattern?: "lights";
        /**
         * 図形の形を指定します。選べる値は種類ごとに違い、先頭が既定です。
         * lights: circle・hexagon・diamond・square。slabs: plate・cube・bar。frames と tunnel: square・triangle・hexagon・circle。pillars: square・round・plate。
         * blades: plate・bar・cross。wave と dots: square・circle・diamond・cross。
         * solids: tetrahedron・cube・octahedron・dodecahedron・icosahedron・pyramid・prism・star
         * （solids だけは、指定しないと違う形の立体を組み合わせます）
         */
        shape?: "circle" | "hexagon" | "diamond" | "square";
      }
    | { pattern: "slabs"; shape?: "plate" | "cube" | "bar" }
    | { pattern: "frames"; shape?: "square" | "triangle" | "hexagon" | "circle" }
    | {
        pattern: "solids";
        shape?: "tetrahedron" | "cube" | "octahedron" | "dodecahedron" | "icosahedron" | "pyramid" | "prism" | "star";
      }
    | { pattern: "pillars"; shape?: "square" | "round" | "plate" }
    | { pattern: "tunnel"; shape?: "square" | "triangle" | "hexagon" | "circle" }
    | { pattern: "blades"; shape?: "plate" | "bar" | "cross" }
    | { pattern: "wave"; shape?: "square" | "circle" | "diamond" | "cross" }
    | { pattern: "dots"; shape?: "square" | "circle" | "diamond" | "cross" }
  );

/** 描画の間隔（ms）。ゆっくりした動きなので、30fps で足りる */
const FRAME_INTERVAL = 32;
/** 描画の解像度の倍率。この順に下げて、それでも遅い端末では静止させる */
const QUALITIES = [1, 0.6, 0.4];
/** 1 コマにこの時間（ms）より長くかかったら、はみ出した分を数える。合計が SLOW_LIMIT（ms）を超えたら、解像度を下げる */
const SLOW_FRAME = 50;
const SLOW_LIMIT = 800;
/** 1 コマで数える上限（ms）。1 回だけの引っかかりでは下げない */
const SLOW_MAX = 300;
/** 開いた直後の時刻。0 では波がそろっていて、形が単調になる */
const START_TIME = 20;
/** ぼかした図形は細かく描いても見えないので、ぼかしの幅に合わせて粗く描く。ぼかし 1px あたりの解像度の倍率の元 */
const BLUR_DETAIL = 6;
/** 図形の大きさの基準（px）。画面の広さによらず、同じ大きさで並べる */
const UNIT = 160;

/** CSS の色を、0〜1 の RGB にする（oklch などの書き方も、ブラウザに解釈させる） */
function readColor(color: string): [number, number, number] {
  const canvas = document.createElement("canvas");
  canvas.width = 1;
  canvas.height = 1;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return [0, 0, 0];
  context.fillStyle = color;
  context.fillRect(0, 0, 1, 1);
  const [r, g, b] = context.getImageData(0, 0, 1, 1).data;
  return [r / 255, g / 255, b / 255];
}

interface SceneSettings {
  shape?: string;
  scale: number;
  speed: number;
  strength: number;
  blur: number;
}

/** シェーダーのコンパイルが終わったかを確かめる間隔（ms） */
const COMPILE_POLL = 16;

/**
 * WebGL の準備。使えない環境では null を返す（図形が出ないだけで、画面の地はそのまま見える）。
 * コンパイルの完了は、画面を止めずに待つ（確かめられないブラウザでは、そのまま進む）
 */
async function createRenderer(canvas: HTMLCanvasElement, pattern: ScenePattern) {
  const gl = canvas.getContext("webgl2", { antialias: false, powerPreference: "low-power" });
  const program = gl?.createProgram();
  if (!gl || !program) return null;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX_SHADER],
    [gl.FRAGMENT_SHADER, fragmentShaderOf(pattern)],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  const parallel = gl.getExtension("KHR_parallel_shader_compile");
  while (parallel && !gl.isContextLost() && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR))
    await new Promise((resolve) => setTimeout(resolve, COMPILE_POLL));
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  const at = (name: string) => gl.getUniformLocation(program, name);
  const places = {
    res: at("uRes"),
    unit: at("uUnit"),
    scale: at("uScale"),
    time: at("uTime"),
    strength: at("uStrength"),
    face: at("uFace"),
    ink: at("uInk"),
    lines: at("uLines"),
    nears: at("uNears"),
    solids: at("uPlaces"),
    counts: at("uCounts"),
    shape: at("uShape"),
  };
  let solids: ReturnType<typeof createSolid>[] = [];
  return {
    setColors(face: string, ink: string) {
      gl.uniform3fv(places.face, readColor(face));
      gl.uniform3fv(places.ink, readColor(ink));
    },
    setShape(shape: string | undefined) {
      gl.uniform1i(places.shape, shapeIndexOf(pattern, shape));
      if (pattern !== "solids") return;
      solids = MIXED_SOLIDS.map((mixed) => createSolid(isSolid(shape) ? shape : mixed));
      gl.uniform1iv(
        places.counts,
        solids.map((edges) => edges.length),
      );
      gl.uniform3fv(
        places.solids,
        SOLID_PLACES.flatMap(({ x, y, size }) => [x, y, size]),
      );
    },
    draw(time: number, pixelRatio: number, { scale, strength }: SceneSettings) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(places.res, canvas.width, canvas.height);
      gl.uniform1f(places.unit, UNIT * scale * pixelRatio);
      gl.uniform1f(places.scale, scale);
      gl.uniform1f(places.time, time);
      gl.uniform1f(places.strength, strength);
      if (pattern === "solids") {
        const { lines, nears } = projectSolids(solids, time);
        gl.uniform4fv(places.lines, lines);
        gl.uniform2fv(places.nears, nears);
      }
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose: () => {
      if (!gl.isContextLost()) gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}

interface SceneCanvasProps extends SceneSettings {
  pattern: ScenePattern;
  color: string;
}

type SceneRenderer = NonNullable<Awaited<ReturnType<typeof createRenderer>>>;

function SceneCanvas({ pattern, shape, scale, speed, strength, blur, color }: SceneCanvasProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const settings = useRef<SceneSettings>({ shape, scale, speed, strength, blur });
  const refresh = useRef<(() => void) | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let isGone = false;
    let stop: (() => void) | null = null;
    const prepare = async () => {
      // canvas は毎回作る（片付けで WebGL を解放した canvas は、もう使えない）
      const canvas = document.createElement("canvas");
      canvas.className =
        "absolute text-(--scene-face,var(--foreground)) transition-opacity duration-(--duration-slow) ease-out-strong starting:opacity-0";
      const renderer = await createRenderer(canvas, pattern);
      if (!renderer) return;
      if (isGone) renderer.dispose();
      else stop = run(host, canvas, renderer);
    };
    // 見えてから用意する。先に中身（文字と操作）を画面に出すため、次の番に回す
    let timer = 0;
    const nearby = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      nearby.disconnect();
      timer = window.setTimeout(() => void prepare(), 0);
    });
    nearby.observe(host);
    return () => {
      isGone = true;
      clearTimeout(timer);
      nearby.disconnect();
      stop?.();
    };

    function run(host: HTMLDivElement, canvas: HTMLCanvasElement, renderer: SceneRenderer) {
      host.append(canvas);
      // ブラウザが WebGL を取り上げたとき（同時に使える数を超えたときなど）は、図形を消して画面の地を見せる
      canvas.addEventListener("webglcontextlost", () => canvas.remove());

      const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
      let time = START_TIME;
      let request = 0;
      let last = 0;
      let quality = 0;
      let pixelRatio = 1;
      let slowTime = 0;
      let isStill = false;
      let isVisible = true;
      let isDirty = true;

      const resize = () => {
        const { blur } = settings.current;
        // ぼかすと端が薄くなるので、その分だけ外へ広げる（はみ出しは親が切り取る）
        const bleed = blur * 2;
        canvas.style.inset = `${-bleed}px`;
        canvas.style.width = `calc(100% + ${bleed * 2}px)`;
        canvas.style.height = `calc(100% + ${bleed * 2}px)`;
        canvas.style.filter = blur > 0 ? `blur(${blur}px)` : "";
        // 灯りも輪郭がないので、等倍で足りる
        const detail = Math.min(pattern === "lights" ? 1 : 2, blur > 0 ? BLUR_DETAIL / blur : 2);
        pixelRatio = Math.min(window.devicePixelRatio, detail) * QUALITIES[quality];
        canvas.width = Math.max(1, Math.round((host.clientWidth + bleed * 2) * pixelRatio));
        canvas.height = Math.max(1, Math.round((host.clientHeight + bleed * 2) * pixelRatio));
      };
      const isMoving = () => settings.current.speed > 0 && !calm.matches && !isStill;
      const schedule = () => {
        if (request === 0 && isVisible && !document.hidden) request = requestAnimationFrame(frame);
      };
      /** 遅い端末では解像度を下げ、それでも遅ければ静止させる */
      const watchSpeed = (elapsed: number) => {
        slowTime = Math.max(0, slowTime + Math.min(elapsed, SLOW_MAX) - SLOW_FRAME);
        if (slowTime < SLOW_LIMIT) return;
        slowTime = 0;
        if (quality < QUALITIES.length - 1) {
          quality += 1;
          resize();
        } else {
          isStill = true;
        }
      };
      const frame = (now: number) => {
        request = 0;
        const elapsed = last === 0 ? 0 : now - last;
        if (isDirty || elapsed >= FRAME_INTERVAL || last === 0) {
          last = now;
          if (isMoving()) {
            // 止まっていた間の分は、進めない
            time += (Math.min(elapsed, 100) / 1000) * settings.current.speed;
            if (!isDirty) watchSpeed(elapsed);
          }
          isDirty = false;
          renderer.draw(time, pixelRatio, settings.current);
        }
        if (isMoving()) schedule();
        else last = 0;
      };
      const redraw = () => {
        isDirty = true;
        schedule();
      };
      const repaint = () => {
        renderer.setColors(getComputedStyle(canvas).color, getComputedStyle(host).color);
        renderer.setShape(settings.current.shape);
        redraw();
      };
      refresh.current = () => {
        resize();
        repaint();
      };

      const sizes = new ResizeObserver(() => {
        resize();
        // 大きさを変えると canvas は空になる。次の番まで待たずに描き、幅を引いて変えている間もちらつかせない
        renderer.draw(time, pixelRatio, settings.current);
        redraw();
      });
      sizes.observe(host);
      const views = new IntersectionObserver(([entry]) => {
        isVisible = entry.isIntersecting;
        last = 0;
        schedule();
      });
      views.observe(host);
      // テーマの切り替えは、html の属性（class・style）に出る
      const themes = new MutationObserver(repaint);
      themes.observe(document.documentElement, { attributes: true });
      const resume = () => {
        last = 0;
        redraw();
      };
      document.addEventListener("visibilitychange", resume);
      calm.addEventListener("change", resume);
      resize();
      repaint();

      return () => {
        cancelAnimationFrame(request);
        refresh.current = null;
        sizes.disconnect();
        views.disconnect();
        themes.disconnect();
        document.removeEventListener("visibilitychange", resume);
        calm.removeEventListener("change", resume);
        canvas.remove();
        renderer.dispose();
      };
    }
  }, [pattern]);

  useEffect(() => {
    settings.current = { shape, scale, speed, strength, blur };
    refresh.current?.();
  }, [shape, scale, speed, strength, blur, color]);

  // 文字の色は、光の色を読み取るための指定（変数を、ブラウザに計算させる）
  if (pattern === "lights")
    return (
      <div
        ref={hostRef}
        style={{ "--scene-color": color } as React.CSSProperties}
        className="scene-lights absolute inset-0"
      />
    );
  return <div ref={hostRef} style={{ color }} className="absolute inset-0 opacity-(--scene)" />;
}

/**
 * 画面の奥で、単純な図形がゆっくり動く背景です。色はカラーテーマに合わせて変わります。
 * アプリ全体に敷くときは AppFrame の background に渡します。一部に敷くときは、position と isolation を指定した要素の中に置くと、その後ろいっぱいに広がります。
 * 見えていない間と「動きを減らす」設定では止まり、描画が遅い端末では解像度を下げます
 */
export function SceneBackground({
  pattern = "lights",
  shape,
  color = "var(--primary)",
  scale = 1,
  speed = 1,
  strength = 0.5,
  blur = pattern === "lights" ? 0 : 12,
  image,
  className,
  ...props
}: SceneBackgroundProps) {
  return (
    <div
      aria-hidden
      data-slot="scene-background"
      className={cn("pointer-events-none absolute inset-0 -z-1 overflow-clip", className)}
      {...props}
    >
      {image === undefined ? (
        <SceneCanvas
          pattern={pattern}
          shape={shape}
          color={color}
          scale={Math.max(0.1, scale)}
          speed={Math.max(0, speed)}
          strength={Math.max(0, Math.min(1, strength))}
          blur={Math.max(0, blur)}
        />
      ) : (
        <img src={image} alt="" className="absolute inset-0 size-full object-cover" />
      )}
    </div>
  );
}
