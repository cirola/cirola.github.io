// In-browser model of cirola/tienda-api. It mirrors the repository's rules:
// public reads, require_admin on writes (401 without token, 403 without the
// admin role), Pydantic-style 422 validation and the shared error body
// {"error": {"code", "message"}}. Messages are kept in Spanish, as in the API.

import { highlightJson, isSpanish } from "./json";

type Role = "anonymous" | "customer" | "admin";
type Endpoint = "list" | "search" | "detail" | "create" | "delete";

interface Category { id: number; name: string }
interface Product {
  id: number;
  name: string;
  description: string | null;
  price: number;
  stock: number;
  category_id: number;
  created_at: string;
}

interface ApiResponse { status: number; body: unknown; headers?: Record<string, string> }

const categories: Category[] = [
  { id: 1, name: "Periféricos" },
  { id: 2, name: "Audio" },
  { id: 3, name: "Monitores" },
];

const seed = (): Product[] => [
  ["Teclado mecánico", 25, 40, 1],
  ["Mouse inalámbrico", 18, 75, 1],
  ["Webcam Full HD", 42, 22, 1],
  ["Auriculares con micrófono", 55, 30, 2],
  ["Parlante Bluetooth", 36, 18, 2],
  ["Micrófono USB", 79, 9, 2],
  ["Monitor 24\" IPS", 149, 12, 3],
  ["Monitor 27\" QHD", 289, 6, 3],
  ["Soporte para monitor", 32, 25, 3],
].map(([name, price, stock, category_id], index) => ({
  id: index + 1,
  name: name as string,
  description: null,
  price: price as number,
  stock: stock as number,
  category_id: category_id as number,
  created_at: new Date(Date.UTC(2026, 5, 1 + index, 12)).toISOString(),
}));

let products = seed();
let nextId = products.length + 1;

const error = (status: number, message: string, extra: Record<string, unknown> = {}): ApiResponse => ({
  status,
  body: { error: { code: status, message, ...extra } },
});

const validation = (details: { loc: (string | number)[]; msg: string; type: string }[]) =>
  error(422, "Error de validación en los datos enviados", { details });

const out = (product: Product) => ({
  ...product,
  category: categories.find((category) => category.id === product.category_id),
});

function authorize(role: Role): ApiResponse | null {
  if (role === "anonymous") {
    return { ...error(401, "No se pudieron validar las credenciales"), headers: { "WWW-Authenticate": "Bearer" } };
  }
  if (role !== "admin") return error(403, "Se requieren permisos de administrador");
  return null;
}

type Detail = { loc: (string | number)[]; msg: string; type: string };

function intParam(params: URLSearchParams, name: string, fallback: number | null, rules: { ge?: number; gt?: number; le?: number }, details: Detail[]) {
  const raw = params.get(name);
  if (raw === null || raw === "") return fallback;
  const value = Number(raw);
  if (!Number.isInteger(value)) {
    details.push({ loc: ["query", name], msg: "Input should be a valid integer", type: "int_parsing" });
    return fallback;
  }
  if (rules.ge !== undefined && value < rules.ge) details.push({ loc: ["query", name], msg: `Input should be greater than or equal to ${rules.ge}`, type: "greater_than_equal" });
  if (rules.gt !== undefined && value <= rules.gt) details.push({ loc: ["query", name], msg: `Input should be greater than ${rules.gt}`, type: "greater_than" });
  if (rules.le !== undefined && value > rules.le) details.push({ loc: ["query", name], msg: `Input should be less than or equal to ${rules.le}`, type: "less_than_equal" });
  return value;
}

function numberParam(params: URLSearchParams, name: string, details: Detail[]) {
  const raw = params.get(name);
  if (raw === null || raw === "") return null;
  const value = Number(raw);
  if (!Number.isFinite(value)) {
    details.push({ loc: ["query", name], msg: "Input should be a valid number", type: "float_parsing" });
    return null;
  }
  if (value < 0) details.push({ loc: ["query", name], msg: "Input should be greater than or equal to 0", type: "greater_than_equal" });
  return value;
}

