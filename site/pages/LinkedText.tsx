import { ALL_ENTRIES } from "../catalog/entries";
import { titleOf } from "../catalog/title";
import { useLinkProps } from "../route";

/** 文の中の [[id]] を、そのコンポーネントのページへのリンクにする */
export function LinkedText({ text }: { text: string }) {
  const linkTo = useLinkProps();
  // split の結果は、奇数番目が id
  return text.split(/\[\[([\w-]+)\]\]/).map((part, index) => {
    const entry = index % 2 === 1 ? ALL_ENTRIES.find((item) => item.id === part) : undefined;
    return entry ? (
      // oxlint-disable-next-line react/no-array-index-key -- 文を分けた順は変わらない
      <a key={index} {...linkTo("components", entry.id)}>
        {titleOf(entry)}
      </a>
    ) : (
      part
    );
  });
}
