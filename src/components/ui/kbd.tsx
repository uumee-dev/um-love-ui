interface KbdProps {
  /** 同時に押すキーの名前。順に並べます */
  keys: readonly string[];
}

/** キーボードのキーです。塗りのボタンの中に置いても、文字の色に合わせて読めます */
export function Kbd({ keys }: KbdProps) {
  return (
    <span className="pointer-events-none inline-flex select-none items-center gap-1 align-middle">
      {keys.map((key) => (
        <kbd
          key={key}
          className="inline-flex h-5 min-w-5 items-center justify-center whitespace-nowrap rounded-sm bg-[color-mix(in_oklab,currentColor_10%,transparent)] px-1 font-sans text-xs leading-none opacity-85 shadow-[inset_0_0_0_1px_color-mix(in_oklab,currentColor_30%,transparent)]"
        >
          {key}
        </kbd>
      ))}
    </span>
  );
}