function listProducts(params: URLSearchParams): ApiResponse {
  const details: Detail[] = [];
  const page = intParam(params, "page", 1, { ge: 1 }, details)!;
  const perPage = intParam(params, "per_page", 20, { ge: 1, le: 100 }, details)!;
  const categoryId = intParam(params, "category_id", null, { gt: 0 }, details);
  const minPrice = numberParam(params, "min_price", details);
  const maxPrice = numberParam(params, "max_price", details);
  const sortBy = params.get("sort_by") || "created_at";
  const order = params.get("order") || "desc";
  if (!/^(name|price|stock|created_at)$/.test(sortBy)) details.push({ loc: ["query", "sort_by"], msg: "String should match pattern '^(name|price|stock|created_at)$'", type: "string_pattern_mismatch" });
  if (!/^(asc|desc)$/.test(order)) details.push({ loc: ["query", "order"], msg: "String should match pattern '^(asc|desc)$'", type: "string_pattern_mismatch" });
  if (details.length) return validation(details);

  const filtered = products
    .filter((product) => categoryId === null || product.category_id === categoryId)
    .filter((product) => minPrice === null || product.price >= minPrice)
    .filter((product) => maxPrice === null || product.price <= maxPrice)
    .sort((a, b) => {
      const key = sortBy as keyof Product;
      const left = a[key] ?? "";
      const right = b[key] ?? "";
      const result = typeof left === "number" && typeof right === "number" ? left - right : String(left).localeCompare(String(right), "es");
      return order === "asc" ? result : -result;
    });
  const items = filtered.slice((page - 1) * perPage, page * perPage).map(out);
  return { status: 200, body: { items, total: filtered.length, page, per_page: perPage, pages: Math.ceil(filtered.length / perPage) } };
}

function searchProducts(params: URLSearchParams): ApiResponse {
  const q = params.get("q") ?? "";
  if (!q) return validation([{ loc: ["query", "q"], msg: q === "" && params.has("q") ? "String should have at least 1 character" : "Field required", type: q === "" && params.has("q") ? "string_too_short" : "missing" }]);
  const needle = q.toLocaleLowerCase("es");
  return { status: 200, body: products.filter((product) => product.name.toLocaleLowerCase("es").includes(needle)).map(out) };
}

function findProduct(rawId: string): Product | ApiResponse {
  const id = Number(rawId);
  if (!Number.isInteger(id)) return validation([{ loc: ["path", "product_id"], msg: "Input should be a valid integer", type: "int_parsing" }]);
  return products.find((product) => product.id === id) ?? error(404, "Producto no encontrado");
}

function createProduct(rawBody: string): ApiResponse {
  let body: Record<string, unknown>;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return validation([{ loc: ["body"], msg: "JSON decode error", type: "json_invalid" }]);
  }
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return validation([{ loc: ["body"], msg: "Input should be a valid dictionary", type: "model_type" }]);
  }
  const details: Detail[] = [];
  const { name, description = null, price, stock = 0, category_id } = body;
  if (name === undefined) details.push({ loc: ["body", "name"], msg: "Field required", type: "missing" });
  else if (typeof name !== "string") details.push({ loc: ["body", "name"], msg: "Input should be a valid string", type: "string_type" });
  else if (name.length < 1) details.push({ loc: ["body", "name"], msg: "String should have at least 1 character", type: "string_too_short" });
  else if (name.length > 255) details.push({ loc: ["body", "name"], msg: "String should have at most 255 characters", type: "string_too_long" });
  if (description !== null && typeof description !== "string") details.push({ loc: ["body", "description"], msg: "Input should be a valid string", type: "string_type" });
  if (price === undefined) details.push({ loc: ["body", "price"], msg: "Field required", type: "missing" });
  else if (typeof price !== "number") details.push({ loc: ["body", "price"], msg: "Input should be a valid number", type: "float_type" });
  else if (price <= 0) details.push({ loc: ["body", "price"], msg: "Input should be greater than 0", type: "greater_than" });
  if (typeof stock !== "number" || !Number.isInteger(stock)) details.push({ loc: ["body", "stock"], msg: "Input should be a valid integer", type: "int_type" });
  else if (stock < 0) details.push({ loc: ["body", "stock"], msg: "Input should be greater than or equal to 0", type: "greater_than_equal" });
  if (category_id === undefined) details.push({ loc: ["body", "category_id"], msg: "Field required", type: "missing" });
  else if (typeof category_id !== "number" || !Number.isInteger(category_id)) details.push({ loc: ["body", "category_id"], msg: "Input should be a valid integer", type: "int_type" });
  else if (category_id <= 0) details.push({ loc: ["body", "category_id"], msg: "Input should be greater than 0", type: "greater_than" });
  if (details.length) return validation(details);
  if (!categories.some((category) => category.id === category_id)) return error(404, "Categoría no encontrada");
  const product: Product = {
    id: nextId++,
    name: name as string,
    description: description as string | null,
    price: price as number,
    stock: stock as number,
    category_id: category_id as number,
    created_at: new Date().toISOString(),
  };
  products.push(product);
  return { status: 201, body: out(product) };
}

