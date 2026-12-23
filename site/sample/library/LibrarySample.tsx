import {
  AppFrame,
  AsidePanel,
  CommandMenu,
  ConfirmDialog,
  IconButton,
  NavGroup,
  NavItem,
  SceneBackground,
  type Task,
  type Tone,
  toast,
  useLeaveGuard,
} from "@uumee/um-love-ui";
import { HardDriveUpload, Images, Info, LayoutDashboard, ListChecks, LogOut, Search, Settings2 } from "lucide-react";
import { type ReactNode, useState } from "react";
import { AddPhotosDialog } from "./AddPhotosDialog";
import {
  activityOf,
  type Change,
  FOLDER_NAMES,
  historyOf,
  type Photo,
  PHOTO_LIST,
  shortDate,
  size,
  totalSize,
} from "./data";
import { OverviewView } from "./OverviewView";
import { type DetailSection, PhotoActions, PhotoDetail } from "./PhotoDetail";
import { PhotosView } from "./PhotosView";
import { DEFAULT_SETTINGS, type Settings, SettingsView } from "./SettingsView";
import { TasksView } from "./TasksView";
import { usePhotoList } from "./usePhotoList";

type ViewId = "overview" | "photos" | "tasks" | "settings";

const NAV: { id: ViewId; label: string; icon: ReactNode; tone: Tone }[] = [
  { id: "overview", label: "概要", icon: <LayoutDashboard />, tone: "violet" },
  { id: "photos", label: "写真", icon: <Images />, tone: "sky" },
  { id: "tasks", label: "処理", icon: <ListChecks />, tone: "emerald" },
];

const FIRST_TASKS: Task[] = [
  {
    id: "backup",
    label: "バックアップ",
    status: "running",
    percent: 65,
    icon: <HardDriveUpload />,
  },
  { id: "old", label: "「街歩き」の書き出し", status: "failed", detail: "保存先の容量が足りません" },
];

