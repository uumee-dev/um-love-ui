import { Bar, Button, Chevron, Cross, Dot, Face, Path, Photo, Rect, Svg } from "./kit";

export const overlay = {
  dialog: () => (
    <Svg>
      <Rect x={0} y={0} w={160} h={100} r={0} p="scrim" />
      <Rect x={28} y={12} w={104} h={76} r={9} />
      <Bar x={38} y={22} w={40} p="ink" h={5} />
      <Bar x={38} y={36} w={24} />
      <Rect x={38} y={44} w={84} h={16} p="field" />
      <Path d="M28 68h104" />
      <Button x={60} y={72} w={26} h={12} />
      <Button x={92} y={72} w={32} h={12} kind="solid" />
    </Svg>
  ),
  "confirm-dialog": () => (
    <Svg>
      <Rect x={0} y={0} w={160} h={100} r={0} p="scrim" />
      <Rect x={36} y={22} w={88} h={56} r={9} />
      <Bar x={46} y={32} w={58} p="ink" h={5} />
      <Bar x={46} y={44} w={68} />
      <Button x={54} y={58} w={26} h={13} />
      <Button x={84} y={58} w={32} h={13} kind="danger" />
    </Svg>
  ),
  sheet: () => (
    <Svg>
      <Rect x={8} y={8} w={144} h={84} p="ground" />
      <Rect x={9} y={9} w={142} h={82} r={3} p="scrim" />
      <Rect x={90} y={8} w={62} h={84} r={6} />
      <Bar x={99} y={18} w={28} p="ink" h={5} />
      <Bar x={99} y={34} w={42} />
      <Bar x={99} y={44} w={36} />
      <Bar x={99} y={54} w={44} />
      <Path d="M90 72h62" />
      <Button x={118} y={76} w={26} h={11} />
      <Path d="M78 50H62m5-5l-5 5 5 5" p="accent" />
    </Svg>
  ),
  popover: () => (
    <Svg>
      <Button x={56} y={12} w={48} h={18} />
      <Path d="M80 34l-6 7h12z" p="card" />
      <Rect x={28} y={40} w={104} h={50} r={8} />
      <Bar x={38} y={49} w={44} p="ink" h={5} />
      <Bar x={38} y={61} w={60} />
      <Bar x={38} y={71} w={52} />
      <Bar x={108} y={61} w={14} p="ink" />
      <Bar x={108} y={71} w={14} p="ink" />
    </Svg>
  ),
  tooltip: () => (
    <Svg>
      <Rect x={48} y={20} w={64} h={18} r={6} p="ink" />
      <Path d="M80 45l-5-7h10z" p="ink" />
      <Bar x={58} y={27} w={44} p="ground" />
      <Rect x={68} y={50} w={24} h={24} r={7} p="field" />
      <Dot x={80} y={62} r={5} p="mark" />
      <Path d="M86 66v18l5-5h7z" p="primary" />
    </Svg>
  ),
  toast: () => (
    <Svg>
      <Rect x={34} y={6} w={92} h={26} r={9} />
      <Dot x={46} y={19} r={6} hue="emerald" />
      <Bar x={58} y={17} w={46} p="ink" />
      <Cross x={115} y={19} />
      <Path d="M80 46V36m-4 4l4-4 4 4" p="accent" />
      <Bar x={16} y={56} w={100} p="faint" />
      <Bar x={16} y={68} w={128} p="faint" />
      <Bar x={16} y={80} w={84} p="faint" />
    </Svg>
  ),
  "media-card": () => (
    <Svg>
      {[10, 58, 106].map((x, index) => (
        <g key={x}>
          <Rect x={x} y={16} w={44} h={68} r={7} />
          <Photo x={x} y={16} w={44} h={46} r={7} hue={(["sky", "violet", "amber"] as const)[index]} />
          <Bar x={x + 6} y={52} w={26} p="ink" />
          <Bar x={x + 6} y={68} w={32} />
          <Bar x={x + 6} y={75} w={20} />
        </g>
      ))}
    </Svg>
  ),
  "image-view": () => (
    <Svg>
      <Photo x={28} y={14} w={104} h={72} r={7} />
      <Rect x={108} y={66} w={18} h={14} p="card" />
      <Path d="M113 70h-1v3m10-3h1v3m-11 3v0h3m8 0h-3" p="mark" />
      <Chevron x={15} y={50} to="left" />
      <Chevron x={145} y={50} to="right" />
    </Svg>
  ),
  "image-picker": () => (
    <Svg>
      <Photo x={24} y={6} w={112} h={60} r={7} hue="violet" />
      <Rect x={24} y={72} w={34} h={22} p="lit" />
      <Photo x={26} y={74} w={30} h={18} hue="violet" />
      <Photo x={63} y={72} w={34} h={22} />
      <Rect x={102} y={72} w={34} h={22} p="dashed" />
      <Path d="M119 77a6 6 0 11-6 6" p="accent" />
    </Svg>
  ),
  "image-cropper": () => (
    <Svg>
      <Photo x={22} y={6} w={116} h={68} r={6} hue="sky" />
      <Rect x={22} y={6} w={34} h={68} r={0} p="scrim" />
      <Rect x={104} y={6} w={34} h={68} r={0} p="scrim" />
      <Path d="M56 14v-8h8m32 0h8v8m0 52v8h-8m-32 0h-8v-8" p="accent" />
      <Rect x={34} y={86} w={92} h={4} p="faint" />
      <Dot x={72} y={88} r={5} p="primary" />
    </Svg>
  ),
  "editable-text": () => (
    <Svg>
      <Bar x={26} y={16} w={36} p="ink" h={5} />
      <Path d="M126 22l8-8 4 4-8 8h-4z" p="mark" />
      <Rect x={26} y={30} w={108} h={42} p="field" />
      <Bar x={34} y={38} w={88} />
      <Bar x={34} y={48} w={92} />
      <Bar x={34} y={58} w={54} />
      <Button x={70} y={78} w={28} h={12} kind="ghost" />
      <Button x={104} y={78} w={30} h={12} kind="solid" />
    </Svg>
  ),
  "log-list": () => (
    <Svg>
      <Rect x={20} y={8} w={120} h={84} r={7} />
      <Bar x={30} y={18} w={14} />
      <Bar x={50} y={18} w={70} />
      <Bar x={30} y={32} w={14} />
      <Bar x={50} y={32} w={54} />
      <Rect x={24} y={42} w={112} h={14} p="lit" />
      <Bar x={30} y={47} w={14} p="ink" />
      <Bar x={50} y={47} w={76} p="ink" />
      <Bar x={30} y={64} w={14} />
      <Bar x={50} y={64} w={62} />
      <Button x={64} y={74} w={32} h={12} />
    </Svg>
  ),
  "closable-tabs": () => (
    <Svg>
      <Bar x={24} y={20} w={28} p="ink" h={5} />
      <Dot x={58} y={22} r={3} p="primary" />
      <Cross x={68} y={22} />
      <Bar x={80} y={20} w={28} h={5} />
      <Cross x={118} y={22} />
      <Path d="M132 22h8m-4-4v8" p="mark" />
      <Path d="M20 34h124" />
      <Path d="M22 34h52" p="accent" />
      <Rect x={20} y={44} w={124} h={44} p="field" />
      <Bar x={30} y={54} w={80} />
      <Bar x={30} y={66} w={96} />
    </Svg>
  ),
  "load-state": () => (
    <Svg>
      <Bar x={20} y={22} w={40} h={6} p="faint" />
      <Bar x={20} y={36} w={52} h={6} p="faint" />
      <Bar x={20} y={50} w={30} h={6} p="faint" />
      <Rect x={88} y={16} w={54} h={46} p="dashed" />
      <Cross x={115} y={39} />
      <Button x={60} y={74} w={40} h={14} />
    </Svg>
  ),
  "suggestion-list": () => (
    <Svg>
      <Rect x={10} y={30} w={58} h={18} r={9} p="field" />
      <Bar x={19} y={37} w={40} p="ink" />
      <Rect x={74} y={30} w={48} h={18} r={9} p="field" />
      <Bar x={83} y={37} w={30} p="ink" />
      <Path d="M148 36a6 6 0 10-1 8m2-12v5h-5" p="mark" />
      <Rect x={10} y={58} w={140} h={30} r={10} p="field" />
      <Bar x={22} y={71} w={44} />
      <Dot x={136} y={73} r={8} p="primary" />
    </Svg>
  ),
  message: () => (
    <Svg>
      <Face x={20} y={24} r={10} hue="orange" />
      <Rect x={36} y={8} w={24} h={4} hue="orange" />
      <Rect x={36} y={16} w={86} h={24} r={11} hue="orange" wash />
      <Bar x={46} y={26} w={64} p="ink" />
      <Rect x={68} y={50} w={80} h={22} r={11} p="lit" />
      <Bar x={78} y={59} w={58} p="ink" />
      <Bar x={48} y={84} w={64} p="faint" />
    </Svg>
  ),
  "message-list": () => (
    <Svg>
      <Rect x={20} y={4} w={120} h={92} p="ground" />
      <Rect x={28} y={12} w={66} h={15} r={7} p="faint" />
      <Rect x={76} y={32} w={56} h={15} r={7} p="lit" />
      <Rect x={28} y={52} w={78} h={15} r={7} p="faint" />
      <Rect x={134} y={14} w={3} h={40} p="soft" />
      <Path d="M20 74h120" />
      <Rect x={26} y={79} w={108} h={13} r={6} p="field" />
      <Dot x={127} y={85.5} r={4} p="primary" />
    </Svg>
  ),
  "activity-feed": () => (
    <Svg>
      <Path d="M24 26v10M24 60v12" />
      <Dot x={24} y={18} r={4} />
      <Bar x={42} y={16} w={50} />
      <Dot x={24} y={48} r={9} hue="emerald" />
      <Bar x={42} y={40} w={24} />
      <Bar x={42} y={50} w={82} p="ink" h={5} />
      <Dot x={24} y={82} r={4} />
      <Bar x={42} y={80} w={64} />
    </Svg>
  ),
  composer: () => (
    <Svg>
      <Rect x={12} y={26} w={136} h={52} r={14} p="field" />
      <Bar x={24} y={39} w={82} p="ink" />
      <Path d="M110 35v12" p="accent" />
      <Rect x={24} y={60} w={10} h={9} r={2} p="soft" />
      <Dot x={45} y={64.5} r={4.5} />
      <Bar x={58} y={62.5} w={28} />
      <Dot x={132} y={63} r={9} p="primary" />
      <Path d="M132 67v-8m-4 4l4-4 4 4" p="onLine" />
    </Svg>
  ),
  "approval-card": () => (
    <Svg>
      <Rect x={14} y={6} w={132} h={88} r={9} />
      <Bar x={24} y={15} w={54} p="ink" h={5} />
      <Rect x={112} y={12} w={26} h={11} hue="amber" wash />
      <Rect x={24} y={31} w={112} h={11} p="faint" />
      <Rect x={24} y={43} w={112} h={11} hue="emerald" wash />
      <Bar x={30} y={35} w={58} />
      <Bar x={30} y={47} w={70} p="ink" />
      <Path d="M14 66h132" />
      <Button x={72} y={73} w={28} h={13} />
      <Button x={104} y={73} w={34} h={13} kind="solid" />
    </Svg>
  ),
};
