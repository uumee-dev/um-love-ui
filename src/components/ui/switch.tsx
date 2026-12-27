import { Switch as Base } from "@base-ui/react/switch";
import type { ComponentProps, ReactNode } from "react";
import { ChoiceLine } from "./choice-parts";
import { useFormValue } from "./form-reset";

interface SwitchProps {
  /** 右に出す名前。PanelRow の中など、名前がほかにあるときは省きます */
  label?: ReactNode;
  /** 名前の下に出す説明 */
  description?: ReactNode;
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  /** 直し方を書いたエラーの文。渡すと、縁が赤くなります */
  error?: ReactNode;
  /** <form> で送るときの名前。オンのときだけ、value が入ります */
  name?: string;
  /** 送る値（省くと "on"） */
  value?: string;
  /** オンにしないと <form> を送れません */
  required?: boolean;
  disabled?: boolean;
  /** 値を見せるだけで、変えられません */
  readOnly?: boolean;
  "aria-label"?: string;
}

/** 設定のオンとオフを切り替えます。オンの間は、つまみが灯ります */
export function Switch({ label, description, error, checked, defaultChecked, onCheckedChange, ...props }: SwitchProps) {
  const [isOn, setIsOn, reset] = useFormValue(checked, defaultChecked, false, onCheckedChange);
  return (
    <ChoiceLine
      label={label}
      description={description}
      error={error}
      disabled={props.disabled}
      control={
        <>
          <SwitchBase checked={isOn} onCheckedChange={(next) => setIsOn(next)} {...props} />
          {reset}
        </>
      }
    />
  );
}

interface SwitchBaseProps extends Omit<ComponentProps<typeof Base.Root>, "className"> {
  /** 切り替えられない間も、理由を読めるようにフォーカスを受ける */
  explainsDisabled?: boolean;
}

/** つまみだけの Switch。Switch と SwitchCard で同じ。公開しません */
export function SwitchBase({ explainsDisabled = false, ...props }: SwitchBaseProps) {
  return (
    <Base.Root
      data-tone="primary"
      className="focus-ring group/switch relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full bg-[color-mix(in_oklab,var(--foreground)_24%,transparent)] p-0.75 shadow-[inset_0_0_0_1px_var(--control-line)] transition-[background-color,box-shadow] duration-(--duration-base) data-checked:shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--tone)_60%,white),0_0_10px_-3px_var(--tone)] data-checked:duration-(--duration-slow) data-checked:ease-ignite after:absolute after:-inset-2.5 data-checked:bg-primary data-disabled:cursor-default data-readonly:cursor-default data-invalid:shadow-[0_0_0_2px_var(--danger-ink)] in-data-field-error:shadow-[0_0_0_2px_var(--danger-ink)]"
      {...props}
      {...(explainsDisabled && { tabIndex: 0 })}
    >
      <Base.Thumb className="size-4.5 rounded-full bg-white transition-[translate] duration-(--duration-base) ease-standard data-checked:translate-x-5" />
    </Base.Root>
  );
}
