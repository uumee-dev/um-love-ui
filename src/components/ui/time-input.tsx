import { cn } from "cn";
import { Clock } from "lucide-react";
import type { KeyboardEvent } from "react";
import { isInTimeRange, parseTime, timeOrder, timeSteps, toMinutes, toTime } from "../../lib/date";
import { useMessages } from "../../locale/use-messages";
import type { ControlSize } from "./choice-parts";
import type { FieldTexts, FormProps } from "./field";
import { useFormValue } from "./form-reset";
import { PickerField } from "./picker-field";

interface TimeInputProps extends FieldTexts, FormProps {
  /** 時刻（"18:30" の形）。選んでいないときは null */
  value?: string | null;
  defaultValue?: string | null;
  /** 空にできるのは、optional を指定したときだけです */
  onValueChange?: (value: string | null) => void;
  /** 一覧と上下のキーの、何分きざみか。0 時から数えます。書ける時刻は縛りません */
  step?: number;
  /** step の一覧にある時刻だけを受け付けます（予約の枠など） */
  onlySteps?: boolean;
  /** 選べるいちばん早い時刻。max より後にすると、日をまたぐ範囲になります（22:00 から翌 05:00 など） */
  min?: string;
  /** 選べるいちばん遅い時刻 */
  max?: string;
  /** 何も入力していないときに出す文 */
  placeholder?: string;
  /** エラーの文を替えます（format・min・max・step） */
  messages?: Partial<Record<"format" | "min" | "max" | "step", string>>;
  size?: ControlSize;
  "aria-label"?: string;
}

/** 開いた一覧の中で、上下のキーで移る */
function onListKeyDown(event: KeyboardEvent<HTMLDivElement>) {
  if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
  event.preventDefault();
  const items = [...event.currentTarget.querySelectorAll("button")];
  const at = items.indexOf(document.activeElement as HTMLButtonElement);
  items[at + (event.key === "ArrowUp" ? -1 : 1)]?.focus();
}

/** 時刻を入力します。"1830" のように書くか、一覧から選びます */
export function TimeInput({
  value,
  defaultValue,
  onValueChange,
  step = 30,
  onlySteps = false,
  messages,
  min,
  max,
  placeholder = useMessages().timeInput.placeholder,
  ...props
}: TimeInputProps) {
  const words = useMessages();
  const [now, setNow, reset] = useFormValue<string | null>(value, defaultValue, null, onValueChange);
  const times = timeSteps(step, min, max);
  // 開いたときに見せる行。値がなければ、朝の 9 時に近いもの
  const near = now ?? "09:00";
  const from = isInTimeRange(near, min, max) ? near : (min ?? "00:00");
  const focused = times.find((time) => timeOrder(time, min) >= timeOrder(from, min)) ?? times.at(-1);
  return (
    <PickerField
      {...props}
      reset={reset}
      value={now}
      onValueChange={setNow}
      format={(time) => time}
      parse={parseTime}
      formatError={messages?.format ?? words.timeInput.format}
      check={(time) => {
        if (!isInTimeRange(time, min, max)) {
          if (min && max && min > max) return messages?.min ?? words.timeInput.overnight(min, max);
          if (min && time < min) return messages?.min ?? words.timeInput.min(min);
          return messages?.max ?? (max ? words.timeInput.max(max) : "");
        }
        if (!onlySteps || toMinutes(time) % step === 0) return null;
        return messages?.step ?? words.timeInput.step(step);
      }}
      move={(time, by) => {
        if (!time) return focused ?? "00:00";
        const at = timeOrder(time, min);
        const next =
          by > 0
            ? times.find((item) => timeOrder(item, min) > at)
            : times.findLast((item) => timeOrder(item, min) < at);
        return next ?? toTime(toMinutes(time));
      }}
      placeholder={placeholder}
      inputMode="numeric"
      openLabel={words.timeInput.open}
      icon={<Clock />}
      popup={(close) => (
        <div
          role="listbox"
          tabIndex={-1}
          aria-label={words.timeInput.label}
          onKeyDown={onListKeyDown}
          className="flex max-h-60 w-32 flex-col"
        >
          {times.length === 0 && <p className="text-muted-foreground text-sm">{words.timeInput.none}</p>}
          {times.map((time) => (
            <button
              key={time}
              type="button"
              role="option"
              aria-selected={time === now}
              tabIndex={time === focused ? 0 : -1}
              // 開いたとき、選んでいる時刻が見える所までスクロールする
              ref={time === focused ? (node) => node?.scrollIntoView({ block: "nearest" }) : undefined}
              onClick={() => {
                setNow(time);
                close();
              }}
              className={cn(
                "row focus-ring -outline-offset-2! shrink-0 tabular-nums hover:bg-hover-2",
                time === now && "tone-chosen font-bold",
              )}
            >
              {time}
            </button>
          ))}
        </div>
      )}
    />
  );
}
