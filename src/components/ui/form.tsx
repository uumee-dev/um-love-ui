import { type ComponentProps, type FormEvent, useCallback, useEffect, useRef } from "react";
import type { Messages } from "../../locale/ja";
import { useMessages } from "../../locale/use-messages";
import { FormContext, type JoinForm } from "./form-problem";

interface FormElementProps extends Omit<ComponentProps<"form">, "onSubmit" | "className" | "noValidate"> {
  /**
   * 値を集めて呼びます。足りない入力があるときは呼びません。
   * 押したボタンの name と value も入るので、「下書き」と「確定」を分けられます。formNoValidate を付けたボタンは、確かめずに送ります
   */
  onSubmit: (data: FormData, event: FormEvent<HTMLFormElement>) => void;
  /** 足りないときの文を替えます。形式や文字数の誤りは、ブラウザの文を使います */
  messages?: Partial<Messages["form"]>;
}

type Field = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

/** 値をまとめて送る枠です。足りない入力があると送らずに、その入力のすぐ下に理由を出して、最初の 1 つへ移ります */
export function Form({ onSubmit, onReset, messages, children, ...props }: FormElementProps) {
  const words = useMessages();
  const form = useRef<HTMLFormElement>(null);
  const places = useRef(new Map<Element, (problem: string | undefined) => void>());
  const texts = useRef({ ...words.form, ...messages });
  useEffect(() => {
    texts.current = { ...words.form, ...messages };
  });
  // 1 度送ろうとするまでは、書いている途中の人に「足りない」と出さない
  const hasTried = useRef(false);

  const join = useCallback<JoinForm>((place, show) => {
    places.current.set(place, show);
    return () => void places.current.delete(place);
  }, []);

  /** 足りない入力の理由を、それぞれの欄に出します。最初に直す入力と、その欄を返します */
  const check = useCallback(() => {
    const problems = new Map<Element, string>();
    let first: { input: Field; place: Element | null } | undefined;
    for (const input of form.current?.querySelectorAll<Field>(":is(input, textarea, select):invalid") ?? []) {
      let place = input.parentElement;
      while (place && !places.current.has(place)) place = place.parentElement;
      first ??= { input, place };
      if (!place || problems.has(place)) continue;
      const isAny = input.type === "checkbox" && place.querySelectorAll('input[type="checkbox"]').length > 1;
      const kind =
        input.type === "radio" ? "chooseOne" : isAny ? "chooseAny" : input.type === "checkbox" ? "check" : "required";
      problems.set(place, input.validity.valueMissing ? texts.current[kind] : input.validationMessage);
    }
    for (const [place, show] of places.current) show(problems.get(place));
    return first;
  }, []);

  // 選ぶ入力の値は、描き直しの後に隠れた input に入る。input の出来事だけでなく、値が替わったことも見る
  useEffect(() => {
    const element = form.current;
    if (!element) return;
    let frame = 0;
    const recheck = () => {
      cancelAnimationFrame(frame);
      if (hasTried.current) frame = requestAnimationFrame(check);
    };
    const observer = new MutationObserver(recheck);
    observer.observe(element, {
      subtree: true,
      childList: true,
      attributeFilter: ["value", "required", "disabled", "aria-checked"],
    });
    element.addEventListener("input", recheck);
    element.addEventListener("focusout", recheck);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      element.removeEventListener("input", recheck);
      element.removeEventListener("focusout", recheck);
    };
  }, [check]);

  return (
    <form
      {...props}
      ref={form}
      noValidate
      onReset={(event) => {
        onReset?.(event);
        if (event.defaultPrevented) return;
        hasTried.current = false;
        for (const show of places.current.values()) show(undefined);
      }}
      onSubmit={(event) => {
        event.preventDefault();
        const { submitter } = event.nativeEvent as SubmitEvent;
        const isSkipped = submitter instanceof HTMLButtonElement && submitter.formNoValidate;
        if (!isSkipped) {
          hasTried.current = true;
          const first = check();
          if (first) {
            (first.place ?? first.input).scrollIntoView({ block: "center", behavior: "smooth" });
            // 名前のない入力には理由を出す場所がないので、ブラウザの吹き出しで出す
            if (first.place) first.input.focus({ preventScroll: true });
            else first.input.reportValidity();
            return;
          }
        }
        onSubmit(new FormData(event.currentTarget, submitter), event);
      }}
    >
      <FormContext value={join}>{children}</FormContext>
    </form>
  );
}
