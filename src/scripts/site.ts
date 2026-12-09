// Shared page behaviour: theme toggle, scroll reveal, card spotlight,
// hero terminal typing and copy-to-clipboard. Everything degrades to a
// fully readable static page without JavaScript or with reduced motion.

const root = document.documentElement;
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function setupThemeToggle() {
  const button = document.querySelector<HTMLButtonElement>(".theme-toggle");
  if (!button) return;
  const sync = () => {
    const light = root.dataset.theme === "light";
    button.setAttribute("aria-label", (light ? button.dataset.labelLight : button.dataset.labelDark) ?? "");
    button.setAttribute("aria-pressed", String(light));
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", light ? "#f6f7f9" : "#0a0e13");
  };
  sync();
  button.addEventListener("click", () => {
    root.dataset.theme = root.dataset.theme === "light" ? "dark" : "light";
    try {
      localStorage.setItem("theme", root.dataset.theme);
    } catch {
      /* storage can be unavailable in private modes */
    }
    sync();
  });
}

function setupReveal() {
  const items = document.querySelectorAll<HTMLElement>(".reveal");
  if (reducedMotion || !("IntersectionObserver" in window)) {
    items.forEach((item) => item.classList.add("is-visible"));
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
  );
  items.forEach((item) => observer.observe(item));
}

function setupSpotlight() {
  if (reducedMotion || !window.matchMedia("(hover: hover)").matches) return;
  document.querySelectorAll<HTMLElement>(".spotlight").forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const box = card.getBoundingClientRect();
      card.style.setProperty("--x", `${event.clientX - box.left}px`);
      card.style.setProperty("--y", `${event.clientY - box.top}px`);
    });
  });
}

function setupTerminal() {
  const terminal = document.querySelector<HTMLElement>("[data-terminal]");
  if (!terminal || reducedMotion) return;
  const lines = [...terminal.querySelectorAll<HTMLElement>("[data-line]")];
  const texts = lines.map((line) => line.textContent ?? "");
  lines.forEach((line) => {
    line.textContent = "";
    line.classList.add("pending");
  });
  terminal.classList.add("typing");
  let index = 0;
  const next = () => {
    if (index >= lines.length) {
      terminal.classList.remove("typing");
      return;
    }
    const line = lines[index];
    const text = texts[index];
    line.classList.remove("pending");
    line.classList.add("active");
    const typed = line.dataset.line === "cmd";
    let char = 0;
    const step = () => {
      char = typed ? char + 1 : text.length;
      line.textContent = text.slice(0, char);
      if (char < text.length) {
        window.setTimeout(step, 18 + Math.random() * 30);
      } else {
        line.classList.remove("active");
        index++;
        window.setTimeout(next, typed ? 320 : 90);
      }
    };
    step();
  };
  window.setTimeout(next, 500);
}

function setupCopy() {
  document.querySelectorAll<HTMLButtonElement>("[data-copy]").forEach((button) => {
    const label = button.querySelector("span") ?? button;
    const original = label.textContent;
    button.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(button.dataset.copy ?? "");
        label.textContent = button.dataset.copied ?? "✓";
      } catch {
        window.location.href = `mailto:${button.dataset.copy}`;
        return;
      }
      window.setTimeout(() => (label.textContent = original), 1800);
    });
  });
}

setupThemeToggle();
setupReveal();
setupSpotlight();
setupTerminal();
setupCopy();
