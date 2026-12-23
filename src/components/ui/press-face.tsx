import { useRender } from "@base-ui/react/use-render";
import type { ComponentProps, ReactElement } from "react";
import { withChildren } from "../../lib/with-children";

/** 開くだけの部品の render に渡すもの（ルーターのリンクや a 要素） */
export type LinkRender = ReactElement<Record<string, unknown>>;

type PressFaceProps = ComponentProps<"button"> & { render?: LinkRender };

/** クリックする面。render を渡すと、そのリンクになります。無効の間は、移れないようにボタンにします */
export function PressFace({ render, ...props }: PressFaceProps) {
  if (!render || props.disabled) return <button type="button" {...props} />;
  const face = props.children === undefined ? render : withChildren(render, props.children);
  return <LinkFace render={face} {...(props as ComponentProps<"a">)} />;
}

function LinkFace({ render, ...props }: ComponentProps<"a"> & { render: LinkRender }) {
  return useRender({ render, defaultTagName: "a", props });
}
