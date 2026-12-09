// In-browser model of the SIGIV sale flow. Mirrors VentaDAO.registrar():
// autocommit off, INSERT venta, per item UPDATE stock (guarded by
// stock_actual >= ?) + INSERT detalle, optional cuenta corriente movement,
// bitácora, then COMMIT. Any failure rolls back and nothing is persisted.

import { isSpanish, prefersReducedMotion, wait } from "./json";

interface Product { id: number; name: string; price: number; stock: number }
interface Customer { id: number | null; name: string; balance: number; limit: number }
interface Line { productId: number; quantity: number }
interface Sale { id: number; total: number; payment: string; customer: string; status: "COMMIT" | "ROLLBACK"; reason?: string }

const initialProducts = (): Product[] => [
  { id: 101, name: "Taladro percutor 650 W", price: 89900, stock: 5 },
  { id: 102, name: "Martillo carpintero", price: 12500, stock: 12 },
  { id: 103, name: "Tornillos 6×40 (×100)", price: 4200, stock: 40 },
  { id: 104, name: "Látex interior 20 L", price: 68000, stock: 3 },
];

const initialCustomers = (): Customer[] => [
  { id: null, name: "Consumidor final", balance: 0, limit: 0 },
  { id: 7, name: "Obras Pérez SRL", balance: 45000, limit: 200000 },
];

class SaleError extends Error {
  constructor(message: string, readonly sql: string) {
    super(message);
  }
}

