import {
  AppFrame,
  AsidePanel,
  Avatar,
  Badge,
  DescriptionList,
  DetailPane,
  ListDetail,
  ListItem,
  Message,
  NavGroup,
  NavItem,
  PageHeader,
  Panel,
  SaveBar,
  Splitter,
  Stack,
  Textarea,
  Timeline,
  toast,
  Text,
  Toggle,
  useLeaveGuard,
  useUnsavedChanges,
} from "@uumee/um-love-ui";
import { FileText, History, Info, LogOut, MessageSquare, Settings2 } from "lucide-react";
import { useState } from "react";
import { COMMENTS, MANUALS } from "./data";
import { Preview } from "./Preview";
import styles from "./DocumentSample.module.css";

const FOLDERS = {
  受付: { icon: <FileText />, tone: "emerald", note: "来館者と予約の手順です。" },
  設備: { icon: <Settings2 />, tone: "sky", note: "部屋と機器の手順です。" },
} as const;
type Folder = keyof typeof FOLDERS;

/** サンプル。手順書を書くアプリ。ナビ・分割・右のパネルを、幅を変えたり畳んだりしながら使う */
export function DocumentSample({ onExit }: { onExit: () => void }) {
  const [saved, setSaved] = useState(() => new Map(MANUALS.map((manual) => [manual.id, manual.body])));
  const [drafts, setDrafts] = useState(saved);
  const [folder, setFolder] = useState<Folder>("受付");
  const [openId, setOpenId] = useState(MANUALS[0].id);
  const [isOpen, setIsOpen] = useState(false);
  const [hasPreview, setHasPreview] = useState(true);
  const manual = MANUALS.find((item) => item.id === openId) ?? MANUALS[0];
  const body = drafts.get(manual.id) ?? "";
  const isDirty = body !== saved.get(manual.id);
  const changed = MANUALS.filter((item) => drafts.get(item.id) !== saved.get(item.id)).length;
  const list = MANUALS.filter((item) => item.folder === folder);
  const save = () => setSaved(drafts);
  // 書きかけのまま閉じるときは確かめる
  const guard = useLeaveGuard();
  useUnsavedChanges({ dirty: changed > 0, label: "手順書の本文", onSave: save, onDiscard: () => setDrafts(saved) });

  return (
    <AppFrame
      brand="手順書"
      onHome={() => {
        setFolder("受付");
        setOpenId(MANUALS[0].id);
        setIsOpen(false);
      }}
      storageKey="um-love-ui:sample-document"
      fill="padded"
      mainMinWidth={44}
      nav={
        <>
          <NavGroup>
            {(Object.keys(FOLDERS) as Folder[]).map((name) => (
              <NavItem
                key={name}
                label={name}
                icon={FOLDERS[name].icon}
                tone={FOLDERS[name].tone}
                current={folder === name}
                href={`#${name}`}
                onClick={(event) => {
                  event.preventDefault();
                  setFolder(name);
                  setOpenId(MANUALS.find((item) => item.folder === name)?.id ?? openId);
                  setIsOpen(false);
                }}
              />
            ))}
          </NavGroup>
          <NavGroup end>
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
    >
      <AsidePanel value="info" label="文書の情報" icon={<Info />}>
        <DescriptionList
          columns={1}
          items={[
            { label: "名前", value: manual.title },
            { label: "場所", value: manual.folder },
            { label: "最後の更新", value: manual.updated },
            { label: "文字数", value: `${body.length} 字` },
          ]}
        />
      </AsidePanel>
      <AsidePanel value="comments" label="コメント" icon={<MessageSquare />} count={COMMENTS[manual.id]?.length}>
        <Stack>
          {!COMMENTS[manual.id] && <Text color="muted">この文書のコメントはまだありません</Text>}
          {COMMENTS[manual.id]?.map((comment) => (
            <Message
              key={comment.id}
              author={comment.name}
              time={comment.time}
              avatar={<Avatar name={comment.name} size="sm" />}
            >
              {comment.note}
            </Message>
          ))}
        </Stack>
      </AsidePanel>
      <AsidePanel value="history" label="変更の履歴" icon={<History />}>
        <Timeline
          label="変更の履歴"
          items={[
            { id: "h2", date: manual.updated, title: "本文を変更" },
            { id: "h1", date: "11 月 2 日", title: "文書を作成" },
          ]}
        />
      </AsidePanel>
      <ListDetail
        keepDetail
        listWidth={17}
        storageKey="um-love-ui:sample-document:list"
        listHeader={
          <PageHeader
            title={folder}
            icon={FOLDERS[folder].icon}
            tone={FOLDERS[folder].tone}
            description={FOLDERS[folder].note}
          />
        }
        // 広い画面ではいつも本文を出す。狭い画面では、一覧から開いたときだけ出す
        detailOpen={isOpen}
        onBack={() => setIsOpen(false)}
        list={list.map((item) => (
          <ListItem
            key={item.id}
            title={item.title}
            description={item.updated}
            current={item.id === manual.id}
            onOpen={() => {
              setOpenId(item.id);
              setIsOpen(true);
            }}
          />
        ))}
      >
        <DetailPane
          fill
          title={manual.title}
          actions={
            <Toggle size="sm" pressed={hasPreview} onPressedChange={setHasPreview}>
              仕上がり
            </Toggle>
          }
          facts={[
            { label: "最後の更新", value: manual.updated },
            { label: "文字数", value: `${body.length} 字` },
            {
              label: "状態",
              value: isDirty ? <Badge tone="warning">変更あり</Badge> : <Badge tone="success">保存済み</Badge>,
            },
          ]}
        >
          <div className={styles.page}>
            <Splitter
              storageKey="um-love-ui:sample-document:split"
              stackBelow={40}
              panels={[
                {
                  id: "edit",
                  label: "本文の入力",
                  min: 16,
                  content: (
                    <div className={styles.pane}>
                      <div className={styles.body}>
                        <Textarea
                          fill
                          label="本文"
                          mono
                          rows={16}
                          value={body}
                          onValueChange={(next) => setDrafts(new Map(drafts).set(manual.id, next))}
                        />
                      </div>
                      <SaveBar
                        changes={changed}
                        onSave={() => {
                          save();
                          toast.success("保存しました");
                        }}
                        onReset={() => setDrafts(saved)}
                      />
                    </div>
                  ),
                },
                {
                  id: "preview",
                  label: "仕上がり",
                  size: 46,
                  min: 14,
                  open: hasPreview,
                  onOpenChange: setHasPreview,
                  content: (
                    <div className={styles.pane}>
                      <Panel title="仕上がり">
                        <Preview body={body} />
                      </Panel>
                    </div>
                  ),
                },
              ]}
            />
          </div>
        </DetailPane>
      </ListDetail>
    </AppFrame>
  );
}
