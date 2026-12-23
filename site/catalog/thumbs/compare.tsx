import { Bar, Path, Rect, Svg } from "./kit";

export const compare = {
  "flow-diagram": () => (
    <Svg>
      <Path d="M44 22c16 0 14 28 26 28M44 50h26M44 78c16 0 14-28 26-28M110 50c14 0 8-18 22-18M110 50c14 0 8 18 22 18" />
      <Path d="M44 50h26M110 50c14 0 8-18 22-18" p="accent" />
      <Rect x={8} y={16} w={36} h={12} hue="violet" wash />
      <Rect x={8} y={44} w={36} h={12} hue="sky" wash />
      <Rect x={8} y={72} w={36} h={12} hue="amber" wash />
      <Rect x={70} y={34} w={40} h={32} r={7} p="lit" />
      <Bar x={77} y={43} w={22} p="ink" />
      <Bar x={77} y={53} w={26} />
      <Rect x={132} y={26} w={22} h={12} p="faint" />
      <Rect x={132} y={62} w={22} h={12} p="faint" />
    </Svg>
  ),
  "annotated-text": () => (
    <Svg>
      <Rect x={12} y={6} w={136} h={88} r={8} />
      <Rect x={20} y={13} w={34} h={11} hue="violet" wash />
      <Rect x={58} y={13} w={30} h={11} hue="amber" wash />
      <Rect x={92} y={13} w={30} h={11} hue="sky" wash />
      <Path d="M12 31h136" />
      <Rect x={20} y={39} w={96} h={10} r={2} hue="sky" wash />
      <Rect x={20} y={54} w={118} h={10} r={2} hue="violet" wash />
      <Rect x={20} y={65} w={72} h={10} r={2} hue="violet" wash />
      <Rect x={20} y={80} w={104} h={10} r={2} hue="amber" wash />
      <Bar x={23} y={42} w={88} />
      <Bar x={23} y={57} w={110} />
      <Bar x={23} y={68} w={66} />
      <Bar x={23} y={83} w={96} />
    </Svg>
  ),
};
