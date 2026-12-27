import { Bar, Button, Check, Chevron, Cross, Dot, Gauge, Lens, Path, Radio, Rect, Svg, Switch, Tick } from "./kit";

const DAYS = (top: number, rows: number) =>
  Array.from({ length: rows }, (_, row) =>
    Array.from({ length: 7 }, (_, day) => <Dot key={`${row}-${day}`} x={41 + day * 13} y={top + row * 9} r={2.2} />),
  );

export const input = {
  input: () => (
    <Svg>
      <Bar x={20} y={28} w={34} p="ink" />
      <Rect x={20} y={38} w={120} h={24} r={7} p="field" />
      <Bar x={30} y={48} w={46} p="ink" />
      <Path d="M80 44v12" p="accent" />
      <Bar x={20} y={70} w={70} />
    </Svg>
  ),
  textarea: () => (
    <Svg>
      <Bar x={20} y={12} w={34} p="ink" />
      <Rect x={20} y={22} w={120} h={68} r={7} p="field" />
      <Bar x={30} y={32} w={98} p="ink" />
      <Bar x={30} y={43} w={90} p="ink" />
      <Bar x={30} y={54} w={64} p="ink" />
      <Bar x={30} y={76} w={20} />
      <Path d="M132 84l4-4m-9 4l9-9" />
    </Svg>
  ),
  "search-input": () => (
    <Svg>
      <Rect x={16} y={38} w={128} h={24} r={7} p="field" />
      <Lens x={28} y={49} />
      <Bar x={40} y={48} w={32} p="ink" />
      <Cross x={130} y={50} />
    </Svg>
  ),
  "search-box": () => (
    <Svg>
      <Rect x={16} y={10} w={128} h={22} r={7} p="field" />
      <Lens x={28} y={20} />
      <Bar x={40} y={19} w={28} p="ink" />
      <Rect x={16} y={38} w={128} h={54} r={8} p="card" />
      <Bar x={26} y={46} w={18} p="accent" />
      <Bar x={26} y={58} w={60} p="ink" />
      <Bar x={26} y={70} w={18} p="accent" />
      <Bar x={26} y={82} w={48} p="ink" />
    </Svg>
  ),
  "suggest-input": () => (
    <Svg>
      <Rect x={20} y={10} w={120} h={22} r={7} p="field" />
      <Bar x={30} y={19} w={26} p="ink" />
      <Path d="M60 15v12" p="accent" />
      <Rect x={20} y={38} w={120} h={54} r={8} p="card" />
      <Bar x={30} y={47} w={52} p="ink" />
      <Bar x={30} y={63} w={44} />
      <Bar x={30} y={79} w={60} />
    </Svg>
  ),
  "tag-input": () => (
    <Svg>
      <Rect x={14} y={36} w={132} h={28} r={8} p="field" />
      <Rect x={20} y={42} w={36} h={16} p="faint" />
      <Bar x={26} y={48} w={14} p="ink" />
      <Cross x={48} y={50} />
      <Rect x={60} y={42} w={42} h={16} p="faint" />
      <Bar x={66} y={48} w={20} p="ink" />
      <Cross x={94} y={50} />
      <Path d="M110 43v14" p="accent" />
    </Svg>
  ),
  "number-input": () => (
    <Svg>
      <Rect x={36} y={36} w={88} h={28} r={8} p="field" />
      <Path d="M48 50h10M102 50h10m-5-5v10" p="mark" />
      <Bar x={72} y={47} w={16} p="ink" h={7} />
    </Svg>
  ),
  slider: () => (
    <Svg>
      <Bar x={16} y={32} w={30} p="ink" />
      <Gauge x={16} y={52} w={100} value={0.62} />
      <Dot x={78} y={54.5} r={8} p="onPrimary" />
      <Dot x={78} y={54.5} r={8} p="accent" />
      <Bar x={126} y={52} w={20} p="ink" h={6} />
    </Svg>
  ),
  select: () => (
    <Svg>
      <Rect x={20} y={8} w={120} h={22} r={7} p="field" />
      <Bar x={30} y={17} w={40} p="ink" />
      <Chevron x={127} y={19} />
      <Rect x={20} y={34} w={120} h={60} r={8} />
      <Rect x={25} y={39} w={110} h={16} p="faint" />
      <Bar x={33} y={45} w={40} p="ink" />
      <Tick x={125} y={47} p="accent" />
      <Bar x={33} y={63} w={52} />
      <Bar x={33} y={80} w={34} />
    </Svg>
  ),
  combobox: () => (
    <Svg>
      <Rect x={20} y={8} w={120} h={22} r={7} p="lit" />
      <Lens x={32} y={18} />
      <Bar x={44} y={17} w={14} p="ink" />
      <Path d="M62 13v12" p="accent" />
      <Chevron x={127} y={19} />
      <Rect x={20} y={34} w={120} h={44} r={8} />
      <Rect x={25} y={39} w={110} h={16} p="faint" />
      <Bar x={33} y={45} w={12} p="primary" />
      <Bar x={47} y={45} w={30} p="ink" />
      <Bar x={33} y={63} w={12} p="primary" />
      <Bar x={47} y={63} w={42} />
    </Svg>
  ),
  checkbox: () => (
    <Svg>
      <Check x={36} y={20} on />
      <Bar x={56} y={24} w={66} p="ink" />
      <Check x={36} y={44} on />
      <Bar x={56} y={48} w={48} p="ink" />
      <Check x={36} y={68} />
      <Bar x={56} y={72} w={58} />
    </Svg>
  ),
  "radio-group": () => (
    <Svg>
      <Rect x={20} y={10} w={120} h={38} r={8} p="lit" />
      <Radio x={33} y={23} on />
      <Bar x={46} y={20} w={46} p="ink" />
      <Bar x={46} y={32} w={78} />
      <Rect x={20} y={54} w={120} h={38} r={8} p="field" />
      <Radio x={33} y={67} />
      <Bar x={46} y={64} w={38} p="ink" />
      <Bar x={46} y={76} w={70} />
    </Svg>
  ),
  switch: () => (
    <Svg>
      <Bar x={22} y={33} w={58} p="ink" />
      <Switch x={114} y={28} on />
      <Path d="M22 50h116" />
      <Bar x={22} y={65} w={44} p="ink" />
      <Switch x={114} y={60} />
    </Svg>
  ),
  "switch-card": () => (
    <Svg>
      <Rect x={24} y={18} w={112} h={64} r={9} />
      <Rect x={34} y={28} w={18} h={18} r={5} hue="sky" wash />
      <Dot x={43} y={37} r={4} hue="sky" />
      <Bar x={58} y={34} w={34} p="ink" h={5} />
      <Switch x={102} y={30} on />
      <Bar x={34} y={56} w={84} />
      <Bar x={34} y={67} w={52} p="faint" />
    </Svg>
  ),
  "toggle-group": () => (
    <Svg>
      <Rect x={20} y={22} w={120} h={24} r={8} p="field" />
      <Rect x={23} y={25} w={38} h={18} r={6} p="lit" />
      <Bar x={32} y={32} w={20} p="ink" />
      <Bar x={70} y={32} w={20} />
      <Bar x={110} y={32} w={20} />
      <Rect x={20} y={60} w={38} h={17} r={9} p="lit" />
      <Dot x={29} y={68.5} p="primary" />
      <Bar x={36} y={66.5} w={16} p="ink" />
      <Rect x={63} y={60} w={38} h={17} r={9} p="field" />
      <Dot x={72} y={68.5} />
      <Bar x={79} y={66.5} w={16} />
      <Rect x={106} y={60} w={38} h={17} r={9} p="field" />
      <Dot x={115} y={68.5} />
      <Bar x={122} y={66.5} w={16} />
    </Svg>
  ),
  "color-input": () => (
    <Svg>
      <Bar x={16} y={32} w={36} p="ink" />
      <Dot x={24} y={56} r={9} p="field" />
      <Path d="M20 60l8-8" />
      <Dot x={46} y={56} r={9} hue="pink" />
      <Dot x={68} y={56} r={9} hue="orange" />
      <Dot x={90} y={56} r={9} hue="amber" />
      <Dot x={112} y={56} r={9} hue="emerald" />
      <Dot x={112} y={56} r={12} p="accent" />
      <Dot x={138} y={56} r={9} hue="violet" />
    </Svg>
  ),
  "inline-edit": () => (
    <Svg>
      <Bar x={20} y={24} w={70} p="ink" h={8} />
      <Path d="M100 34l1-5 8-8 4 4-8 8z" p="mark" />
      <Path d="M80 40v14m-5-5l5 5 5-5" p="accent" />
      <Rect x={20} y={62} w={86} h={22} r={7} p="lit" />
      <Bar x={28} y={70} w={56} p="ink" h={6} />
      <Tick x={120} y={73} p="accent" />
      <Cross x={138} y={73} />
    </Svg>
  ),
  "file-drop-area": () => (
    <Svg>
      <Rect x={10} y={6} w={140} h={88} r={10} p="dashed" />
      <Bar x={22} y={18} w={40} p="ink" />
      <Rect x={22} y={28} w={116} h={34} r={7} p="field" />
      <Bar x={30} y={38} w={80} />
      <Rect x={22} y={70} w={52} h={16} r={6} p="soft" />
      <Path d="M112 84V70m-5 5l5-5 5 5" p="mark" />
    </Svg>
  ),
  field: () => (
    <Svg>
      <Bar x={16} y={24} w={40} p="ink" />
      <Rect x={16} y={36} w={56} h={24} r={7} p="field" />
      <Bar x={32} y={46} w={24} p="ink" />
      <Cross x={80} y={48} />
      <Rect x={88} y={36} w={56} h={24} r={7} p="field" />
      <Bar x={104} y={46} w={24} p="ink" />
      <Bar x={16} y={70} w={90} />
      <Path d="M10 20v56" p="dashed" />
    </Svg>
  ),
  form: () => (
    <Svg>
      <Rect x={12} y={10} w={136} h={38} r={7} />
      <Bar x={20} y={20} w={22} p="ink" />
      <Rect x={56} y={18} w={40} h={14} r={4} p="lit" />
      <Rect x={101} y={18} w={40} h={14} r={4} p="lit" />
      <Rect x={12} y={54} w={136} h={38} r={7} />
      <Bar x={20} y={64} w={22} p="ink" />
      <Rect x={56} y={62} w={40} h={14} r={4} p="field" />
      <Rect x={101} y={62} w={40} h={14} r={4} p="field" />
    </Svg>
  ),
  "date-input": () => (
    <Svg>
      <Rect x={28} y={4} w={104} h={20} r={7} p="field" />
      <Bar x={38} y={12} w={42} p="ink" />
      <Bar x={102} y={12} w={6} />
      <Path d="M113 11h10v8h-10zM113 14h10M115.5 9v3M120.5 9v3" p="mark" />
      <Rect x={28} y={28} w={104} h={70} r={8} />
      <Chevron x={40} y={38} to="left" />
      <Bar x={66} y={36} w={28} p="ink" />
      <Chevron x={120} y={38} to="right" />
      {DAYS(50, 5)}
      <Rect x={74} y={63} w={12} h={10} r={3} p="lit" />
    </Svg>
  ),
  "date-range-input": () => (
    <Svg>
      <Rect x={28} y={4} w={104} h={18} r={6} p="field" />
      <Bar x={38} y={11} w={28} p="ink" />
      <Bar x={70} y={11} w={28} p="ink" />
      <Rect x={28} y={26} w={104} h={72} r={8} />
      <Rect x={35} y={31} w={20} h={9} r={3} p="field" />
      <Rect x={59} y={31} w={20} h={9} r={3} p="field" />
      <Rect x={83} y={31} w={20} h={9} r={3} p="field" />
      <Rect x={54} y={54} w={65} h={10} r={0} p="faint" />
      {DAYS(50, 4)}
      <Rect x={48} y={54} w={12} h={10} r={3} p="lit" />
      <Rect x={113} y={54} w={12} h={10} r={3} p="lit" />
      <Path d="M35 86h90" />
      <Bar x={35} y={90} w={50} p="ink" />
    </Svg>
  ),
  "time-input": () => (
    <Svg>
      <Rect x={36} y={6} w={88} h={20} r={7} p="field" />
      <Bar x={46} y={14} w={26} p="ink" />
      <Dot x={111} y={16} r={5.5} p="mark" />
      <Path d="M111 13v3h3" p="mark" />
      <Rect x={36} y={30} w={52} h={66} r={8} />
      <Bar x={46} y={40} w={22} />
      <Rect x={40} y={48} w={44} h={14} r={4} p="lit" />
      <Bar x={46} y={53} w={22} p="ink" />
      <Bar x={46} y={70} w={22} />
      <Bar x={46} y={83} w={22} />
    </Svg>
  ),
  calendar: () => (
    <Svg>
      <Chevron x={40} y={12} to="left" />
      <Bar x={66} y={10} w={28} p="ink" />
      <Chevron x={120} y={12} to="right" />
      {[0, 1, 2, 3, 4, 5, 6].map((day) => (
        <Bar key={day} x={38 + day * 13} y={24} w={6} />
      ))}
      {DAYS(38, 6)}
      <Rect x={74} y={50} w={12} h={11} r={3} p="lit" />
      <Dot x={54} y={61} r={1.5} p="primary" />
      <Dot x={106} y={79} r={1.5} p="primary" />
    </Svg>
  ),
  "file-input": () => (
    <Svg>
      <Rect x={16} y={6} w={128} h={46} r={8} p="field" />
      <Path d="M80 30V14m-6 6l6-6 6 6M70 34h20" p="mark" />
      <Bar x={54} y={41} w={52} p="ink" />
      <Rect x={16} y={56} w={128} h={20} r={6} />
      <Rect x={21} y={60} w={12} h={12} r={3} p="soft" />
      <Bar x={40} y={64} w={52} p="ink" />
      <Cross x={134} y={66} />
      <Rect x={16} y={78} w={128} h={20} r={6} />
      <Rect x={21} y={82} w={12} h={12} r={3} p="faint" />
      <Bar x={40} y={84} w={40} p="ink" />
      <Gauge x={40} y={90} w={78} value={0.6} />
      <Cross x={134} y={88} />
    </Svg>
  ),
  "list-toolbar": () => (
    <Svg>
      <Rect x={8} y={18} w={66} h={18} r={6} p="field" />
      <Lens x={17} y={26} />
      <Bar x={27} y={25} w={28} />
      <Rect x={78} y={18} w={34} h={18} r={6} p="field" />
      <Bar x={84} y={25} w={14} p="ink" />
      <Chevron x={104} y={27} />
      <Rect x={116} y={18} w={36} h={18} r={6} p="field" />
      <Bar x={122} y={25} w={16} p="ink" />
      <Chevron x={144} y={27} />
      <Bar x={8} y={46} w={22} p="ink" />
      <Rect x={130} y={42} w={11} h={11} r={3} p="lit" />
      <Rect x={142} y={42} w={11} h={11} r={3} p="field" />
      <Rect x={8} y={60} w={44} h={32} p="faint" />
      <Rect x={58} y={60} w={44} h={32} p="faint" />
      <Rect x={108} y={60} w={44} h={32} p="faint" />
    </Svg>
  ),
  "saved-views": () => (
    <Svg>
      <Rect x={14} y={24} w={54} h={22} r={7} p="lit" />
      <Path d="M22 29h8v12l-4-3-4 3z" p="primary" />
      <Bar x={36} y={33} w={24} p="ink" />
      <Rect x={74} y={24} w={48} h={22} r={7} p="field" />
      <Path d="M82 29h8v12l-4-3-4 3z" p="mark" />
      <Bar x={96} y={33} w={18} />
      <Path d="M138 29v12m-6-6h12" p="mark" />
      <Rect x={14} y={58} w={132} h={26} r={6} p="dashed" />
      <Bar x={24} y={69} w={28} />
      <Bar x={60} y={69} w={36} />
      <Button x={106} y={63} w={34} />
    </Svg>
  ),
};
