import { cn } from "cn";
import { useState } from "react";
import type { Tone } from "../../lib/tone";

const SIZES = {
  xs: "size-6 text-2xs",
  sm: "size-7 text-xs",
  md: "size-10 text-sm",
  lg: "size-14 text-lg",
  xl: "size-20 text-2xl",
  /** 文字の大きさは、置いた幅に合わせる */
  fill: "size-full text-[length:40cqi]",
};

interface AvatarProps {
  /** 人やチームの名前。画像がないときは頭文字を出し、読み上げにも使います */
  name: string;
  /** 画像の URL。ないときは、名前の 1 文字目を出します */
  src?: string;
  /** 縁の色。人やチームを色で見分けるときに渡します */
  tone?: Tone;
  /** fill は、置いた場所の大きさに合わせます */
  size?: keyof typeof SIZES;
  /** cover は、丸く切らずに、置いた場所いっぱいに敷きます。縦長の写真では、顔が切れないように上をそろえます */
  shape?: "circle" | "cover";
  /** 名前を隣に書いてあるときに指定します。読み上げで、名前を 2 回読まなくなります */
  decorative?: boolean;
  /** いま動いているか（接続中・対応中など）。色の縁が光ります */
  active?: boolean;
}

/** 人やチームの丸い画像です。同じ相手にいつも同じ色を渡すと、名前を読まなくても見分けられます */
export function Avatar({
  name,
  src,
  tone = "neutral",
  size = "md",
  shape = "circle",
  decorative = false,
  active = false,
}: AvatarProps) {
  // 読み込めなかった画像は、名前の 1 文字目にする
  const [broken, setBroken] = useState<string>();
  const isCover = shape === "cover";
  const face = (
    <span
      data-tone={tone}
      data-slot="avatar"
      className={cn(
        "tone-tile inline-flex shrink-0 select-none items-center justify-center overflow-hidden font-bold transition-[box-shadow] duration-(--duration-base)",
        !isCover && "rounded-full ring-2 ring-[color-mix(in_oklab,var(--tone)_60%,transparent)]",
        SIZES[isCover ? "fill" : size],
        active && "ring-tone shadow-[0_0_10px_-2px_var(--tone)]",
      )}
    >
      {src && src !== broken ? (
        <img
          src={src}
          alt={decorative ? "" : name}
          decoding="async"
          onError={() => setBroken(src)}
          className={cn("size-full object-cover", isCover && "object-top")}
        />
      ) : (
        <span {...(decorative ? { "aria-hidden": true } : { "aria-label": name, role: "img" })}>{[...name][0]}</span>
      )}
    </span>
  );
  return isCover || size === "fill" ? <span className="@container block size-full">{face}</span> : face;
}

interface AvatarGroupProps {
  /** 並べる人やチーム */
  items: readonly (Pick<AvatarProps, "name" | "src" | "tone"> & { id: string })[];
  /** 画像を出す人数。超えた分は「+2」のように数で出します */
  max?: number;
  size?: "sm" | "md";
}

/** 丸い画像を重ねて並べます。誰が関わっているかを、狭い場所で示すときに使います */
export function AvatarGroup({ items, max = 3, size = "sm" }: AvatarGroupProps) {
  const rest = items.length - max;
  return (
    <span className="inline-flex items-center -space-x-2 *:data-[slot=avatar]:outline-2 *:data-[slot=avatar]:outline-card">
      {items.slice(0, max).map(({ id, ...member }) => (
        <Avatar key={id} size={size} {...member} />
      ))}
      {rest > 0 && <span className="count-chip ml-3!">+{rest}</span>}
    </span>
  );
}
