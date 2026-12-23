import {
  Button,
  DateInput,
  DescriptionList,
  Disclosure,
  IconButton,
  ImageView,
  ImageViewer,
  InlineEdit,
  Stack,
  TagInput,
  Text,
  Textarea,
  Timeline,
  type TimelineItem,
} from "@uumee/um-love-ui";
import { ChevronLeft, ChevronRight, Download, Trash2 } from "lucide-react";
import { useState } from "react";
import { PEOPLE } from "../../art/people";
import { type Photo, shortDate, size, TAGS, TODAY } from "./data";

export type DetailSection = "info" | "history";

interface PhotoDetailProps {
  photo: Photo;
  history: readonly TimelineItem[];
  /** 開いている折りたたみ。次の写真へ進んでも、同じ項目を見比べられるようにする */
  sections: readonly DetailSection[];
  onSectionsChange: (sections: DetailSection[]) => void;
  onChange: (photo: Photo) => void;
  /** 一覧の並びの中の位置。絞り込みで一覧にないときは省く */
  position?: { index: number; total: number };
  /** 一覧の前（-1）か次（1）の写真へ進む */
  onStep: (step: number) => void;
}

interface PhotoActionsProps {
  onExport: () => void;
  onRemove: () => void;
}

/** 開いている写真への操作。パネルの下にいつも残す */
export function PhotoActions({ onExport, onRemove }: PhotoActionsProps) {
  return (
    <>
      <Button icon={<Download />} onClick={onExport}>
        書き出す
      </Button>
      <Button variant="ghost" danger icon={<Trash2 />} onClick={onRemove}>
        削除
      </Button>
    </>
  );
}

/** 右に出す、写真 1 枚の情報。名前・タグ・場所・メモはその場で変えられる */
export function PhotoDetail({
  photo,
  history,
  sections,
  onSectionsChange,
  onChange,
  position,
  onStep,
}: PhotoDetailProps) {
  const [isViewing, setIsViewing] = useState(false);
  const owner = PEOPLE[photo.owner];
  const section = (id: DetailSection) => ({
    open: sections.includes(id),
    onOpenChange: (isOpen: boolean) =>
      onSectionsChange(isOpen ? [...sections, id] : sections.filter((item) => item !== id)),
  });
  return (
    <Stack>
      {position && (
        <Stack direction="row" gap="sm" justify="between">
          <IconButton
            label="前の写真"
            icon={<ChevronLeft />}
            variant="outline"
            size="sm"
            disabled={position.index === 0}
            onClick={() => onStep(-1)}
          />
          <Text size="sm" color="muted">
            {position.index + 1} / {position.total}
          </Text>
          <IconButton
            label="次の写真"
            icon={<ChevronRight />}
            variant="outline"
            size="sm"
            disabled={position.index === position.total - 1}
            onClick={() => onStep(1)}
          />
        </Stack>
      )}
      <InlineEdit label="写真の名前" value={photo.title} onSave={(title) => onChange({ ...photo, title })} />
      <ImageView src={photo.src} alt={photo.title} aspect="landscape" onOpen={() => setIsViewing(true)} />
      <ImageViewer
        images={[{ src: photo.src, alt: photo.title, caption: `${shortDate(photo.date)}に追加、${size(photo.size)}` }]}
        index={isViewing ? 0 : null}
        onIndexChange={(index) => setIsViewing(index !== null)}
      />
      <TagInput
        label="タグ"
        options={TAGS.map((name) => ({ value: name, label: name }))}
        value={photo.tags}
        onValueChange={(tags) => onChange({ ...photo, tags })}
      />
      <div>
        <Disclosure title="詳しい情報" note={size(photo.size)} {...section("info")}>
          <Stack>
            <DescriptionList
              items={[
                {
                  label: "場所",
                  value: (
                    <InlineEdit
                      label="場所"
                      size="sm"
                      value={photo.place}
                      onSave={(place) => onChange({ ...photo, place })}
                    />
                  ),
                },
                { label: "容量", value: size(photo.size) },
                { label: "カメラ", value: photo.camera },
                {
                  label: "追加した人",
                  value: owner.name,
                },
                { label: "追加した日", value: `2026 年 ${shortDate(photo.date)}` },
              ]}
            />
            <DateInput
              label="撮影日"
              value={photo.taken}
              max={TODAY}
              onValueChange={(taken) => taken && onChange({ ...photo, taken })}
            />
            <Textarea
              label="メモ"
              placeholder="使う予定など"
              value={photo.note}
              onValueChange={(note) => onChange({ ...photo, note })}
            />
          </Stack>
        </Disclosure>
        <Disclosure title="変更の履歴" note={`${history.length} 件`} {...section("history")}>
          <Timeline label="変更の履歴" items={history} limit={5} />
        </Disclosure>
      </div>
    </Stack>
  );
}
