import { CommandMenu, IconButton, Input } from "@uumee/um-love-ui";
import { Search as SearchIcon } from "lucide-react";
import { useContext, useState } from "react";
import { CATEGORIES } from "../catalog/entries";
import { RouteContext } from "../route";

const OPTIONS = CATEGORIES.flatMap((category) =>
  category.entries.map((entry) => ({
    value: entry.id,
    // 一緒に使うものの名前（NavItem など）でも見つかるように、名前はすべて残す
    label: entry.name,
    description: entry.summary,
    group: category.label,
  })),
);

/**
 * コンポーネントを、名前か説明で検索する。クリックで一覧を開く。
 * 広い画面ではヘッダーの中央の欄（field）、スマホでは、つぶれないように右の操作の並びのアイコン（icon）で出す
 */
export function Search({ look }: { look: "field" | "icon" }) {
  const route = useContext(RouteContext);
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      {look === "field" ? (
        <Input
          readOnly
          size="sm"
          aria-label="コンポーネントを検索"
          aria-haspopup="dialog"
          placeholder="検索"
          start={<SearchIcon />}
          onClick={() => setIsOpen(true)}
          onKeyDown={(event) => event.key === "Enter" && setIsOpen(true)}
        />
      ) : (
        <IconButton
          label="コンポーネントを検索"
          icon={<SearchIcon />}
          tooltipSide="bottom"
          onClick={() => setIsOpen(true)}
        />
      )}
      <CommandMenu
        open={isOpen}
        onOpenChange={setIsOpen}
        options={OPTIONS}
        placeholder="コンポーネントを検索"
        onSelect={(id) => route?.open("components", id)}
      />
    </>
  );
}
