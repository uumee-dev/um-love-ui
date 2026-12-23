import { CalendarDays } from "lucide-react";
import { addDays, dateOrder, formatDateIn, parseDate, todayDate, toUtcDate } from "../../lib/date";
import { useMessages } from "../../locale/use-messages";
import { CalendarBase, type CalendarOptions } from "./calendar";
import type { ControlSize } from "./choice-parts";
import type { FieldTexts, FormProps } from "./field";
import { useFormValue } from "./form-reset";
import { PickerField } from "./picker-field";

interface DateInputProps extends FieldTexts, FormProps, CalendarOptions {
  /** 選んでいる日（"2026-12-23" の形）。選んでいないときは null */
  value?: string | null;
  defaultValue?: string | null;
  /** 空にできるのは、optional を指定したときだけです */
  onValueChange?: (value: string | null) => void;
  /** 何も入力していないときに出す文 */
  placeholder?: string;
  /** エラーの文を替えます（format・min・max・unavailable） */
  messages?: Partial<Record<"format" | "min" | "max" | "unavailable", string>>;
  size?: ControlSize;
  "aria-label"?: string;
}

/** 1 日を選びます。文字で書くことも、カレンダーで選ぶこともできます */
export function DateInput({
  value,
  defaultValue,
  onValueChange,
  placeholder,
  messages,
  min,
  max,
  isUnavailable,
  weekStart,
  locale = useMessages().tag,
  marks,
  unit,
  onMonthChange,
  ...props
}: DateInputProps) {
  const words = useMessages();
  const [now, setNow, reset] = useFormValue<string | null>(value, defaultValue, null, onValueChange);
  const order = dateOrder(locale);
  const format = (date: string) => formatDateIn(date, locale);
  const check = (date: string) => {
    if (min && date < min) return messages?.min ?? words.dateInput.min(format(min));
    if (max && date > max) return messages?.max ?? words.dateInput.max(format(max));
    return isUnavailable?.(date) ? (messages?.unavailable ?? words.dateInput.unavailable(format(date))) : null;
  };
  return (
    <PickerField
      {...props}
      reset={reset}
      value={now}
      onValueChange={setNow}
      format={format}
      parse={(text) => parseDate(text, todayDate(), order)}
      formatError={messages?.format ?? words.dateInput.format(format("2026-12-23"))}
      check={check}
      move={(date, by) => {
        const next = date ? addDays(date, by) : todayDate();
        return check(next) ? (date ?? next) : next;
      }}
      placeholder={placeholder ?? words.dateInput.placeholder[order]}
      openLabel={words.dateInput.open}
      icon={<CalendarDays />}
      suffix={now && new Intl.DateTimeFormat(locale, { timeZone: "UTC", weekday: "short" }).format(toUtcDate(now))}
      popup={(close) => (
        <CalendarBase
          start={now}
          end={now}
          onPick={(date) => {
            setNow(date);
            close();
          }}
          min={min}
          max={max}
          isUnavailable={isUnavailable}
          weekStart={weekStart}
          locale={locale}
          marks={marks}
          unit={unit}
          onMonthChange={onMonthChange}
        />
      )}
    />
  );
}
