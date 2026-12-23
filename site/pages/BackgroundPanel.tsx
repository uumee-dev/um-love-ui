import {
  Button,
  CardGrid,
  CodeBlock,
  ColorInput,
  Panel,
  SceneBackground,
  Select,
  Slider,
  Stack,
} from "@uumee/um-love-ui";
import { RotateCcw } from "lucide-react";
import { type BackgroundSettings, backgroundProps, DEFAULT_BACKGROUND, useBackground } from "../background";
import { blurIn, SCENE_NAMES, SCENES, shapeIn, shapesOf } from "../scenes";
import styles from "./ThemePage.module.css";

const PATTERNS = [
  ...SCENE_NAMES.map((value) => ({ value, label: SCENES[value].label })),
  { value: "none" as const, label: "敷かない" },
];
const times = (value: number) => `${value.toFixed(1)} 倍`;

/** いまの設定を、アプリに貼れるコードにする。部品の既定と同じ値は書かない */
function codeOf(settings: BackgroundSettings) {
  const props = backgroundProps(settings);
  if (!props) return '<AppFrame brand="アプリの名前">…</AppFrame>';
  const { pattern = "lights", shape, color, scale, speed, strength, blur } = props;
  const isFirst = settings.pattern !== "none" && shape === shapeIn(settings.pattern, null);
  const texts = [
    pattern !== "lights" && `pattern="${pattern}"`,
    shape && !isFirst && `shape="${shape}"`,
    color && `color="${color}"`,
    scale !== 1 && `scale={${scale}}`,
    speed !== 1 && `speed={${speed}}`,
    strength !== 0.5 && `strength={${strength}}`,
    blur !== blurIn(pattern, null) && `blur={${blur}}`,
  ].filter(Boolean);
  return `<AppFrame
  brand="アプリの名前"
  background={<SceneBackground ${texts.map((text) => `${text} `).join("")}/>}
>
  …
</AppFrame>`;
}

/** 動く背景を決める。変えると、すぐにサイト全体の背景が変わる */
export function BackgroundPanel() {
  const { background, setBackground } = useBackground();
  const { pattern, shape, color, scale, speed, strength, blur } = background;
  const change = (next: Partial<BackgroundSettings>) => setBackground({ ...background, ...next });
  const scene = backgroundProps(background);
  const isDefault = JSON.stringify(background) === JSON.stringify(DEFAULT_BACKGROUND);
  return (
    <Stack>
      <Panel>
        <Stack>
          {/* 狭い画面では、面の外に背景がほとんど見えない。ここで同じものを見せる */}
          <div className={styles.scene}>{scene ? <SceneBackground {...scene} /> : <span>背景を敷きません</span>}</div>
          <CardGrid min={15}>
            <Select
              label="図形の種類"
              value={pattern}
              options={PATTERNS}
              onValueChange={(next) => change({ pattern: next })}
            />
            {pattern !== "none" && (
              <>
                <Select
                  label="図形の形"
                  value={shapeIn(pattern, shape)}
                  options={shapesOf(pattern)}
                  onValueChange={(next) => change({ shape: next })}
                />
                <ColorInput
                  label="光の色"
                  optional
                  noneLabel="テーマの色"
                  value={color}
                  onValueChange={(next) => change({ color: next })}
                />
                <Slider
                  label="大きさ"
                  min={0.3}
                  max={3}
                  step={0.1}
                  value={scale}
                  onValueChange={(next) => change({ scale: next })}
                  format={times}
                />
                <Slider
                  label="速さ"
                  description="0 にすると止まります。"
                  min={0}
                  max={4}
                  step={0.1}
                  value={speed}
                  onValueChange={(next) => change({ speed: next })}
                  format={times}
                />
                <Slider
                  label="濃さ"
                  description="文章のある画面では、0.4 までにします。"
                  min={0}
                  max={1}
                  step={0.05}
                  value={strength}
                  onValueChange={(next) => change({ strength: next })}
                  format={String}
                />
                <Slider
                  label="ぼかし"
                  description="0 にすると、輪郭がくっきり出ます。"
                  min={0}
                  max={40}
                  value={blurIn(pattern, blur)}
                  onValueChange={(next) => change({ blur: next })}
                  format={(px) => `${px} px`}
                />
              </>
            )}
          </CardGrid>
          <div>
            <Button icon={<RotateCcw />} disabled={isDefault} onClick={() => setBackground(DEFAULT_BACKGROUND)}>
              はじめの背景に戻す
            </Button>
          </div>
        </Stack>
      </Panel>
      <CodeBlock title="App.tsx">{codeOf(background)}</CodeBlock>
    </Stack>
  );
}
