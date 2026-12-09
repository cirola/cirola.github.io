// Tiny helpers shared by the demos.

const escapeHtml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Pretty JSON with token classes for syntax colouring. Input is escaped first. */
export function highlightJson(value: unknown): string {
  const json = escapeHtml(JSON.stringify(value, null, 2));
  return json.replace(
    /("(?:\\.|[^"\\])*")(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/g,
    (match, string: string | undefined, colon: string | undefined, literal: string | undefined) => {
      if (string) return colon ? `<span class="tok-key">${string}</span>${colon}` : `<span class="tok-str">${string}</span>`;
      if (literal) return `<span class="tok-lit">${literal}</span>`;
      return `<span class="tok-num">${match}</span>`;
    },
  );
}

export const isSpanish = () => document.documentElement.lang === "es";

export const wait = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));

export const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
