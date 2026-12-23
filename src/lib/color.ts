/** 書いた文字を "#rrggbb" にします。# は省けて、3 桁と全角も受け取ります。色として読めなければ null */
export function parseHex(text: string): string | null {
  const body = text.normalize("NFKC").trim().replace(/^#/, "").toLowerCase();
  if (/^[0-9a-f]{3}$/.test(body)) return `#${[...body].map((digit) => digit + digit).join("")}`;
  return /^[0-9a-f]{6}$/.test(body) ? `#${body}` : null;
}