export function mountPos(root: HTMLElement) {
  const es = isSpanish();
  const money = new Intl.NumberFormat(es ? "es-AR" : "en-US", { style: "currency", currency: "ARS", maximumFractionDigits: 0 });
  let products = initialProducts();
  let customers = initialCustomers();
  let cart: Line[] = [];
  let sales: Sale[] = [];
  let nextSaleId = 1043;
  let busy = false;

  const stockBody = root.querySelector<HTMLElement>("[data-stock]")!;
  const cartBody = root.querySelector<HTMLElement>("[data-cart]")!;
  const totalEl = root.querySelector<HTMLElement>("[data-total]")!;
  const customerSelect = root.querySelector<HTMLSelectElement>("select[name=customer]")!;
  const paymentSelect = root.querySelector<HTMLSelectElement>("select[name=payment]")!;
  const failToggle = root.querySelector<HTMLInputElement>("input[name=fail]")!;
  const confirm = root.querySelector<HTMLButtonElement>("[data-confirm]")!;
  const log = root.querySelector<HTMLOListElement>("[data-log]")!;
  const result = root.querySelector<HTMLElement>("[data-result]")!;
  const history = root.querySelector<HTMLElement>("[data-history]")!;
  const accountEl = root.querySelector<HTMLElement>("[data-account]")!;

  const productById = (id: number) => products.find((product) => product.id === id)!;
  const total = () => cart.reduce((sum, line) => sum + productById(line.productId).price * line.quantity, 0);
  const customer = () => customers[Number(customerSelect.value)];

  const renderStock = () => {
    stockBody.innerHTML = "";
    for (const product of products) {
      const row = document.createElement("tr");
      row.dataset.product = String(product.id);
      row.innerHTML = `<th scope="row">${product.name}</th><td class="num">${money.format(product.price)}</td><td class="num" data-stock-value>${product.stock}</td>
        <td><div class="qty"><label class="sr-only" for="qty-${product.id}">${es ? "Cantidad de" : "Quantity of"} ${product.name}</label>
        <input id="qty-${product.id}" type="number" min="1" step="1" value="1" inputmode="numeric" />
        <button type="button" class="button small" data-add="${product.id}">${es ? "Agregar" : "Add"}</button></div></td>`;
      stockBody.append(row);
    }
  };

  const renderCart = () => {
    cartBody.innerHTML = "";
    if (!cart.length) {
      cartBody.innerHTML = `<li class="empty">${es ? "El carrito está vacío." : "The cart is empty."}</li>`;
    }
    for (const line of cart) {
      const product = productById(line.productId);
      const item = document.createElement("li");
      item.innerHTML = `<span>${line.quantity} × ${product.name}</span><span class="num">${money.format(product.price * line.quantity)}</span>
        <button type="button" class="icon-button small" data-remove="${product.id}" aria-label="${es ? "Quitar" : "Remove"} ${product.name}">×</button>`;
      cartBody.append(item);
    }
    totalEl.textContent = money.format(total());
    confirm.disabled = busy || !cart.length;
  };

  const renderAccount = () => {
    const current = customer();
    accountEl.textContent = current.id === null
      ? (es ? "Sin cuenta corriente" : "No customer account")
      : `${es ? "Saldo" : "Balance"} ${money.format(current.balance)} / ${es ? "límite" : "limit"} ${money.format(current.limit)}`;
  };

  const renderHistory = () => {
    history.innerHTML = sales.length
      ? sales.map((sale) => `<tr data-status="${sale.status}"><td class="mono">#${sale.status === "COMMIT" ? sale.id : "—"}</td><td>${sale.customer}</td><td>${sale.payment === "CTA_CTE" ? (es ? "Cta. cte." : "Account") : (es ? "Efectivo" : "Cash")}</td><td class="num">${money.format(sale.total)}</td><td><span class="pill ${sale.status === "COMMIT" ? "ok" : "bad"}">${sale.status}</span></td></tr>`).reverse().join("")
      : `<tr><td colspan="5" class="empty">${es ? "Todavía no hay ventas." : "No sales yet."}</td></tr>`;
  };

  const render = () => {
    renderStock();
    renderCart();
    renderAccount();
    renderHistory();
  };

  const addLog = async (sql: string, kind: "stmt" | "ok" | "error" | "commit" | "rollback" = "stmt", note = "") => {
    const item = document.createElement("li");
    item.className = kind;
    item.innerHTML = `<code></code>${note ? `<span class="note"></span>` : ""}`;
    item.querySelector("code")!.textContent = sql;
    if (note) item.querySelector(".note")!.textContent = note;
    log.append(item);
    log.scrollTop = log.scrollHeight;
    if (!prefersReducedMotion()) await wait(140);
  };

  const runTransaction = async () => {
    const current = customer();
    const payment = paymentSelect.value;
    const amount = total();
    const draft = products.map((product) => ({ ...product }));
    let draftBalance = current.balance;
    log.innerHTML = "";
    result.textContent = "";
    result.dataset.state = "";

    // Service-layer validation happens before the transaction starts.
    if (payment === "CTA_CTE" && current.id === null) {
      await addLog("-- VentaService.validar()", "error", es ? "La cuenta corriente requiere un cliente registrado." : "Customer accounts require a registered customer.");
      result.textContent = es ? "Venta rechazada antes de abrir la transacción." : "Sale rejected before opening the transaction.";
      result.dataset.state = "error";
      return;
    }

    const saleId = nextSaleId;
    try {
      await addLog("SET autocommit = 0;  -- c.setAutoCommit(false)");
      await addLog(`INSERT INTO ventas (usuario_id, cliente_id, forma_pago, total) VALUES (1, ${current.id ?? "NULL"}, '${payment}', ${amount});`, "ok", `venta_id = ${saleId}`);
      for (const line of cart) {
        const product = draft.find((item) => item.id === line.productId)!;
        const sql = `UPDATE productos SET stock_actual = stock_actual - ${line.quantity} WHERE id = ${product.id} AND stock_actual >= ${line.quantity};`;
        if (product.stock < line.quantity) {
          throw new SaleError(es ? `Stock insuficiente para ${product.name}: hay ${product.stock}, se piden ${line.quantity}.` : `Insufficient stock for ${product.name}: ${product.stock} available, ${line.quantity} requested.`, sql);
        }
        product.stock -= line.quantity;
        await addLog(sql, "ok", es ? "1 fila afectada" : "1 row affected");
        await addLog(`INSERT INTO detalle_ventas (venta_id, producto_id, cantidad, precio_unitario, subtotal) VALUES (${saleId}, ${product.id}, ${line.quantity}, ${product.price}, ${product.price * line.quantity});`);
      }
      if (payment === "CTA_CTE") {
        const sql = `INSERT INTO movimientos_cc (cliente_id, tipo, monto, detalle) VALUES (${current.id}, 'DEBE', ${amount}, 'Venta #${saleId}');`;
        if (draftBalance + amount > current.limit) {
          throw new SaleError(es ? `El saldo quedaría en ${money.format(draftBalance + amount)} y supera el límite de ${money.format(current.limit)}.` : `The balance would reach ${money.format(draftBalance + amount)}, above the ${money.format(current.limit)} limit.`, sql);
        }
        draftBalance += amount;
        await addLog(sql, "ok", `${es ? "saldo" : "balance"} = ${money.format(draftBalance)}`);
      }
      const audit = `INSERT INTO bitacora (usuario_id, accion, detalle) VALUES (1, 'VENTA_REGISTRADA', 'Venta #${saleId} total=${amount}');`;
      if (failToggle.checked) throw new SaleError("ERROR 1205 (HY000): Lock wait timeout exceeded; try restarting transaction", audit);
      await addLog(audit);
      await addLog("COMMIT;", "commit", es ? "Venta guardada" : "Sale saved");
      products = draft;
      current.balance = draftBalance;
      nextSaleId++;
      sales.push({ id: saleId, total: amount, payment, customer: current.name, status: "COMMIT" });
      cart = [];
      result.textContent = es ? `Venta #${saleId} confirmada por ${money.format(amount)}.` : `Sale #${saleId} confirmed for ${money.format(amount)}.`;
      result.dataset.state = "ok";
    } catch (failure) {
      const sqlError = failure instanceof SaleError ? failure : new SaleError(String(failure), "");
      if (sqlError.sql) await addLog(sqlError.sql, "error", sqlError.message);
      await addLog("ROLLBACK;  -- c.rollback()", "rollback", es ? "Stock, saldo y bitácora sin cambios" : "Stock, balance and audit log unchanged");
      sales.push({ id: saleId, total: amount, payment, customer: current.name, status: "ROLLBACK", reason: sqlError.message });
      result.textContent = es ? `Venta revertida: ${sqlError.message}` : `Sale rolled back: ${sqlError.message}`;
      result.dataset.state = "error";
    }
  };

  root.addEventListener("click", async (event) => {
    const target = event.target as HTMLElement;
    const add = target.closest<HTMLButtonElement>("[data-add]");
    const remove = target.closest<HTMLButtonElement>("[data-remove]");
    if (add && !busy) {
      const id = Number(add.dataset.add);
      const input = add.parentElement!.querySelector("input")!;
      const quantity = Math.floor(input.valueAsNumber);
      if (!Number.isFinite(quantity) || quantity < 1) {
        input.value = "1";
        return;
      }
      const line = cart.find((item) => item.productId === id);
      if (line) line.quantity += quantity;
      else cart.push({ productId: id, quantity });
      renderCart();
    }
    if (remove && !busy) {
      cart = cart.filter((line) => line.productId !== Number(remove.dataset.remove));
      renderCart();
    }
  });

  customerSelect.addEventListener("change", renderAccount);

  confirm.addEventListener("click", async () => {
    if (busy || !cart.length) return;
    busy = true;
    root.setAttribute("aria-busy", "true");
    renderCart();
    await runTransaction();
    busy = false;
    root.removeAttribute("aria-busy");
    render();
  });

  root.querySelector<HTMLButtonElement>("[data-reset]")?.addEventListener("click", () => {
    if (busy) return;
    products = initialProducts();
    customers = initialCustomers();
    cart = [];
    sales = [];
    nextSaleId = 1043;
    customerSelect.value = "0";
    paymentSelect.value = "EFECTIVO";
    failToggle.checked = false;
    log.innerHTML = "";
    result.textContent = es ? "Datos restaurados." : "Data restored.";
    result.dataset.state = "";
    render();
  });

  render();
}
