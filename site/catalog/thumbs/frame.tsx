import { Bar, Button, Chevron, Cross, Dot, Path, Rect, Svg, Switch, Tick } from "./kit";

export const frame = {
  "app-frame": () => (
    <Svg>
      <Rect x={8} y={8} w={144} h={84} p="ground" />
      <Path d="M8 24h144M42 24v68M118 24v68" />
      <Rect x={13} y={12} w={8} h={8} r={2} p="primary" />
      <Rect x={58} y={12} w={44} h={8} p="field" />
      <Rect x={12} y={30} w={26} h={9} p="lit" />
      <Bar x={16} y={46} w={20} />
      <Bar x={16} y={58} w={18} />
      <Bar x={50} y={33} w={30} p="ink" h={6} />
      <Rect x={50} y={46} w={60} h={38} />
      <Bar x={124} y={33} w={18} />
      <Bar x={124} y={44} w={22} p="faint" />
      <Bar x={124} y={52} w={20} p="faint" />
    </Svg>
  ),
  layout: () => (
    <Svg>
      <Rect x={12} y={8} w={16} h={16} hue="violet" wash />
      <Bar x={34} y={10} w={36} p="ink" h={5} />
      <Bar x={34} y={19} w={56} />
      <Button x={116} y={8} w={32} kind="solid" />
      <Rect x={12} y={34} w={136} h={58} r={8} />
      <Bar x={20} y={42} w={28} p="ink" />
      <Bar x={20} y={56} w={44} />
      <Switch x={116} y={52} on />
      <Path d="M20 70h120" />
      <Bar x={20} y={78} w={52} />
      <Switch x={116} y={74} />
    </Svg>
  ),
  "list-detail": () => (
    <Svg>
      <Rect x={10} y={10} w={140} h={80} p="ground" />
      <Bar x={19} y={22} w={30} />
      <Rect x={12} y={32} w={50} h={15} p="lit" />
      <Bar x={19} y={38} w={28} p="ink" />
      <Bar x={19} y={56} w={24} />
      <Bar x={19} y={72} w={32} />
      <Rect x={60} y={6} w={92} h={88} />
      <Rect x={60} y={32} w={3} h={15} r={1} p="primary" />
      <Rect x={56} y={12} w={8} h={14} r={3} p="card" />
      <Bar x={72} y={18} w={46} p="ink" h={6} />
      <Path d="M60 32h92" />
      <Bar x={72} y={44} w={68} />
      <Bar x={72} y={54} w={62} />
      <Bar x={72} y={64} w={68} />
    </Svg>
  ),
  "detail-pane": () => (
    <Svg>
      <Rect x={24} y={8} w={112} h={84} />
      <Rect x={24} y={8} w={112} h={26} p="lit" />
      <Bar x={34} y={16} w={52} p="ink" h={6} />
      <Bar x={34} y={26} w={18} />
      <Bar x={58} y={26} w={18} />
      <Bar x={34} y={44} w={88} />
      <Bar x={34} y={54} w={78} />
      <Path d="M24 70h112" />
      <Rect x={34} y={76} w={30} h={10} p="primary" />
      <Rect x={70} y={76} w={30} h={10} />
    </Svg>
  ),
  "side-panel": () => (
    <Svg>
      <Rect x={8} y={8} w={144} h={84} p="ground" />
      <Path d="M48 8v84" />
      <Rect x={12} y={16} w={32} h={11} p="lit" />
      <Bar x={16} y={36} w={24} />
      <Bar x={16} y={48} w={20} />
      <Rect x={44} y={40} w={8} h={16} r={4} p="primary" />
      <Bar x={60} y={18} w={50} p="ink" h={6} />
      <Rect x={60} y={32} w={38} h={24} />
      <Rect x={104} y={32} w={38} h={24} />
      <Rect x={60} y={62} w={38} h={24} />
    </Svg>
  ),
  splitter: () => (
    <Svg>
      <Rect x={8} y={8} w={144} h={84} p="ground" />
      <Path d="M56 8v84M56 62h96" />
      <Rect x={53} y={40} w={6} h={20} r={3} p="primary" />
      <Rect x={94} y={59} w={20} h={6} r={3} p="primary" />
      <Bar x={16} y={20} w={30} />
      <Bar x={16} y={32} w={24} />
      <Bar x={66} y={20} w={70} p="ink" />
      <Bar x={66} y={32} w={60} />
      <Bar x={66} y={74} w={46} p="faint" />
    </Svg>
  ),
  "scene-background": () => (
    <Svg>
      <Rect x={8} y={8} w={144} h={84} p="ground" />
      <Dot x={26} y={30} r={9} p="lit" />
      <Dot x={44} y={74} r={13} p="lit" />
      <Dot x={24} y={58} r={4} p="primary" />
      <Dot x={118} y={24} r={5} p="primary" />
      <Dot x={132} y={52} r={14} p="lit" />
      <Dot x={116} y={80} r={6} p="lit" />
      <Rect x={62} y={34} w={36} h={36} />
      <Bar x={68} y={42} w={20} p="ink" />
      <Bar x={68} y={52} w={24} />
      <Bar x={68} y={60} w={18} />
    </Svg>
  ),
  "icon-tile": () => (
    <Svg>
      <Rect x={18} y={34} w={32} h={32} r={9} hue="pink" wash />
      <Dot x={34} y={50} r={7} hue="pink" />
      <Rect x={64} y={34} w={32} h={32} r={9} hue="amber" wash />
      <Path d="M80 42l2.400 5.200 5.600.800-4 3.800 1 5.700-5-2.800-5 2.800 1-5.700-4-3.800 5.600-.800z" hue="amber" />
      <Rect x={110} y={34} w={32} h={32} r={9} hue="emerald" wash />
      <Rect x={119} y={43} w={14} h={14} r={2} hue="emerald" />
    </Svg>
  ),
  "locale-provider": () => (
    <Svg>
      <Rect x={12} y={14} w={64} h={72} r={8} />
      <Rect x={84} y={14} w={64} h={72} r={8} p="primary" />
      <Bar x={22} y={28} w={36} p="ink" />
      <Bar x={22} y={42} w={44} />
      <Bar x={22} y={56} w={28} />
      <Bar x={94} y={28} w={40} p="onPrimary" />
      <Bar x={94} y={42} w={30} p="onPrimary" />
      <Bar x={94} y={56} w={44} p="onPrimary" />
    </Svg>
  ),
  "leave-guard": () => (
    <Svg>
      <Bar x={16} y={14} w={60} p="faint" />
      <Bar x={16} y={26} w={96} p="faint" />
      <Rect x={28} y={36} w={104} h={52} r={8} />
      <Dot x={40} y={50} p="primary" />
      <Bar x={48} y={48} w={56} p="ink" />
      <Button x={38} y={68} w={24} kind="ghost" />
      <Button x={66} y={68} w={26} />
      <Button x={96} y={68} w={28} kind="solid" />
    </Svg>
  ),
  "save-bar": () => (
    <Svg>
      <Bar x={20} y={14} w={60} p="faint" />
      <Bar x={20} y={24} w={90} p="faint" />
      <Bar x={20} y={34} w={76} p="faint" />
      <Rect x={8} y={56} w={144} h={30} r={8} />
      <Dot x={20} y={71} p="primary" />
      <Bar x={28} y={69} w={40} p="ink" />
      <Button x={80} y={63} w={28} kind="ghost" />
      <Button x={112} y={63} w={32} kind="solid" />
    </Svg>
  ),
  "change-mark": () => (
    <Svg>
      <Rect x={16} y={10} w={128} h={80} r={8} />
      <Bar x={30} y={22} w={44} />
      <Rect x={98} y={17} w={34} h={14} p="field" />
      <Path d="M16 37h128" />
      <Rect x={21} y={42} w={3} h={18} r={1.5} hue="amber" />
      <Bar x={30} y={49} w={34} p="ink" />
      <Path d="M76 47l-4 4 4 4m-4-4h6a3 3 0 010 6" p="mark" />
      <Rect x={98} y={44} w={34} h={14} p="field" />
      <Path d="M16 64h128" />
      <Bar x={30} y={75} w={50} />
      <Rect x={98} y={70} w={34} h={14} p="field" />
    </Svg>
  ),
  button: () => (
    <Svg>
      <Button x={14} y={40} w={52} h={22} kind="solid" />
      <Button x={72} y={40} w={46} h={22} />
      <Button x={122} y={40} w={30} h={22} kind="ghost" />
    </Svg>
  ),
  "tile-button": () => (
    <Svg>
      <Rect x={12} y={24} w={42} h={52} r={8} p="lit" />
      <Rect x={20} y={32} w={26} h={24} r={4} p="soft" />
      <Bar x={22} y={64} w={22} p="ink" />
      <Rect x={60} y={24} w={42} h={52} r={8} p="field" />
      <Rect x={68} y={32} w={26} h={24} r={4} p="faint" />
      <Bar x={70} y={64} w={22} p="ink" />
      <Rect x={108} y={24} w={42} h={52} r={8} p="dashed" />
      <Path d="M129 40v18m-9-9h18" p="mark" />
    </Svg>
  ),
  pressable: () => (
    <Svg>
      <Rect x={30} y={16} w={100} h={68} r={8} p="lit" />
      <Rect x={36} y={22} w={88} h={38} r={5} p="soft" />
      <Dot x={104} y={34} r={6} p="primary" />
      <Bar x={38} y={67} w={52} p="ink" />
      <Bar x={38} y={75} w={34} />
    </Svg>
  ),
  "text-button": () => (
    <Svg>
      <Bar x={20} y={26} w={96} />
      <Bar x={20} y={42} w={30} />
      <Bar x={56} y={42} w={58} p="ink" />
      <Path d="M56 52h58" p="mark" />
      <Bar x={20} y={62} w={108} />
      <Bar x={20} y={76} w={70} />
    </Svg>
  ),
  toolbar: () => (
    <Svg>
      <Rect x={10} y={36} w={140} h={30} r={8} p="field" />
      <Rect x={16} y={42} w={30} h={18} r={5} p="lit" />
      <Rect x={52} y={42} w={18} h={18} r={5} p="soft" />
      <Rect x={74} y={42} w={18} h={18} r={5} p="soft" />
      <Path d="M102 42v18" p="dashed" />
      <Rect x={112} y={42} w={18} h={18} r={5} p="soft" />
      <Cross x={141} y={51} />
    </Svg>
  ),
  "icon-button": () => (
    <Svg>
      <Rect x={28} y={38} w={26} h={26} r={7} p="field" />
      <Path d="M36 56l1-5 9-9 4 4-9 9z" p="mark" />
      <Rect x={66} y={38} w={26} h={26} r={7} p="lit" />
      <Path d="M79 58c-8-5-9-9-6-12 2-2 5-1 6 1 1-2 4-3 6-1 3 3 2 7-6 12z" p="primary" />
      <Rect x={104} y={38} w={26} h={26} r={7} p="field" />
      <Dot x={111} y={51} r={2} p="ink" />
      <Dot x={117} y={51} r={2} p="ink" />
      <Dot x={123} y={51} r={2} p="ink" />
      <Rect x={60} y={14} w={38} h={14} r={5} />
      <Bar x={66} y={19} w={26} p="ink" />
    </Svg>
  ),
  "copy-button": () => (
    <Svg>
      <Rect x={14} y={36} w={132} h={30} r={8} p="field" />
      <Bar x={24} y={49} w={66} />
      <Rect x={114} y={46} w={10} h={11} r={2} p="ground" />
      <Rect x={118} y={42} w={10} h={11} r={2} p="ground" />
      <Rect x={98} y={12} w={48} h={16} r={6} />
      <Tick x={108} y={20} />
      <Bar x={117} y={18} w={22} p="ink" />
    </Svg>
  ),
  toggle: () => (
    <Svg>
      <Rect x={20} y={38} w={56} h={24} r={7} p="lit" />
      <Dot x={31} y={50} p="primary" />
      <Bar x={40} y={48} w={27} p="ink" />
      <Rect x={86} y={38} w={56} h={24} r={7} p="field" />
      <Dot x={97} y={50} />
      <Bar x={106} y={48} w={27} />
    </Svg>
  ),
  menu: () => (
    <Svg>
      <Button x={20} y={8} w={40} />
      <Rect x={20} y={30} w={90} h={64} r={8} />
      <Rect x={24} y={35} w={82} h={13} p="faint" />
      <Bar x={32} y={40} w={38} p="ink" />
      <Bar x={32} y={54} w={46} />
      <Bar x={32} y={68} w={32} />
      <Chevron x={98} y={70} to="right" />
      <Path d="M24 78h82" />
      <Bar x={32} y={84} w={28} p="danger" />
      <Path d="M122 46v22l6-6h8z" p="primary" />
    </Svg>
  ),
};
