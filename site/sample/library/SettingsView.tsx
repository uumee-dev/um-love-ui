import {
  Meter,
  PageHeader,
  Panel,
  PanelRow,
  RadioGroup,
  SaveBar,
  Select,
  Stack,
  Switch,
  TimeInput,
  ToggleGroup,
  toast,
  useUnsavedChanges,
} from "@uumee/um-love-ui";
import { Settings2 } from "lucide-react";
import { useEffect, useState } from "react";
import { PEOPLE } from "../../art/people";
import { SCENES } from "../../scenes";
import { CAPACITY, type Photo, size, totalSize } from "./data";

export const DEFAULT_SETTINGS = {
  place: "tokyo",
  auto: true,
  mobile: false,
  night: true,
  nightTime: "02:00" as string | null,
  scope: "team",
  // 写真を選ぶ画面なので、はじめは何も動かさない
  scene: "none",
  sceneSpeed: "1",
};
export type Settings = typeof DEFAULT_SETTINGS;

interface SettingsViewProps {
  photos: readonly Photo[];
  /** 保存してある設定。画面を移っても残るように、サンプルの上で持つ */
  saved: Settings;
  onSave: (settings: Settings) => void;
  /** 選んでいる途中の背景を、保存する前に画面へ出す。null で、保存してある背景に戻す */
  onPreview: (settings: Settings | null) => void;
}

const SCENE_OPTIONS = [
  { value: "none", label: "敷かない", description: "写真だけを見せます" },
  { value: "lights", label: SCENES.lights.label, description: "丸い光がゆっくり漂います" },
  { value: "pillars", label: SCENES.pillars.label, description: "柱の間を光が通ります" },
  { value: "wave", label: SCENES.wave.label, description: "点の面が波打ちます" },
];

export function SettingsView({ photos, saved, onSave, onPreview }: SettingsViewProps) {
  const [draft, setDraft] = useState<Settings>(saved);
  const change = (next: Partial<Settings>) => setDraft((now) => ({ ...now, ...next }));
  useEffect(() => onPreview(draft), [draft, onPreview]);
  useEffect(() => () => onPreview(null), [onPreview]);
  const changes = (Object.keys(draft) as (keyof Settings)[]).filter((key) => draft[key] !== saved[key]).length;
  const save = () => {
    onSave(draft);
    toast.success("設定を保存しました");
  };
  useUnsavedChanges({ dirty: changes > 0, label: "設定", onSave: save });
  return (
    <Stack width="reading" gap="none" grow>
      <PageHeader
        title="設定"
        icon={<Settings2 />}
        tone="pink"
        description="バックアップ、書き出し、共有、見た目を決めます。"
      />
      <Stack grow>
        <Panel title="バックアップ">
          <PanelRow label="自動でバックアップする" description="追加した写真から順に保存します">
            <Switch checked={draft.auto} onCheckedChange={(auto) => change({ auto })} />
          </PanelRow>
          <PanelRow label="モバイル通信でも続ける">
            <Switch checked={draft.mobile} onCheckedChange={(mobile) => change({ mobile })} />
          </PanelRow>
          <PanelRow label="保存する場所">
            <Select
              value={draft.place}
              onValueChange={(place) => change({ place })}
              options={[
                { value: "tokyo", label: "東京", description: "国内の配信に十分" },
                { value: "world", label: "世界の全地域", description: "どこからでも速い" },
              ]}
            />
          </PanelRow>
          <Meter
            label="使っている容量"
            value={totalSize(photos)}
            max={CAPACITY}
            warnAt={CAPACITY * 0.8}
            format={(value, max) => `${size(value)} / ${size(max)}`}
          />
        </Panel>
        <Panel title="書き出し">
          <PanelRow label="夜の間に自動で書き出す" description="その日に追加した写真を、まとめて書き出します">
            <Switch checked={draft.night} onCheckedChange={(night) => change({ night })} />
          </PanelRow>
          <PanelRow label="始める時刻">
            <TimeInput
              value={draft.nightTime}
              disabled={!draft.night}
              onValueChange={(nightTime) => change({ nightTime: nightTime ?? draft.nightTime })}
            />
          </PanelRow>
        </Panel>
        <Panel title="共有">
          <RadioGroup
            cards
            label="新しいフォルダを見られる人"
            value={draft.scope}
            onValueChange={(scope) => change({ scope })}
            options={[
              { value: "me", label: "自分だけ", description: "後から招待できます" },
              { value: "team", label: "メンバー全員", description: `いまは ${Object.keys(PEOPLE).length} 人` },
            ]}
          />
        </Panel>
        <Panel title="見た目">
          <PanelRow label="背景" description="選ぶと、保存する前に画面で確かめられます">
            <Select value={draft.scene} onValueChange={(scene) => change({ scene })} options={SCENE_OPTIONS} />
          </PanelRow>
          <PanelRow label="背景の速さ">
            <ToggleGroup
              value={draft.sceneSpeed}
              disabled={draft.scene === "none"}
              onValueChange={(sceneSpeed) => change({ sceneSpeed })}
              options={[
                { value: "0", label: "止める" },
                { value: "1", label: "標準" },
                { value: "2.5", label: "速い" },
              ]}
            />
          </PanelRow>
        </Panel>
        <SaveBar changes={changes} onReset={() => setDraft(saved)} onSave={save} />
      </Stack>
    </Stack>
  );
}
