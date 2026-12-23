/**
 * 文をコピーする。http のサイトには navigator.clipboard がないので、そのときは copy の出来事に文を渡す。
 * コピーできたら true
 */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    let isCopied = false;
    const write = (event: ClipboardEvent) => {
      if (!event.clipboardData) return;
      event.clipboardData.setData("text/plain", text);
      event.preventDefault();
      isCopied = true;
    };
    document.addEventListener("copy", write);
    // 入力欄を足して選ぶやり方は、ダイアログの中でフォーカスを奪い合うので使わない
    document.execCommand("copy");
    document.removeEventListener("copy", write);
    return isCopied;
  }
}
