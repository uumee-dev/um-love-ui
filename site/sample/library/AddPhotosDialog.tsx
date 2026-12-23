import { Button, Dialog, FileInput, type FileItem, Meter, Select, Stack, todayDate } from "@uumee/um-love-ui";
import { useState } from "react";
import { CAPACITY, FOLDER_NAMES, ME, type Photo, size, TODAY } from "./data";

interface AddPhotosDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** いま使っている容量（バイト） */
  used: number;
  onAdd: (photos: Photo[]) => void;
  /** 一覧で開いているフォルダ。写真を入れられるフォルダなら、追加先の初めの値にする */
  openedFolder: string;
}

const FOLDERS = ["izu", "yatsu", "town"];
const MAX_FILE = 100 * 1024 * 1024;

/** 撮影日は、ファイルの日付から。サンプルの「今日」より後にはしない */
function takenOf(file: File) {
  const date = todayDate(new Date(file.lastModified));
  return date > TODAY ? TODAY : date;
}

/** 写真を追加するダイアログ。選んだファイルは画面の中の一覧に加えるだけで、どこへも送らない */
export function AddPhotosDialog({ open, onOpenChange, used, onAdd, openedFolder }: AddPhotosDialogProps) {
  const [files, setFiles] = useState<FileItem[]>([]);
  const [chosen, setFolder] = useState<string | null>(null);
  const folder = chosen ?? (FOLDERS.includes(openedFolder) ? openedFolder : FOLDERS[0]);
  const adding = files.reduce((sum, item) => sum + (item.size ?? 0), 0);
  const over = used + adding - CAPACITY;
  const change = (isOpen: boolean) => {
    if (!isOpen) {
      setFiles([]);
      setFolder(null);
    }
    onOpenChange(isOpen);
  };
  const add = () => {
    onAdd(
      files.flatMap(({ id, name, size: bytes, file }) =>
        file
          ? {
              id,
              title: name.replace(/\.[^.]+$/, ""),
              src: URL.createObjectURL(file),
              folder,
              tags: [],
              owner: ME,
              date: TODAY,
              taken: takenOf(file),
              size: bytes ?? 0,
              note: "",
              place: "",
              camera: "",
            }
          : [],
      ),
    );
    change(false);
  };
  return (
    <Dialog
      title="写真を追加"
      open={open}
      onOpenChange={change}
      actions={(close) => (
        <>
          <Button onClick={close}>キャンセル</Button>
          <Button variant="solid" disabled={files.length === 0 || over > 0} onClick={add}>
            {files.length > 0 ? `${files.length} 枚を追加` : "追加"}
          </Button>
        </>
      )}
    >
      <Stack>
        <FileInput
          label="写真のファイル"
          multiple
          accept="image/*"
          maxSize={MAX_FILE}
          maxFiles={20}
          value={files}
          onValueChange={setFiles}
          error={over > 0 ? `容量が ${size(over)} 足りません。枚数を減らすか、写真を削除してください。` : undefined}
        />
        <Select
          label="追加先のフォルダ"
          value={folder}
          onValueChange={setFolder}
          options={FOLDERS.map((value) => ({ value, label: FOLDER_NAMES[value] }))}
        />
        <Meter
          label="使っている容量"
          value={used}
          next={adding > 0 ? used + adding : undefined}
          max={CAPACITY}
          warnAt={CAPACITY * 0.8}
          format={(value, max) => `${size(value)} / ${size(max)}`}
          formatAmount={size}
        />
      </Stack>
    </Dialog>
  );
}
