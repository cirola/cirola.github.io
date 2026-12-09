// In-browser model of the Proof of Call CallRegistry. Status names match the
// contract enum (Committed, RevealedWin, RevealedLoss, Forfeited). The demo
// hashes with SHA-256 (Web Crypto); the contract uses keccak256.

import { isSpanish } from "./json";

type Status = "Committed" | "RevealedWin" | "RevealedLoss" | "Forfeited";
type Direction = "Above" | "Below";

interface Call {
  id: number;
  asset: string;
  direction: Direction;
  target: number;
  salt: string;
  commitment: string;
  status: Status;
  price?: number;
}

/** Simulated Chainlink answers at the deadline, fixed so the demo is reproducible. */
const oracle: Record<string, number> = { "ETH/USD": 3412.5, "BTC/USD": 61250 };

const randomSalt = () => {
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  return "0x" + [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("");
};

export async function commitmentOf(asset: string, direction: Direction, target: number, salt: string) {
  const payload = new TextEncoder().encode(`${asset}|${direction}|${target}|${salt}`);
  const digest = await crypto.subtle.digest("SHA-256", payload);
  return "0x" + [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

const short = (hash: string) => `${hash.slice(0, 10)}…${hash.slice(-6)}`;

export function mountRegistry(root: HTMLElement) {
  const es = isSpanish();
  const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 });
  const seedCalls = (): Call[] => [
    { id: 1, asset: "ETH/USD", direction: "Above", target: 3000, salt: "0x5e1f…", commitment: "0x9c41d07be2f35a18c6e0d4b7a1f2c3e48d9a6b0c1e2f3a4b5c6d7e8f90a1b2c3", status: "RevealedWin", price: 3412.5 },
    { id: 2, asset: "BTC/USD", direction: "Below", target: 60000, salt: "—", commitment: "0x3fa8e61c09d2b7a45e6f1c8d2b3a4e5f60718293a4b5c6d7e8f9a0b1c2d3e4f5", status: "Forfeited" },
  ];
  let calls = seedCalls();
  let active: Call | null = null;

  const commitForm = root.querySelector<HTMLFormElement>("[data-commit]")!;
  const revealForm = root.querySelector<HTMLFormElement>("[data-reveal-form]")!;
  const forfeit = root.querySelector<HTMLButtonElement>("[data-forfeit]")!;
  const output = root.querySelector<HTMLElement>("[data-output]")!;
  const hashEl = root.querySelector<HTMLElement>("[data-hash]")!;
  const ledger = root.querySelector<HTMLElement>("[data-ledger]")!;
  const stats = root.querySelector<HTMLElement>("[data-stats]")!;
  const steps = [...root.querySelectorAll<HTMLElement>("[data-step]")];
  const saltInput = commitForm.elements.namedItem("salt") as HTMLInputElement;

  const statusLabel: Record<Status, string> = es
    ? { Committed: "Comprometida", RevealedWin: "Acierto", RevealedLoss: "Fallo", Forfeited: "No revelada" }
    : { Committed: "Committed", RevealedWin: "Win", RevealedLoss: "Loss", Forfeited: "Forfeited" };
  const directionLabel = (direction: Direction) => (es ? (direction === "Above" ? "por encima de" : "por debajo de") : direction === "Above" ? "above" : "below");

  const setStep = (step: number) => steps.forEach((item, index) => {
    item.dataset.state = index < step ? "done" : index === step ? "current" : "todo";
    if (index === step) item.setAttribute("aria-current", "step");
    else item.removeAttribute("aria-current");
  });

  const say = (message: string, state: "ok" | "error" | "info" = "info") => {
    output.textContent = message;
    output.dataset.state = state;
  };

  const renderLedger = () => {
    ledger.innerHTML = calls.map((call) => `<tr data-status="${call.status}">
      <td class="mono">#${call.id}</td>
      <td>${call.status === "Committed" ? `<span class="muted">${es ? "oculta" : "hidden"}</span>` : `${call.asset} ${directionLabel(call.direction)} ${usd.format(call.target)}`}</td>
      <td class="mono hash" title="${call.commitment}">${short(call.commitment)}</td>
      <td><span class="pill ${call.status === "RevealedWin" ? "ok" : call.status === "Committed" ? "info" : "bad"}">${statusLabel[call.status]}</span></td>
    </tr>`).reverse().join("");
    const resolved = calls.filter((call) => call.status !== "Committed");
    const wins = resolved.filter((call) => call.status === "RevealedWin").length;
    const revealed = resolved.filter((call) => call.status !== "Forfeited");
    const pct = (part: number, whole: number) => (whole ? `${Math.round((part / whole) * 100)}%` : "—");
    stats.innerHTML = `<div><dt>${es ? "Tasa real" : "Real hit rate"}</dt><dd data-real>${pct(wins, resolved.length)}</dd><dd class="muted">${wins}/${resolved.length} ${es ? "incluye no reveladas" : "includes forfeited"}</dd></div>
      <div><dt>${es ? "Si se ocultaran las no reveladas" : "If forfeited calls were hidden"}</dt><dd data-cherry>${pct(wins, revealed.length)}</dd><dd class="muted">${wins}/${revealed.length} ${es ? "lo que el registro impide" : "what the registry prevents"}</dd></div>`;
  };

  const lockReveal = (locked: boolean) => {
    revealForm.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLButtonElement>("input, select, button").forEach((element) => (element.disabled = locked));
    forfeit.disabled = locked;
    commitForm.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLButtonElement>("input, select, button").forEach((element) => (element.disabled = !locked));
  };

  commitForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const data = new FormData(commitForm);
    const asset = String(data.get("asset"));
    const direction = String(data.get("direction")) as Direction;
    const target = Number(data.get("target"));
    const salt = String(data.get("salt")).trim();
    if (!Number.isFinite(target) || target <= 0) return say(es ? "El precio objetivo tiene que ser mayor que 0." : "The target price must be greater than 0.", "error");
    if (salt.length < 4) return say(es ? "Usá una sal de al menos 4 caracteres." : "Use a salt of at least 4 characters.", "error");
    const commitment = await commitmentOf(asset, direction, target, salt);
    if (calls.some((call) => call.commitment === commitment)) return say(`revert CommitmentAlreadyUsed(${short(commitment)})`, "error");
    active = { id: calls.length + 1, asset, direction, target, salt, commitment, status: "Committed" };
    calls.push(active);
    hashEl.textContent = commitment;
    for (const name of ["asset", "direction", "target", "salt"]) {
      (revealForm.elements.namedItem(name) as HTMLInputElement).value = String(data.get(name));
    }
    lockReveal(false);
    setStep(2);
    say(es ? `Predicción #${active.id} comprometida. En la cadena solo queda el hash; nadie puede ver qué predijiste.` : `Call #${active.id} committed. Only the hash is on-chain; nobody can see what you predicted.`, "ok");
    renderLedger();
  });

  revealForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!active) return;
    const data = new FormData(revealForm);
    const recomputed = await commitmentOf(String(data.get("asset")), String(data.get("direction")) as Direction, Number(data.get("target")), String(data.get("salt")).trim());
    if (recomputed !== active.commitment) {
      say(`revert CommitmentMismatch(${active.id}, ${es ? "esperado" : "expected"} ${short(active.commitment)}, ${es ? "recalculado" : "recomputed"} ${short(recomputed)}) — ${es ? "los datos no coinciden con el compromiso. Volvé a los valores originales." : "the data does not match the commitment. Restore the original values."}`, "error");
      return;
    }
    const price = oracle[active.asset];
    const win = active.direction === "Above" ? price > active.target : price < active.target;
    active.status = win ? "RevealedWin" : "RevealedLoss";
    active.price = price;
    say(es
      ? `Hash verificado. El oráculo informa ${active.asset} = ${usd.format(price)} en la fecha límite: ${win ? "acierto" : "fallo"}.`
      : `Hash verified. The oracle reports ${active.asset} = ${usd.format(price)} at the deadline: ${win ? "win" : "loss"}.`, win ? "ok" : "error");
    active = null;
    lockReveal(true);
    setStep(4);
    saltInput.value = randomSalt();
    renderLedger();
  });

  forfeit.addEventListener("click", () => {
    if (!active) return;
    active.status = "Forfeited";
    say(es ? `La ventana de revelado venció. La predicción #${active.id} queda como no revelada y cuenta en contra.` : `The reveal window closed. Call #${active.id} is forfeited and counts against the record.`, "error");
    active = null;
    lockReveal(true);
    setStep(4);
    saltInput.value = randomSalt();
    renderLedger();
  });

  root.querySelector<HTMLButtonElement>("[data-salt]")?.addEventListener("click", () => (saltInput.value = randomSalt()));

  root.querySelector<HTMLButtonElement>("[data-reset]")?.addEventListener("click", () => {
    calls = seedCalls();
    active = null;
    commitForm.reset();
    revealForm.reset();
    saltInput.value = randomSalt();
    hashEl.textContent = "—";
    lockReveal(true);
    setStep(0);
    say(es ? "Registro restaurado." : "Registry restored.");
    renderLedger();
  });

  saltInput.value = randomSalt();
  lockReveal(true);
  setStep(0);
  renderLedger();
}
