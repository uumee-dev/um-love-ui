import {
  addDays,
  BarList,
  Button,
  CardGrid,
  Empty,
  Notice,
  PageHeader,
  Panel,
  Stack,
  Stat,
  StatGroup,
  type Task,
  Text,
  Timeline,
  type TimelineItem,
} from "@uumee/um-love-ui";
import { ImagePlus, LayoutDashboard } from "lucide-react";
import {
  addedIn,
  CAPACITY,
  daysUntilFull,
  type Photo,
  shortDate,
  size,
  TAG_TONES,
  TAGS,
  TODAY,
  totalSize,
} from "./data";

interface OverviewViewProps {
  photos: readonly Photo[];
  tasks: readonly Task[];
  activity: readonly TimelineItem[];
  onOpenTasks: () => void;
  /** そのタグの写真の一覧へ */
  onOpenTag: (tag: string) => void;
  /** 容量の大きい順の一覧へ */
  onOpenLargest: () => void;
  /** 写真を追加するダイアログを開く */
  onAdd: () => void;
}

/** どこから手を付けるかを決める画面 */
export function OverviewView({
  photos,
  tasks,
  activity,
  onOpenTasks,
  onOpenTag,
  onOpenLargest,
  onAdd,
}: OverviewViewProps) {
  const used = totalSize(photos);
  const daysLeft = daysUntilFull(photos);
  const failed = tasks.filter((task) => task.status === "failed");
  const addButton = (
    <Button variant="solid" icon={<ImagePlus />} onClick={onAdd}>
      写真を追加
    </Button>
  );
  const gb = (bytes: number) => bytes / 1024 ** 3;
  return (
    <Stack gap="none">
      <PageHeader
        title="概要"
        icon={<LayoutDashboard />}
        tone="violet"
        description="枚数と容量、最近の変更です。"
        actions={photos.length > 0 && addButton}
      />
      {photos.length === 0 ? (
        <Empty
          icon={<ImagePlus />}
          title="写真がまだありません"
          description="写真を追加すると、容量と履歴がここに出ます。"
          action={addButton}
        />
      ) : (
        <Stack>
          {failed.map((task) => (
            <Notice
              key={task.id}
              tone="danger"
              title={`${task.label}に失敗しました`}
              action={
                <Button size="sm" onClick={onOpenTasks}>
                  処理を見る
                </Button>
              }
            >
              {task.detail}
            </Notice>
          ))}
          {used >= CAPACITY * 0.8 && daysLeft !== null && (
            <Notice
              tone="warning"
              title={daysLeft > 0 ? `あと ${daysLeft} 日ほどで、容量がいっぱいになります` : "容量がいっぱいです"}
              action={
                <Button size="sm" onClick={onOpenLargest}>
                  大きい写真を見る
                </Button>
              }
            >
              {daysLeft > 0
                ? `今月の増え方が続くと、${shortDate(addDays(TODAY, daysLeft))}ごろに写真を追加できなくなります。`
                : "写真を削除すると、また追加できます。"}
            </Notice>
          )}
          <StatGroup>
            <Stat
              label="今月の追加"
              value={addedIn(photos, "2026-12").length}
              unit="枚"
              previous={addedIn(photos, "2026-11").length}
              previousLabel="11 月"
            />
            <Stat
              label="使っている容量"
              value={gb(used)}
              unit="GB"
              limit={gb(CAPACITY)}
              format={(value) => value.toFixed(1)}
            />
          </StatGroup>
          <CardGrid min={20} fill>
            <Panel title="タグごとの容量">
              <BarList
                label="タグごとの容量"
                limit={5}
                format={size}
                onOpen={onOpenTag}
                items={TAGS.flatMap((tag) => {
                  const tagged = photos.filter((photo) => photo.tags.includes(tag));
                  if (tagged.length === 0) return [];
                  return {
                    id: tag,
                    label: tag,
                    value: totalSize(tagged),
                    note: `${tagged.length} 枚`,
                    tone: TAG_TONES[tag],
                  };
                })}
                empty={<Empty title="タグの付いた写真はありません" />}
              />
              <Text size="xs" color="muted">
                複数のタグが付いた写真は、それぞれのタグに数えます。タグのない写真は含みません。
              </Text>
            </Panel>
            <Panel title="最近の履歴">
              <Timeline label="最近の履歴" items={activity} limit={5} />
            </Panel>
          </CardGrid>
        </Stack>
      )}
    </Stack>
  );
}