/** サンプル。写真と素材を整理するアプリ */
export function LibrarySample({ onExit }: { onExit: () => void }) {
  const [photos, setPhotos] = useState(PHOTO_LIST);
  const [tasks, setTasks] = useState(FIRST_TASKS);
  const [view, setView] = useState<ViewId>("photos");
  const [openId, setOpenId] = useState<string | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const list = usePhotoList(photos, { persist: onExit !== undefined });
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [preview, setPreview] = useState<Settings | null>(null);
  const { scene, sceneSpeed } = preview ?? settings;
  const [isAdding, setIsAdding] = useState(false);
  const [changes, setChanges] = useState<Change[]>([]);
  const [sections, setSections] = useState<DetailSection[]>([]);
  // 閉じる動きの間も中身が変わらないように、対象は閉じても残す
  const [deleting, setDeleting] = useState<{ photos: readonly Photo[]; isOpen: boolean }>({
    photos: [],
    isOpen: false,
  });
  // 閉じた後も、最後に見た写真を覚える。ヘッダーのボタンで、もう一度開ける
  const [lastId, setLastId] = useState(openId);
  if (openId !== null && openId !== lastId) setLastId(openId);
  const shownPhoto = photos.find((photo) => photo.id === lastId);
  const at = list.shown.findIndex((photo) => photo.id === lastId);
  // バックアップの枚数は、いまの写真の数から出す。写真がなければ、処理もない
  const shownTasks = tasks.flatMap((task) => {
    if (task.id !== "backup") return task;
    const done = Math.floor((photos.length * (task.percent ?? 0)) / 100);
    return photos.length === 0 ? [] : { ...task, detail: `${done} / ${photos.length} 枚、あと 2 分ほど` };
  });
  const active = shownTasks.filter((task) => task.status === "running" || task.status === "queued").length;

  const guard = useLeaveGuard();
  const go = (next: ViewId) =>
    guard(() => {
      setView(next);
      setOpenId(null);
    });
  const record = (change: Omit<Change, "id" | "time">) =>
    setChanges((now) => {
      const time = new Date().toLocaleTimeString("ja-JP", { hour: "2-digit", minute: "2-digit" });
      // 入力中の 1 文字ずつは、1 件にまとめる
      const rest = now[0]?.key === change.key ? now.slice(1) : now;
      return [{ ...change, id: `change-${rest.length}`, time }, ...rest];
    });
  const changePhoto = (next: Photo) => {
    const before = photos.find((photo) => photo.id === next.id);
    if (!before) return;
    setPhotos(photos.map((photo) => (photo.id === next.id ? next : photo)));
    const [field, title] =
      before.title !== next.title
        ? ["title", `名前を「${next.title}」に変更`]
        : before.place !== next.place
          ? ["place", `場所を「${next.place}」に変更`]
          : before.taken !== next.taken
            ? ["taken", `撮影日を ${shortDate(next.taken)}に変更`]
            : before.note !== next.note
              ? ["note", "メモを変更"]
              : ["tags", "タグを変更"];
    record({
      key: `${next.id}-${field}`,
      photoIds: [next.id],
      target: `「${next.title}」`,
      title,
      detail: field === "tags" ? next.tags.join("、") || "タグなし" : undefined,
    });
  };
  const exportPhotos = (targets: readonly Photo[]) => {
    const label = targets.length === 1 ? `「${targets[0].title}」の書き出し` : `写真 ${targets.length} 枚の書き出し`;
    setTasks((now) => [
      { id: `export-${now.length}`, label, status: "queued", icon: <Images />, detail: "バックアップの後に始まります" },
      ...now,
    ]);
    record({
      key: `export-${tasks.length}`,
      photoIds: targets.map((photo) => photo.id),
      target: targets.length === 1 ? `「${targets[0].title}」` : undefined,
      title: targets.length === 1 ? "書き出しを追加" : `写真 ${targets.length} 枚の書き出しを追加`,
    });
    toast.success(`${label}を追加しました`, { action: { label: "処理を見る", onClick: () => go("tasks") } });
  };
  const addPhotos = (added: Photo[]) => {
    const before = photos;
    setPhotos([...added, ...photos]);
    // 追加した写真が絞り込みで見えないと、失敗に見える
    list.reveal(added);
    toast.success(`写真 ${added.length} 枚を追加しました`, {
      action: { label: "元に戻す", onClick: () => setPhotos(before) },
    });
  };
  const movePhotos = (ids: readonly string[], folder: string) => {
    const before = photos;
    setPhotos(photos.map((photo) => (ids.includes(photo.id) ? { ...photo, folder } : photo)));
    toast.success(`写真 ${ids.length} 枚を「${FOLDER_NAMES[folder]}」に移しました`, {
      action: { label: "元に戻す", onClick: () => setPhotos(before) },
    });
  };
  const askRemove = (targets: readonly Photo[]) => setDeleting({ photos: targets, isOpen: true });
  const removePhotos = (ids: readonly string[]) => {
    const before = photos;
    setPhotos(photos.filter((photo) => !ids.includes(photo.id)));
    list.setSelected((now) => now.filter((id) => !ids.includes(id)));
    if (openId && ids.includes(openId)) setOpenId(null);
    toast.success(`写真 ${ids.length} 枚を削除しました`, {
      action: { label: "元に戻す", onClick: () => setPhotos(before) },
    });
  };
  const item = (id: ViewId, label: string, icon: ReactNode, tone?: Tone, count?: number) => (
    <NavItem
      key={id}
      label={label}
      icon={icon}
      tone={tone}
      count={count}
      current={view === id}
      href={`#${id}`}
      onClick={(event) => {
        event.preventDefault();
        go(id);
      }}
    />
  );
  const [only] = deleting.photos;
  return (
    <AppFrame
      brand="写真と素材"
      onHome={() => go("overview")}
      headerActions={
        <>
          <IconButton label="検索" icon={<Search />} tooltipSide="bottom" onClick={() => setIsSearchOpen(true)} />
          <CommandMenu
            open={isSearchOpen}
            onOpenChange={setIsSearchOpen}
            placeholder="写真や画面を検索"
            options={[
              ...photos.map((photo) => ({
                value: photo.id,
                label: photo.title,
                description: photo.tags.join("、"),
                icon: <Images />,
                meta: shortDate(photo.date),
                group: "写真",
              })),
              ...NAV.map((entry) => ({ value: entry.id, label: entry.label, icon: entry.icon, group: "画面" })),
              { value: "settings", label: "設定", icon: <Settings2 />, group: "画面" },
            ]}
            onSelect={(value) => {
              if (photos.some((photo) => photo.id === value)) {
                guard(() => {
                  setView("photos");
                  setOpenId(value);
                });
              } else go(value as ViewId);
            }}
          />
        </>
      }
      storageKey="um-love-ui:sample-library"
      background={
        scene === "none" ? undefined : (
          <SceneBackground pattern={scene as "lights"} speed={Number(sceneSpeed)} strength={0.4} />
        )
      }
      nav={
        <>
          <NavGroup>
            {NAV.map((entry) =>
              item(entry.id, entry.label, entry.icon, entry.tone, entry.id === "tasks" && active ? active : undefined),
            )}
          </NavGroup>
          <NavGroup end>
            {item("settings", "設定", <Settings2 />, "pink")}
            <NavItem
              label="サンプルを終える"
              icon={<LogOut />}
              href="?page=sample"
              onClick={(event) => {
                event.preventDefault();
                guard(onExit);
              }}
            />
          </NavGroup>
        </>
      }
      aside={openId === null ? null : "photo"}
      onAsideChange={(value) => setOpenId(value === null ? null : (shownPhoto?.id ?? null))}
    >
      {view === "photos" && shownPhoto && (
        <AsidePanel
          value="photo"
          label="写真の情報"
          icon={<Info />}
          actions={
            <PhotoActions onExport={() => exportPhotos([shownPhoto])} onRemove={() => askRemove([shownPhoto])} />
          }
        >
          <PhotoDetail
            key={shownPhoto.id}
            photo={shownPhoto}
            history={historyOf(shownPhoto, changes)}
            sections={sections}
            onSectionsChange={setSections}
            onChange={changePhoto}
            position={at === -1 ? undefined : { index: at, total: list.shown.length }}
            onStep={(step) => setOpenId(list.shown[at + step].id)}
          />
        </AsidePanel>
      )}
      {view === "overview" && (
        <OverviewView
          photos={photos}
          tasks={shownTasks}
          activity={activityOf(photos, changes)}
          onOpenTasks={() => go("tasks")}
          onOpenTag={(tag) => {
            list.clear();
            list.setTag(tag);
            go("photos");
          }}
          onOpenLargest={() => {
            list.clear();
            list.setSort({ key: "size", direction: "desc" });
            go("photos");
          }}
          onAdd={() => setIsAdding(true)}
        />
      )}
      {view === "photos" && (
        <PhotosView
          photos={photos}
          list={list}
          onAdd={() => setIsAdding(true)}
          openId={openId}
          onOpen={setOpenId}
          onExport={exportPhotos}
          onRemove={askRemove}
          onMove={movePhotos}
        />
      )}
      {view === "tasks" && <TasksView tasks={shownTasks} onChange={setTasks} />}
      {view === "settings" && (
        <SettingsView photos={photos} saved={settings} onSave={setSettings} onPreview={setPreview} />
      )}
      <AddPhotosDialog
        open={isAdding}
        onOpenChange={setIsAdding}
        used={totalSize(photos)}
        onAdd={addPhotos}
        openedFolder={list.folder}
      />
      <ConfirmDialog
        open={deleting.isOpen}
        onOpenChange={(isOpen) => setDeleting((now) => ({ ...now, isOpen }))}
        title={
          deleting.photos.length === 1
            ? `「${only.title}」を削除しますか？`
            : `写真 ${deleting.photos.length} 枚を削除しますか？`
        }
        description={`合わせて ${size(totalSize(deleting.photos))} が空きます。直後に出る通知の「元に戻す」で取り消せます。`}
        targets={deleting.photos.length > 1 ? deleting.photos.map((photo) => photo.title) : undefined}
        confirmLabel="削除する"
        danger
        onConfirm={() => removePhotos(deleting.photos.map((photo) => photo.id))}
      />
    </AppFrame>
  );
}