/** Order mirrors FastAPI: auth dependencies resolve before body validation. */
export function handle(role: Role, endpoint: Endpoint, params: URLSearchParams, id: string, body: string): ApiResponse {
  switch (endpoint) {
    case "list":
      return listProducts(params);
    case "search":
      return searchProducts(params);
    case "detail": {
      const found = findProduct(id);
      return "status" in found ? found : { status: 200, body: out(found) };
    }
    case "create":
      return authorize(role) ?? createProduct(body);
    case "delete": {
      const denied = authorize(role);
      if (denied) return denied;
      const found = findProduct(id);
      if ("status" in found) return found;
      products = products.filter((product) => product.id !== found.id);
      return { status: 204, body: null };
    }
  }
}

const reasons: Record<number, string> = {
  200: "OK", 201: "Created", 204: "No Content", 401: "Unauthorized", 403: "Forbidden", 404: "Not Found", 422: "Unprocessable Entity",
};

const methods: Record<Endpoint, string> = { list: "GET", search: "GET", detail: "GET", create: "POST", delete: "DELETE" };

const presets: Record<string, { role: Role; endpoint: Endpoint; fields?: Record<string, string> }> = {
  filter: { role: "anonymous", endpoint: "list", fields: { category_id: "", min_price: "30", max_price: "", sort_by: "price", order: "asc", page: "1", per_page: "5" } },
  unauthenticated: { role: "anonymous", endpoint: "create", fields: { body: JSON.stringify({ name: "Hub USB-C", price: 29.9, stock: 15, category_id: 1 }, null, 2) } },
  forbidden: { role: "customer", endpoint: "create", fields: { body: JSON.stringify({ name: "Hub USB-C", price: 29.9, stock: 15, category_id: 1 }, null, 2) } },
  invalid: { role: "admin", endpoint: "create", fields: { body: JSON.stringify({ name: "", price: -10, category_id: 1 }, null, 2) } },
  created: { role: "admin", endpoint: "create", fields: { body: JSON.stringify({ name: "Hub USB-C", price: 29.9, stock: 15, category_id: 1 }, null, 2) } },
};

