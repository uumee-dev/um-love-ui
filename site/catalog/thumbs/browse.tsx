import { Bar, Button, Check, Chevron, Cross, Dot, Face, Gauge, Lens, Path, Rect, Svg, Tick } from "./kit";

export const browse = {
  "data-table": () => (
    <Svg>
      <Rect x={8} y={8} w={144} h={84} r={8} />
      <Path d="M8 28h144M8 49h144M8 70h144" />
      <Check x={15} y={13} />
      <Bar x={34} y={17} w={24} />
      <Bar x={84} y={17} w={20} />
      <Bar x={124} y={17} w={14} p="ink" />
      <Path d="M144 15v8m-3-3l3 3 3-3" p="mark" />
      <Check x={15} y={33} />
      <Rect x={9} y={50} w={142} h={19} r={0} p="lit" />
      <Check x={15} y={54} on />
      <Check x={15} y={75} />
      <Bar x={34} y={37} w={36} p="ink" />
      <Bar x={84} y={37} w={22} />
      <Bar x={132} y={37} w={12} p="ink" />
      <Bar x={34} y={58} w={28} p="ink" />
      <Bar x={84} y={58} w={28} />
      <Bar x={136} y={58} w={8} p="ink" />
      <Bar x={34} y={79} w={40} p="ink" />
      <Bar x={84} y={79} w={18} />
      <Bar x={132} y={79} w={12} p="ink" />
    </Svg>
  ),
  "list-item": () => (
    <Svg>
      <Rect x={14} y={30} w={132} h={40} r={9} p="lit" />
      <Face x={33} y={50} r={11} />
      <Bar x={52} y={40} w={46} p="ink" h={5} />
      <Bar x={52} y={54} w={64} />
      <Bar x={120} y={40} w={18} />
      <Dot x={132} y={56} r={6} p="primary" />
      <Bar x={52} y={14} w={50} p="faint" />
      <Bar x={52} y={82} w={60} p="faint" />
    </Svg>
  ),
  pager: () => (
    <Svg>
      <Bar x={14} y={18} w={132} p="faint" />
      <Bar x={14} y={30} w={132} p="faint" />
      <Bar x={14} y={42} w={132} p="faint" />
      <Rect x={14} y={62} w={42} h={20} r={6} p="field" />
      <Bar x={21} y={70} w={18} p="ink" />
      <Chevron x={48} y={72} />
      <Bar x={76} y={70} w={30} />
      <Rect x={110} y={62} w={17} h={20} r={6} p="field" />
      <Chevron x={118} y={72} to="left" />
      <Rect x={130} y={62} w={17} h={20} r={6} p="field" />
      <Chevron x={139} y={72} to="right" />
    </Svg>
  ),
  highlight: () => (
    <Svg>
      <Bar x={16} y={22} w={46} />
      <Rect x={66} y={18} w={28} h={12} r={2} p="lit" />
      <Bar x={70} y={22} w={20} p="ink" />
      <Bar x={98} y={22} w={44} />
      <Bar x={16} y={46} w={88} />
      <Bar x={108} y={46} w={30} />
      <Rect x={16} y={66} w={28} h={12} r={2} p="lit" />
      <Bar x={20} y={70} w={20} p="ink" />
      <Bar x={48} y={70} w={66} />
    </Svg>
  ),
  "command-menu": () => (
    <Svg>
      <Rect x={0} y={0} w={160} h={100} r={0} p="scrim" />
      <Rect x={24} y={8} w={112} h={84} r={9} />
      <Lens x={36} y={20} />
      <Bar x={48} y={19} w={30} />
      <Path d="M24 32h112" />
      <Bar x={32} y={39} w={20} p="faint" />
      <Rect x={29} y={47} w={102} h={15} p="faint" />
      <Bar x={36} y={52} w={48} p="ink" />
      <Bar x={36} y={68} w={60} />
      <Bar x={36} y={80} w={38} />
    </Svg>
  ),
  "drag-move": () => (
    <Svg>
      <Rect x={10} y={52} w={44} h={34} r={7} p="lit" />
      <Bar x={18} y={72} w={26} p="ink" />
      <Rect x={94} y={52} w={56} h={34} r={7} />
      <Path d="M108 62q0-3 3-3h8l3 3h14q2 0 2 3v11H108z" p="mark" />
      <Rect x={48} y={20} w={46} h={24} r={6} />
      <Bar x={56} y={30} w={30} p="ink" />
      <Path d="M94 34q20 2 27 18m0 0l-8-4m8 4l1-9" p="mark" />
    </Svg>
  ),
  "move-dialog": () => (
    <Svg>
      <Rect x={30} y={8} w={100} h={84} r={9} />
      <Bar x={40} y={18} w={44} p="ink" />
      <Chevron x={40} y={33} />
      <Bar x={52} y={31} w={40} />
      <Rect x={46} y={42} w={76} h={13} p="lit" />
      <Bar x={58} y={47} w={34} p="ink" />
      <Bar x={58} y={62} w={46} />
      <Button x={60} y={74} w={28} kind="ghost" />
      <Button x={92} y={74} w={30} kind="solid" />
    </Svg>
  ),
  "group-dialog": () => (
    <Svg>
      <Rect x={30} y={10} w={100} h={80} r={9} />
      <Bar x={40} y={20} w={40} p="ink" />
      <Rect x={40} y={30} w={80} h={13} p="field" />
      <Dot x={46} y={57} r={6} p="primary" />
      <Dot x={62} y={57} r={6} />
      <Dot x={78} y={57} r={6} />
      <Button x={60} y={70} w={28} kind="ghost" />
      <Button x={92} y={70} w={30} kind="solid" />
    </Svg>
  ),
  "group-delete-dialog": () => (
    <Svg>
      <Rect x={30} y={8} w={100} h={84} r={9} />
      <Bar x={40} y={18} w={54} p="ink" />
      <Rect x={40} y={28} w={80} h={13} p="lit" />
      <Dot x={48} y={34} p="primary" />
      <Bar x={56} y={32} w={44} />
      <Dot x={48} y={50} />
      <Bar x={56} y={48} w={38} />
      <Dot x={48} y={64} />
      <Bar x={56} y={62} w={50} />
      <Button x={60} y={74} w={28} kind="ghost" />
      <Button x={92} y={74} w={30} kind="solid" />
    </Svg>
  ),
  "tree-view": () => (
    <Svg>
      <Rect x={10} y={22} w={66} h={56} r={9} />
      <Path d="M22 40v-7q0-3 3-3h9l4 4h14q3 0 3 3v17q0 3-3 3H25q-3 0-3-3z" p="primary" />
      <Bar x={22} y={62} w={38} p="ink" />
      <Bar x={22} y={70} w={18} />
      <Chevron x={92} y={25} />
      <Bar x={101} y={23} w={30} p="ink" />
      <Rect x={96} y={34} w={56} h={15} p="lit" />
      <Bar x={112} y={40} w={28} p="ink" />
      <Chevron x={104} y={60} to="right" />
      <Bar x={113} y={58} w={28} />
      <Bar x={113} y={75} w={34} />
      <Path d="M92 36v39h12" />
    </Svg>
  ),
  breadcrumbs: () => (
    <Svg>
      <Bar x={14} y={48} w={28} />
      <Chevron x={52} y={50} to="right" />
      <Bar x={62} y={48} w={30} />
      <Chevron x={102} y={50} to="right" />
      <Bar x={112} y={47} w={34} p="ink" h={6} />
    </Svg>
  ),
  avatar: () => (
    <Svg>
      <Face x={38} y={50} r={22} />
      <Dot x={38} y={50} r={24} p="accent" />
      <Face x={90} y={50} r={14} hue="sky" />
      <Face x={109} y={50} r={14} hue="orange" />
      <Face x={128} y={50} r={14} hue="emerald" />
      <Bar x={147} y={48} w={9} p="ink" />
    </Svg>
  ),
  badge: () => (
    <Svg>
      <Rect x={14} y={40} w={40} h={20} r={6} hue="amber" wash />
      <Rect x={22} y={48} w={24} h={4} hue="amber" />
      <Rect x={60} y={40} w={34} h={20} r={6} hue="violet" wash />
      <Rect x={68} y={48} w={18} h={4} hue="violet" />
      <Rect x={100} y={40} w={46} h={20} r={6} hue="emerald" wash />
      <Tick x={110} y={50} />
      <Rect x={118} y={48} w={20} h={4} hue="emerald" />
    </Svg>
  ),
  "text-diff": () => (
    <Svg>
      <Rect x={12} y={10} w={136} h={80} r={8} />
      <Path d="M12 28h136" />
      <Bar x={20} y={18} w={34} p="ink" />
      <Rect x={13} y={47} w={134} h={12} r={0} p="faint" />
      <Rect x={13} y={47} w={3} h={12} r={0} p="danger" />
      <Rect x={13} y={60} w={134} h={12} r={0} hue="emerald" wash />
      <Path d="M22 53h6M22 66h6m-3-3v6" p="mark" />
      <Bar x={34} y={37} w={60} />
      <Bar x={34} y={51} w={48} />
      <Bar x={34} y={64} w={70} p="ink" />
      <Bar x={34} y={78} w={44} />
    </Svg>
  ),
  tabs: () => (
    <Svg>
      <Bar x={16} y={20} w={28} p="ink" />
      <Bar x={58} y={20} w={28} />
      <Bar x={100} y={20} w={28} />
      <Path d="M10 34h140" />
      <Path d="M14 34h32" p="accent" />
      <Rect x={16} y={44} w={128} h={44} p="faint" />
      <Bar x={26} y={54} w={70} />
      <Bar x={26} y={66} w={96} />
    </Svg>
  ),
  disclosure: () => (
    <Svg>
      <Chevron x={20} y={20} />
      <Bar x={32} y={18} w={40} p="ink" />
      <Bar x={122} y={18} w={24} />
      <Bar x={32} y={32} w={100} />
      <Bar x={32} y={42} w={76} />
      <Path d="M12 56h136M12 76h136" />
      <Chevron x={20} y={66} to="right" />
      <Bar x={32} y={64} w={50} p="ink" />
      <Chevron x={20} y={86} to="right" />
      <Bar x={32} y={84} w={34} p="ink" />
    </Svg>
  ),
  "reorder-list": () => (
    <Svg>
      <Rect x={14} y={14} w={132} h={72} r={8} />
      <Path d="M14 38h132M14 62h132" />
      <Bar x={26} y={24} w={52} p="ink" />
      <Bar x={26} y={48} w={66} p="ink" />
      <Bar x={26} y={72} w={44} p="ink" />
      <Path d="M112 46v10m-4-4l4 4 4-4M130 56V46m-4 4l4-4 4 4" p="mark" />
    </Svg>
  ),
  "scroll-area": () => (
    <Svg>
      <Rect x={20} y={12} w={120} h={76} p="ground" />
      <Bar x={30} y={22} w={84} p="ink" />
      <Bar x={30} y={36} w={72} p="ink" />
      <Bar x={30} y={50} w={90} p="ink" />
      <Bar x={30} y={64} w={60} />
      <Bar x={30} y={78} w={80} p="faint" />
      <Rect x={130} y={16} w={4} h={34} p="soft" />
    </Svg>
  ),
  divider: () => (
    <Svg>
      <Bar x={16} y={18} w={70} />
      <Path d="M16 34h128" />
      <Bar x={16} y={46} w={90} />
      <Path d="M16 70h40M104 70h40" />
      <Bar x={64} y={68} w={32} p="ink" />
      <Bar x={16} y={84} w={56} />
    </Svg>
  ),
  notice: () => (
    <Svg>
      <Rect x={12} y={22} w={136} h={56} r={9} hue="amber" wash />
      <Path d="M28 30l8 14H20z" hue="amber" />
      <Bar x={44} y={34} w={54} p="ink" h={5} />
      <Bar x={44} y={46} w={86} />
      <Rect x={44} y={57} w={34} h={14} p="field" />
      <Bar x={51} y={62} w={20} p="ink" />
      <Cross x={136} y={34} />
    </Svg>
  ),
  empty: () => (
    <Svg>
      <Rect x={14} y={8} w={132} h={84} r={8} p="dashed" />
      <Dot x={80} y={28} r={8} p="soft" />
      <Path d="M66 46q14-14 28 0z" p="soft" />
      <Bar x={50} y={52} w={60} p="ink" h={5} />
      <Bar x={40} y={62} w={80} />
      <Rect x={60} y={72} w={40} h={13} p="field" />
      <Bar x={68} y={76.5} w={24} p="ink" />
    </Svg>
  ),
  progress: () => (
    <Svg>
      <Bar x={16} y={20} w={40} p="ink" />
      <Bar x={120} y={20} w={24} />
      <Gauge x={16} y={30} w={128} value={0.4} />
      <Bar x={16} y={60} w={34} p="ink" />
      <Bar x={112} y={60} w={32} />
      <Gauge x={16} y={70} w={128} value={0.5} next={0.72} hue="amber" />
      <Path d="M118 66v13" p="mark" />
    </Svg>
  ),
  "task-list": () => (
    <Svg>
      <Rect x={10} y={8} w={140} h={84} r={8} />
      <Path d="M10 36h140M10 64h140" />
      <Dot x={24} y={22} r={8} p="line" />
      <Path d="M24 14a8 8 0 018 8 8 8 0 01-8 8" p="accent" />
      <Bar x={40} y={20} w={52} p="ink" />
      <Rect x={112} y={16} w={30} h={12} p="lit" />
      <Dot x={24} y={50} r={8} p="line" />
      <Bar x={40} y={48} w={40} p="ink" />
      <Rect x={118} y={44} w={24} h={12} p="faint" />
      <Dot x={24} y={78} r={8} hue="emerald" />
      <Tick x={24} y={78} p="onLine" />
      <Bar x={40} y={76} w={60} />
      <Rect x={118} y={72} w={24} h={12} hue="emerald" wash />
    </Svg>
  ),
  skeleton: () => (
    <Svg>
      <Dot x={28} y={24} r={12} p="faint" />
      <Rect x={48} y={14} w={56} h={8} p="faint" />
      <Rect x={48} y={28} w={96} h={8} p="faint" />
      <Rect x={16} y={46} w={128} h={46} r={8} p="faint" />
    </Svg>
  ),
  kbd: () => (
    <Svg>
      <Rect x={24} y={34} w={50} h={32} r={7} p="field" />
      <Bar x={36} y={47} w={26} p="ink" h={6} />
      <Rect x={86} y={34} w={50} h={32} r={7} p="lit" />
      <Bar x={98} y={47} w={26} p="ink" h={6} />
    </Svg>
  ),
  spinner: () => (
    <Svg>
      <Dot x={80} y={50} r={24} p="line" />
      <Path d="M80 26a24 24 0 0124 24" p="accent" />
    </Svg>
  ),
  "description-list": () => (
    <Svg>
      {[14, 34, 54, 74].map((y, index) => (
        <g key={y}>
          <Bar x={16} y={y + 4} w={[30, 24, 34, 26][index]} />
          <Bar x={62} y={y + 4} w={[58, 40, 22, 66][index]} p={index === 2 ? "faint" : "ink"} />
          {index < 3 && <Path d={`M16 ${y + 16}h128`} />}
        </g>
      ))}
      <Rect x={134} y={32} w={8} h={8} r={2} p="field" />
      <Rect x={137} y={35} w={8} h={8} r={2} p="lit" />
    </Svg>
  ),
  stat: () => (
    <Svg>
      <Rect x={8} y={18} w={144} h={64} r={9} />
      <Path d="M80 19v62" />
      <Bar x={18} y={28} w={30} />
      <Bar x={18} y={40} w={38} p="ink" h={13} />
      <Path d="M19 70l8-8m0 0h-6m6 0v6" p="mark" />
      <Bar x={33} y={64} w={32} />
      <Bar x={90} y={28} w={36} />
      <Bar x={90} y={40} w={26} p="ink" h={13} />
      <Gauge x={90} y={62} w={52} value={0.55} />
      <Path d="M129 58v13" p="mark" />
      <Bar x={90} y={71} w={24} p="faint" />
    </Svg>
  ),
  "bar-list": () => (
    <Svg>
      {[1, 0.66, 0.42].map((value, index) => (
        <g key={value}>
          <Dot x={19} y={15 + index * 25} r={4} />
          <Bar x={28} y={13 + index * 25} w={[46, 34, 56][index]} p="ink" />
          <Bar x={126 + index * 4} y={13 + index * 25} w={20 - index * 4} p="ink" />
          <Gauge x={14} y={22 + index * 25} w={132} value={value} />
        </g>
      ))}
      <Chevron x={20} y={89} />
      <Bar x={28} y={87} w={30} />
      <Bar x={120} y={87} w={26} />
    </Svg>
  ),
  steps: () => (
    <Svg>
      <Path d="M92 40h32" />
      <Path d="M36 40h32" p="accent" />
      <Dot x={24} y={40} r={12} p="primary" />
      <Tick x={24} y={40} p="onLine" />
      <Dot x={80} y={40} r={12} p="lit" />
      <Bar x={77} y={38} w={6} p="primary" />
      <Dot x={136} y={40} r={12} p="field" />
      <Bar x={133} y={38} w={6} />
      <Bar x={10} y={62} w={28} />
      <Bar x={64} y={62} w={32} p="ink" h={5} />
      <Bar x={122} y={62} w={28} />
      <Bar x={68} y={72} w={24} p="faint" />
    </Svg>
  ),
  timeline: () => (
    <Svg>
      <Bar x={16} y={8} w={32} p="soft" h={5} />
      <Path d="M25 34v10M25 66v8" />
      <Face x={25} y={25} r={9} hue="sky" />
      <Bar x={42} y={21} w={24} p="ink" />
      <Bar x={70} y={21} w={40} />
      <Bar x={130} y={21} w={16} p="faint" />
      <Face x={25} y={55} r={9} hue="orange" />
      <Bar x={42} y={51} w={18} p="ink" />
      <Bar x={64} y={51} w={52} />
      <Bar x={130} y={51} w={16} p="faint" />
      <Rect x={42} y={60} w={86} h={10} p="faint" />
      <Dot x={25} y={84} r={9} p="lit" />
      <Tick x={25} y={84} />
      <Bar x={42} y={82} w={62} />
      <Bar x={130} y={82} w={16} p="faint" />
    </Svg>
  ),
  "selection-bar": () => (
    <Svg>
      {[10, 28, 46].map((y, index) => (
        <g key={y}>
          <Check x={16} y={y} on={index < 2} />
          <Bar x={36} y={y + 4} w={[74, 58, 66][index]} p={index < 2 ? "ink" : "soft"} />
          <Path d={`M16 ${y + 15}h128`} />
        </g>
      ))}
      <Rect x={10} y={64} w={140} h={28} r={9} p="lit" />
      <Bar x={20} y={76} w={34} p="ink" h={5} />
      <Bar x={74} y={76} w={24} />
      <Button x={108} y={70} w={34} kind="solid" />
    </Svg>
  ),
  "code-block": () => (
    <Svg>
      <Rect x={12} y={10} w={136} h={80} r={8} />
      <Path d="M12 28h136M34 28v62" />
      <Bar x={20} y={18} w={34} p="ink" />
      <Rect x={122} y={15} w={9} h={9} r={2} p="field" />
      {[36, 49, 62, 75].map((y, index) => (
        <g key={y}>
          <Bar x={20} y={y} w={7} p="faint" />
          <Bar x={index % 3 === 0 ? 42 : 52} y={y} w={[46, 70, 54, 28][index]} p="ink" />
        </g>
      ))}
    </Svg>
  ),
};
