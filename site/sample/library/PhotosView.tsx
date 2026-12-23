import {
  Avatar,
  Badge,
  BadgeList,
  Button,
  CardGrid,
  ContextMenu,
  DataTable,
  DragMove,
  type TreeNode,
  Empty,
  TreeView,
  ListToolbar,
  MediaCard,
  type MenuEntry,
  MoveDialog,
  PageHeader,
  SelectionBar,
  SidePanel,
} from "@uumee/um-love-ui";
import {
  Download,
  FolderInput,
  ImageOff,
  Images,
  ImagePlus,
  LayoutGrid,
  Maximize2,
  Table2,
  Trash2,
  Folder,
  FolderOpen,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { PEOPLE } from "../../art/people";
import { FOLDER_NAMES, folderNodes, type Photo, shortDate, size, TAG_TONES, TAGS, TODAY, totalSize } from "./data";
import type { usePhotoList } from "./usePhotoList";
import styles from "./PhotosView.module.css";

interface PhotosViewProps {
  photos: readonly Photo[];
  list: ReturnType<typeof usePhotoList>;
  openId: string | null;
  onOpen: (id: string) => void;
  onExport: (photos: readonly Photo[]) => void;
  /** 削除の確認を開く */
  onRemove: (photos: readonly Photo[]) => void;
  /** 写真を追加するダイアログを開く */
  onAdd: () => void;
  /** 写真をフォルダに移す */
  onMove: (ids: readonly string[], folder: string) => void;
}

/** 写真を入れられるのは、末端のフォルダだけ */
const HOLDS_PHOTOS = ["izu", "yatsu", "town"];

export function PhotosView({ photos, list, openId, onOpen, onExport, onRemove, onAdd, onMove }: PhotosViewProps) {
  const { shown, folder, setFolder, selected, setSelected, view } = list;
  // 絞り込みで見えなくなった写真も、選んだままにする（件数は、表示の外の分として出す）
  const targets = photos.filter((photo) => selected.includes(photo.id));
  const hidden = targets.filter((photo) => !shown.includes(photo)).length;
  const root = useRef<HTMLDivElement>(null);
  // 閉じる動きの間も中身が変わらないように、対象は閉じても残す
  const [moving, setMoving] = useState<{ ids: string[]; isOpen: boolean }>({ ids: [], isOpen: false });
  const askMove = (ids: string[]) => setMoving({ ids, isOpen: true });
  const moveTree = (nodes: readonly TreeNode[]): TreeNode[] =>
    nodes.map((node) => ({
      ...node,
      disabled: !HOLDS_PHOTOS.includes(node.id),
      children: node.children && moveTree(node.children),
    }));
  const movingFolders = new Set(photos.filter((photo) => moving.ids.includes(photo.id)).map((photo) => photo.folder));
  // 開いている写真を見失わないように、一覧の中で見える所まで送る。scrollIntoView は外側のページまで動くので使わない
  useEffect(() => {
    const card = openId && root.current?.querySelector(`[data-photo="${openId}"], tr[aria-current]`);
    if (!card) return;
    // 表は中でもスクロールするので、内側から順に送る
    for (let scroller = card.parentElement; scroller; scroller = scroller.parentElement) {
      if (scroller.scrollHeight > scroller.clientHeight && getComputedStyle(scroller).overflowY === "auto") {
        const box = card.getBoundingClientRect();
        const frame = scroller.getBoundingClientRect();
        const head = scroller.querySelector(":scope > table > thead")?.getBoundingClientRect().height ?? 0;
        const foot = scroller.querySelector(":scope > table > tfoot")?.getBoundingClientRect().height ?? 0;
        const above = box.top - frame.top - head;
        const below = box.bottom - frame.bottom + foot;
        if (above < 0) scroller.scrollBy(0, above - 16);
        else if (below > 0) scroller.scrollBy(0, Math.min(below + 16, above - 16));
      }
      if (scroller.tagName === "MAIN") break;
    }
  }, [openId, view]);

  const addButton = (
    <Button variant="solid" icon={<ImagePlus />} onClick={onAdd}>
      写真を追加
    </Button>
  );
  // 撮った日が分かるように、日ごとの枚数を期間のカレンダーに出す
  const shots: Record<string, number> = {};
  for (const photo of photos) shots[photo.taken] = (shots[photo.taken] ?? 0) + 1;
  if (photos.length === 0)
    return (
      <>
        <PageHeader
          title={FOLDER_NAMES.all}
          icon={<Images />}
          tone="sky"
          description="写真を、フォルダに分けて整理します。"
        />
        <Empty
          icon={<ImagePlus />}
          title="写真がまだありません"
          description="写真を追加すると、ここに並びます。"
          action={addButton}
        />
      </>
    );
  const pick = (id: string, isOn: boolean) =>
    setSelected((now) => (isOn ? [...now, id] : now.filter((item) => item !== id)));
  // カードの右クリック（長押し）と、表の行の操作は、同じ内容にする
  const actionsFor = (photo: Photo): MenuEntry[] => [
    { label: "開く", icon: <Maximize2 />, onSelect: () => onOpen(photo.id) },
    { label: "書き出す", icon: <Download />, onSelect: () => onExport([photo]) },
    { label: "フォルダに移動", icon: <FolderInput />, onSelect: () => askMove([photo.id]) },
    "separator",
    { label: "削除", icon: <Trash2 />, danger: true, onSelect: () => onRemove([photo]) },
  ];
  const bulk = (
    <>
      <Button size="sm" icon={<Download />} onClick={() => onExport(targets)}>
        書き出す
      </Button>
      <Button size="sm" icon={<FolderInput />} onClick={() => askMove(targets.map((photo) => photo.id))}>
        移動
      </Button>
      <Button size="sm" danger icon={<Trash2 />} onClick={() => onRemove(targets)}>
        削除
      </Button>
    </>
  );
  return (
    <div className={styles.page} ref={root}>
      <DragMove
        unit="枚"
        onMove={(ids, to) => onMove(ids, to)}
        canDrop={(ids, to) =>
          HOLDS_PHOTOS.includes(to) && photos.some((photo) => ids.includes(photo.id) && photo.folder !== to)
        }
        idsOf={(id) => (selected.includes(id) ? [...selected] : [id])}
        chip={(ids, to) => `写真 ${ids.length} 枚を移動${to ? ` → ${to}` : ""}`}
      >
        <SidePanel
          label="フォルダと絞り込み"
          buttonLabel={FOLDER_NAMES[folder]}
          badge={list.applied}
          panel={(close) => (
            <ListToolbar
              unit="枚"
              query={list.query}
              onQueryChange={list.setQuery}
              placeholder="写真を検索"
              filters={[
                {
                  id: "tag",
                  label: "タグ",
                  value: list.tag,
                  onValueChange: list.setTag,
                  options: TAGS.map((name) => ({ value: name, label: name })),
                },
              ]}
              period={{
                label: "撮影日の期間",
                value: list.period,
                onValueChange: list.setPeriod,
                max: TODAY,
                marks: shots,
                presets: [
                  { label: "今月", range: { start: "2026-12-01", end: TODAY } },
                  { label: "先月", range: { start: "2026-11-01", end: "2026-11-30" } },
                  { label: "直近 7 日", range: { start: "2026-12-17", end: TODAY } },
                  { label: "直近 30 日", range: { start: "2026-11-24", end: TODAY } },
                ],
              }}
              sort={{
                options: [
                  { value: "date", label: "追加した日", firstDirection: "desc" },
                  { value: "title", label: "名前" },
                  { value: "size", label: "容量", firstDirection: "desc" },
                ],
                value: list.sort.key,
                direction: list.sort.direction,
                onChange: (key, direction) => list.setSort({ key, direction }),
              }}
              view={{
                options: [
                  { value: "card", label: "カード", icon: <LayoutGrid /> },
                  { value: "table", label: "表", icon: <Table2 /> },
                ],
                value: view,
                onValueChange: list.setView,
              }}
              actions={
                <TreeView
                  icon={(isOpen) => (isOpen ? <FolderOpen /> : <Folder />)}
                  nodes={folderNodes(photos)}
                  value={folder}
                  onValueChange={(next) => {
                    setFolder(next);
                    close();
                  }}
                  defaultExpanded={["trip"]}
                />
              }
              count={shown.length}
              total={photos.length}
            />
          )}
        >
          <div className={styles.main}>
            <PageHeader
              title={FOLDER_NAMES[folder]}
              icon={<Images />}
              tone="sky"
              description="写真を、フォルダに分けて整理します。"
              actions={addButton}
            />
            {shown.length === 0 && (
              <Empty
                icon={<ImageOff />}
                title="当てはまる写真がありません"
                description="検索は、写真の名前とメモの文字が対象です。期間は、撮影日で絞ります。"
                action={
                  <Button size="sm" onClick={list.clear}>
                    すべての写真を表示
                  </Button>
                }
              />
            )}
            {shown.length > 0 && view === "card" && (
              <CardGrid min={13}>
                {shown.map((photo) => (
                  <div key={photo.id} data-photo={photo.id} data-drag-id={photo.id} className={styles.cell}>
                    <ContextMenu items={actionsFor(photo)}>
                      <MediaCard
                        title={photo.title}
                        src={photo.src}
                        tone={TAG_TONES[photo.tags[0]]}
                        menu={actionsFor(photo)}
                        tags={photo.tags.map((name) => (
                          <Badge
                            key={name}
                            onImage
                            tone={TAG_TONES[name]}
                            pressed={list.tag === name}
                            onClick={() => list.setTag(list.tag === name ? null : name)}
                          >
                            {name}
                          </Badge>
                        ))}
                        meta={
                          <>
                            <span>{PEOPLE[photo.owner].name}</span>
                            <span>{shortDate(photo.date)}</span>
                            <span>{size(photo.size)}</span>
                          </>
                        }
                        checked={selected.includes(photo.id)}
                        onCheckedChange={(isOn) => pick(photo.id, isOn)}
                        current={photo.id === openId}
                        onOpen={() => onOpen(photo.id)}
                      />
                    </ContextMenu>
                  </div>
                ))}
              </CardGrid>
            )}
            {shown.length > 0 && view === "table" && (
              <DataTable
                label="写真"
                rows={shown}
                rowKey={(photo) => photo.id}
                current={openId ?? undefined}
                onOpen={(photo) => onOpen(photo.id)}
                selected={selected}
                onSelectedChange={setSelected}
                rowLabel={(photo) => photo.title}
                rowActions={actionsFor}
                dragIdOf={(photo) => photo.id}
                bulkActions={() => bulk}
                unit="枚"
                maxHeight="fill"
                columnPicker
                columnVisibility={list.columns}
                onColumnVisibilityChange={list.setColumns}
                resizable
                columnWidths={list.widths}
                onColumnWidthsChange={list.setWidths}
                sort={list.sort}
                onSortChange={list.setSort}
                total={{ title: "合計", size: size(totalSize(shown)) }}
                columns={[
                  {
                    key: "title",
                    label: "名前",
                    canSort: true,
                    render: (photo) => (
                      <span className={styles.name}>
                        <img src={photo.src} alt="" loading="lazy" className={styles.thumb} />
                        <b>{photo.title}</b>
                      </span>
                    ),
                  },
                  {
                    key: "tags",
                    hideOrder: 2,
                    label: "タグ",
                    render: (photo) => (
                      <BadgeList
                        max={2}
                        items={photo.tags.map((name) => ({
                          label: name,
                          tone: TAG_TONES[name],
                          pressed: list.tag === name,
                          onClick: () => list.setTag(list.tag === name ? null : name),
                        }))}
                      />
                    ),
                  },
                  {
                    key: "owner",
                    hideOrder: 1,
                    label: "追加した人",
                    render: ({ owner }) => (
                      <span className={styles.owner}>
                        <Avatar name={PEOPLE[owner].name} tone={PEOPLE[owner].tone} size="sm" />
                        {PEOPLE[owner].name}
                      </span>
                    ),
                  },
                  {
                    key: "date",
                    hideOrder: 3,
                    label: "追加した日",
                    align: "end",
                    canSort: true,
                    firstDirection: "desc",
                    render: (photo) => shortDate(photo.date),
                  },
                  {
                    key: "size",
                    label: "容量",
                    align: "end",
                    canSort: true,
                    firstDirection: "desc",
                    render: (photo) => size(photo.size),
                  },
                ]}
              />
            )}
            {/* 表は、自分で同じバーを出す。0 件で表が出ていないときも、ここで出す */}
            {(view === "card" || shown.length === 0) && (
              <SelectionBar
                count={targets.length}
                unit="枚"
                hidden={hidden}
                total={shown.length}
                onSelectAll={() => setSelected([...new Set([...selected, ...shown.map((photo) => photo.id)])])}
                onClear={() => setSelected([])}
              >
                {bulk}
              </SelectionBar>
            )}
          </div>
        </SidePanel>
      </DragMove>
      <MoveDialog
        icon={<Folder />}
        noun="フォルダ"
        open={moving.isOpen}
        onOpenChange={(isOpen) => setMoving((now) => ({ ...now, isOpen }))}
        nodes={moveTree(folderNodes(photos))}
        moving={moving.ids}
        current={movingFolders.size === 1 ? [...movingFolders][0] : null}
        onMove={(to) => {
          onMove(moving.ids, to);
          setSelected([]);
        }}
      />
    </div>
  );
}