export function mountApiConsole(rootElement: HTMLElement) {
  const es = isSpanish();
  const form = rootElement.querySelector<HTMLFormElement>("form")!;
  const curl = rootElement.querySelector<HTMLElement>("[data-curl]")!;
  const statusEl = rootElement.querySelector<HTMLElement>("[data-status]")!;
  const timing = rootElement.querySelector<HTMLElement>("[data-timing]")!;
  const bodyEl = rootElement.querySelector<HTMLElement>("[data-body]")!;
  const headersEl = rootElement.querySelector<HTMLElement>("[data-headers]")!;
  const live = rootElement.querySelector<HTMLElement>("[data-live]")!;
  const field = (name: string) => form.elements.namedItem(name) as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

  const current = () => ({
    role: (form.querySelector<HTMLInputElement>("input[name=role]:checked")?.value ?? "anonymous") as Role,
    endpoint: field("endpoint").value as Endpoint,
  });

  const queryFor = (endpoint: Endpoint) => {
    const params = new URLSearchParams();
    const names = endpoint === "list" ? ["page", "per_page", "category_id", "min_price", "max_price", "sort_by", "order"] : endpoint === "search" ? ["q"] : [];
    for (const name of names) {
      const value = field(name).value.trim();
      if (value !== "" || name === "q") params.set(name, value);
    }
    return params;
  };

  const pathFor = (endpoint: Endpoint, params: URLSearchParams) => {
    const id = field("product_id").value.trim();
    const base = endpoint === "search" ? "/api/products/search" : endpoint === "detail" || endpoint === "delete" ? `/api/products/${id}` : "/api/products";
    const query = params.toString();
    return query ? `${base}?${query}` : base;
  };

  const syncVisibility = () => {
    const { role, endpoint } = current();
    rootElement.querySelectorAll<HTMLElement>("[data-for]").forEach((group) => {
      const visible = group.dataset.for!.split(" ").includes(endpoint);
      group.hidden = !visible;
      group.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>("input, select, textarea").forEach((input) => (input.disabled = !visible));
    });
    const params = queryFor(endpoint);
    const token = role === "anonymous" ? "" : ` \\\n  -H "Authorization: Bearer <${role === "admin" ? "admin" : "customer"}_jwt>"`;
    const data = endpoint === "create" ? ` \\\n  -H "Content-Type: application/json" \\\n  -d '${field("body").value.replace(/\s+/g, " ").trim()}'` : "";
    curl.textContent = `curl -X ${methods[endpoint]} "http://localhost:8000${pathFor(endpoint, params)}"${token}${data}`;
  };

  const render = (response: ApiResponse) => {
    const family = Math.floor(response.status / 100);
    statusEl.textContent = `HTTP ${response.status} ${reasons[response.status] ?? ""}`;
    statusEl.dataset.family = String(family);
    timing.textContent = `${(4 + Math.random() * 14).toFixed(1)} ms`;
    const headers = { "content-type": response.status === 204 ? undefined : "application/json", ...response.headers };
    headersEl.textContent = Object.entries(headers).filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join("\n");
    bodyEl.innerHTML = response.status === 204 ? `<span class="tok-comment">${es ? "// sin cuerpo" : "// no body"}</span>` : highlightJson(response.body);
    live.textContent = `${es ? "Respuesta" : "Response"}: ${response.status} ${reasons[response.status] ?? ""}`;
    rootElement.querySelector(".response")?.classList.remove("flash");
    void (rootElement.querySelector(".response") as HTMLElement | null)?.offsetWidth;
    rootElement.querySelector(".response")?.classList.add("flash");
  };

  form.addEventListener("input", syncVisibility);
  form.addEventListener("change", syncVisibility);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const { role, endpoint } = current();
    render(handle(role, endpoint, queryFor(endpoint), field("product_id").value.trim(), field("body").value));
  });

  rootElement.querySelectorAll<HTMLButtonElement>("[data-preset]").forEach((button) => {
    button.addEventListener("click", () => {
      const preset = presets[button.dataset.preset!];
      form.querySelector<HTMLInputElement>(`input[name=role][value=${preset.role}]`)!.checked = true;
      field("endpoint").value = preset.endpoint;
      for (const [name, value] of Object.entries(preset.fields ?? {})) field(name).value = value;
      syncVisibility();
      form.requestSubmit();
    });
  });

  rootElement.querySelector<HTMLButtonElement>("[data-reset]")?.addEventListener("click", () => {
    products = seed();
    nextId = products.length + 1;
    form.reset();
    syncVisibility();
    statusEl.textContent = es ? "Esperando petición" : "Waiting for a request";
    statusEl.dataset.family = "0";
    timing.textContent = "";
    headersEl.textContent = "";
    bodyEl.innerHTML = `<span class="tok-comment">${es ? "// Base de datos restaurada: 9 productos, 3 categorías" : "// Database restored: 9 products, 3 categories"}</span>`;
    live.textContent = es ? "Base de datos restaurada" : "Database restored";
  });

  syncVisibility();
}
