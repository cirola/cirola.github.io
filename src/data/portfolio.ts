export const languages = ["es", "en"] as const;
export type Language = (typeof languages)[number];
export type Bilingual = Record<Language, string>;

export const profile = {
  name: "Ciro Urrustarazú",
  initials: "CU",
  location: "Buenos Aires, Argentina",
  email: "cirourrus25@live.com",
  github: "https://github.com/cirola",
  linkedin: "https://www.linkedin.com/in/cirourrustarazu/",
  role: { es: "Desarrollador Backend / Full-Stack", en: "Backend / Full-Stack Developer" },
  availability: { es: "Disponible para proyectos freelance", en: "Available for freelance work" },
  /** The thread that ties projects, services and résumé together. */
  thesis: {
    es: "Construyo software donde los datos tienen que ser correctos.",
    en: "I build software where the data has to be right.",
  },
  intro: {
    es: "APIs y aplicaciones web para procesos de negocio: quién puede modificar cada dato, qué pasa cuando una operación falla y cómo se demuestra lo que ocurrió.",
    en: "APIs and web applications for business workflows: who can change each record, what happens when an operation fails, and how to prove what happened.",
  },
  cv: { es: "/ciro-urrustarazu-cv-es.pdf", en: "/ciro-urrustarazu-cv-en.pdf" } as Bilingual,
};

export interface Experience {
  organization: string;
  title: Bilingual;
  start: string;
  end: string;
  summary: Bilingual;
  highlights: Bilingual[];
  stack: string[];
}

export const experience: Experience[] = [
  {
    organization: "Distrinando S.A.",
    title: { es: "Analista de middleware", en: "Middleware Analyst" },
    start: "2022-02",
    end: "2023-04",
    summary: {
      es: "Integraciones y sistemas de negocio en producción.",
      en: "Integrations and business systems in production.",
    },
    highlights: [
      {
        es: "Investigué incidentes en integraciones entre sistemas de negocio, revisando logs, servicios y conectividad hasta aislar la causa.",
        en: "Investigated incidents in integrations between business systems, working through logs, services, and connectivity to isolate the root cause.",
      },
      {
        es: "Di soporte a sistemas e infraestructura en operación, coordinando con usuarios y equipos técnicos.",
        en: "Supported live systems and infrastructure, coordinating with users and technical teams.",
      },
      {
        es: "Documenté soluciones y procedimientos para que los problemas recurrentes se resolvieran más rápido.",
        en: "Documented fixes and procedures so recurring issues could be resolved faster.",
      },
    ],
    stack: ["Middleware", "Troubleshooting", "Networking"],
  },
  {
    organization: "Coderhouse",
    title: { es: "Tutor de programación · React", en: "Programming Tutor · React" },
    start: "2022-02",
    end: "2023-04",
    summary: {
      es: "Revisión de código y acompañamiento técnico.",
      en: "Code review and technical mentoring.",
    },
    highlights: [
      {
        es: "Acompañé a estudiantes en proyectos React: componentes, hooks, manejo de estado y routing.",
        en: "Guided students through React projects: components, hooks, state management, and routing.",
      },
      {
        es: "Revisé código y entregas con devoluciones concretas sobre estructura, legibilidad y buenas prácticas.",
        en: "Reviewed code and assignments with concrete feedback on structure, readability, and good practices.",
      },
      {
        es: "Ayudé a depurar errores y a explicar conceptos técnicos con claridad.",
        en: "Helped debug issues and explained technical concepts clearly.",
      },
    ],
    stack: ["React", "JavaScript", "Git"],
  },
];

export const education = [
  {
    title: { es: "Licenciatura en Informática", en: "B.Sc. in Computer Science" },
    institution: "Universidad Siglo 21",
    status: { es: "Tramo final", en: "Final stage" },
  },
  {
    title: { es: "Técnico Universitario en Programación", en: "University Technician in Programming" },
    institution: "Universidad Siglo 21",
    status: { es: "Título obtenido", en: "Completed" },
  },
  {
    title: { es: "Programación Backend", en: "Backend Programming" },
    institution: "Coderhouse",
    status: { es: "Curso completado", en: "Completed course" },
  },
  {
    title: { es: "Getting Started with Cisco Packet Tracer", en: "Getting Started with Cisco Packet Tracer" },
    institution: "Cisco Networking Academy",
    status: { es: "Certificado", en: "Certificate" },
  },
];

export const skills = [
  { label: { es: "Backend y datos", en: "Backend and data" }, tools: ["Python", "FastAPI", "SQLAlchemy", "Java", "SQL", "MySQL"] },
  { label: { es: "Frontend", en: "Frontend" }, tools: ["TypeScript", "React", "Next.js", "Astro"] },
  { label: { es: "Calidad y entrega", en: "Quality and delivery" }, tools: ["pytest", "Playwright", "Git", "GitHub Actions", "Docker", "Linux"] },
  { label: { es: "Web3", en: "Web3" }, tools: ["Solidity", "Hardhat", "Chainlink"] },
];

export const languageSkills: Bilingual = { es: "Español nativo · Inglés B1", en: "Native Spanish · English B1" };

export const services = [
  {
    code: "api",
    title: { es: "APIs y backends", en: "APIs and backends" },
    text: {
      es: "Endpoints documentados, autenticación con roles, validación y errores consistentes, con pruebas automatizadas.",
      en: "Documented endpoints, role-based authentication, validation and consistent errors, backed by automated tests.",
    },
    proof: "tienda-api",
  },
  {
    code: "app",
    title: { es: "Sistemas de gestión", en: "Business management systems" },
    text: {
      es: "Inventario, ventas y cuentas de clientes con reglas de negocio claras y operaciones que no dejan datos a medias.",
      en: "Inventory, sales and customer accounts with clear business rules and operations that never leave data half-written.",
    },
    proof: "sigiv-ferreteria",
  },
  {
    code: "ops",
    title: { es: "Automatización e integraciones", en: "Automation and integrations" },
    text: {
      es: "Scripts y herramientas que conectan sistemas o eliminan tareas manuales, con modo de prueba antes de tocar datos reales.",
      en: "Scripts and tools that connect systems or remove manual work, with a dry-run mode before touching real data.",
    },
    proof: "file-organizer",
  },
];

export interface Project {
  id: string;
  name: string;
  /** Which question of the thesis this project answers. */
  principle: Bilingual;
  question: Bilingual;
  area: Bilingual;
  summary: Bilingual;
  problem: Bilingual;
  decision: Bilingual;
  status: Bilingual;
  demoTitle: Bilingual;
  demoIntro: Bilingual;
  evidence: { label: Bilingual; path: string; revision: string };
  readme: Language;
  metrics: { value: string; label: Bilingual }[];
  stack: string[];
  flow: Bilingual[];
}

export const projects: Project[] = [
  {
    id: "tienda-api",
    name: "Tienda API",
    principle: { es: "Control de acceso", en: "Access control" },
    question: { es: "¿Quién puede modificar los datos?", en: "Who can change the data?" },
    area: { es: "Backend · API REST", en: "Backend · REST API" },
    summary: {
      es: "API de catálogo con JWT, roles, filtros y paginación. Lectura pública, escritura solo para administradores.",
      en: "Catalog API with JWT, roles, filters and pagination. Public reads, admin-only writes.",
    },
    problem: {
      es: "Un catálogo tiene que responder consultas públicas sin exponer las operaciones que modifican productos y categorías. Además, el cliente necesita errores predecibles para mostrar mensajes útiles.",
      en: "A catalog has to answer public queries without exposing the operations that change products and categories. Clients also need predictable errors to show useful messages.",
    },
    decision: {
      es: "La validación y los permisos viven en la capa HTTP: el router aplica la dependencia require_admin a cada escritura y delega las reglas de negocio a servicios con SQLAlchemy. Los handlers traducen cada error al formato común {\"error\": {\"code\", \"message\"}}.",
      en: "Validation and access control live in the HTTP layer: the router applies the require_admin dependency to every write and delegates business rules to SQLAlchemy-backed services. Handlers translate every error into the shared {\"error\": {\"code\", \"message\"}} shape.",
    },
    status: {
      es: "El repositorio documenta cómo levantar la API y abrir Swagger en local. Incluye pruebas de autenticación, permisos, validación y paginación.",
      en: "The repository documents how to run the API and open Swagger locally. It includes tests for authentication, permissions, validation, and pagination.",
    },
    demoTitle: { es: "Consola de la API", en: "API console" },
    demoIntro: {
      es: "Elegí un rol y un endpoint y enviá la petición. La simulación aplica las mismas reglas que el repositorio: lectura pública, 401 sin token, 403 sin rol admin y 422 cuando los datos no validan.",
      en: "Pick a role and an endpoint, then send the request. The simulation applies the same rules as the repository: public reads, 401 without a token, 403 without the admin role, and 422 when data fails validation.",
    },
    evidence: { label: { es: "Pruebas del catálogo", en: "Catalog tests" }, path: "tests/test_products.py", revision: "0baeac7f0c404a0ecdc9fa59b765afb088bf2d64" },
    readme: "es",
    metrics: [
      { value: "33", label: { es: "pruebas con pytest", en: "pytest tests" } },
      { value: "3", label: { es: "roles: anónimo, cliente, admin", en: "roles: anonymous, customer, admin" } },
      { value: "7", label: { es: "códigos HTTP en la demo", en: "HTTP status codes in the demo" } },
    ],
    stack: ["Python", "FastAPI", "SQLAlchemy", "JWT", "pytest"],
    flow: [
      { es: "Request + JWT", en: "Request + JWT" },
      { es: "require_admin", en: "require_admin" },
      { es: "Servicio de producto", en: "Product service" },
      { es: "SQLite", en: "SQLite" },
    ],
  },
  {
    id: "sigiv-ferreteria",
    name: "SIGIV Ferretería",
    principle: { es: "Consistencia", en: "Consistency" },
    question: { es: "¿Qué pasa cuando algo falla?", en: "What happens when something fails?" },
    area: { es: "Java · Inventario y ventas", en: "Java · Inventory and sales" },
    summary: {
      es: "Sistema de escritorio para ventas, stock y cuentas corrientes. Cada venta es una transacción: se guarda completa o no se guarda.",
      en: "Desktop system for sales, stock and customer accounts. Every sale is a transaction: it is saved entirely or not at all.",
    },
    problem: {
      es: "Una venta toca varias tablas: la venta, su detalle, el stock de cada producto, la cuenta del cliente y la bitácora. Si una de esas escrituras falla, las demás no pueden quedar aplicadas.",
      en: "A sale touches several tables: the sale, its line items, each product's stock, the customer account and the audit log. If one of those writes fails, the others cannot remain applied.",
    },
    decision: {
      es: "Arquitectura en capas: Swing para la interfaz, servicios para las reglas y DAOs para persistencia. VentaDAO desactiva el autocommit, descuenta stock con UPDATE … WHERE stock_actual >= ? y hace rollback ante cualquier error.",
      en: "Layered architecture: Swing for the UI, services for business rules, and DAOs for persistence. VentaDAO disables autocommit, decrements stock with UPDATE … WHERE stock_actual >= ? and rolls back on any error.",
    },
    status: {
      es: "Prototipo del Seminario de Práctica Informática (Universidad Siglo 21). El código incluye el esquema MySQL y datos de prueba para ejecutarlo en local.",
      en: "Prototype for the Seminario de Práctica Informática course (Universidad Siglo 21). The source includes the MySQL schema and sample data for local setup.",
    },
    demoTitle: { es: "Punto de venta", en: "Point of sale" },
    demoIntro: {
      es: "Armá una venta y confirmala. El log muestra cada sentencia de la transacción. Probá vender más stock del disponible, superar el límite de la cuenta corriente o simular una falla de la base: en todos los casos se hace rollback y nada cambia.",
      en: "Build a sale and confirm it. The log shows every statement in the transaction. Try selling more than the available stock, exceeding the customer's credit limit or simulating a database failure: every case rolls back and nothing changes.",
    },
    evidence: { label: { es: "Implementación de VentaDAO", en: "VentaDAO implementation" }, path: "src/main/java/com/sigiv/dao/VentaDAO.java", revision: "HEAD" },
    readme: "es",
    metrics: [
      { value: "5", label: { es: "tablas en una transacción", en: "tables in one transaction" } },
      { value: "3", label: { es: "capas: UI, servicio, DAO", en: "layers: UI, service, DAO" } },
      { value: "0", label: { es: "ventas a medias", en: "half-written sales" } },
    ],
    stack: ["Java", "Swing", "Maven", "MySQL", "JDBC"],
    flow: [
      { es: "Swing", en: "Swing" },
      { es: "VentaService", en: "VentaService" },
      { es: "VentaDAO · BEGIN", en: "VentaDAO · BEGIN" },
      { es: "COMMIT / ROLLBACK", en: "COMMIT / ROLLBACK" },
    ],
  },
  {
    id: "proof-of-call",
    name: "Proof of Call",
    principle: { es: "Verificabilidad", en: "Verifiability" },
    question: { es: "¿Cómo se demuestra lo que pasó?", en: "How do you prove what happened?" },
    area: { es: "Solidity · React", en: "Solidity · React" },
    summary: {
      es: "Registro de predicciones con commit-reveal. El historial incluye las que no se revelan, así no se pueden ocultar los errores.",
      en: "Commit-reveal prediction registry. The record includes predictions that are never revealed, so misses cannot be hidden.",
    },
    problem: {
      es: "Si un historial de predicciones muestra solo los aciertos, es imposible evaluar su fiabilidad. Hace falta comprometerse antes del resultado y que no revelar también cuente.",
      en: "A track record that only shows the hits cannot be evaluated. Predictions must be committed before the outcome, and not revealing has to count too.",
    },
    decision: {
      es: "El contrato guarda solo el hash keccak256 de la predicción. Al revelar recalcula el hash y revierte con CommitmentMismatch si no coincide. Un resolver separado lee el precio de Chainlink en la fecha límite. Si la ventana de revelado vence, la predicción pasa a Forfeited.",
      en: "The contract stores only the keccak256 hash of the prediction. On reveal it recomputes the hash and reverts with CommitmentMismatch if it differs. A separate resolver reads the Chainlink price at the deadline. If the reveal window closes, the call becomes Forfeited.",
    },
    status: {
      es: "El repositorio documenta una demo local con Hardhat, React y un oráculo simulado, además de pruebas de fuzzing sobre el compromiso.",
      en: "The repository documents a local demo with Hardhat, React and a mocked oracle, plus fuzz tests on the commitment.",
    },
    demoTitle: { es: "Registro commit-reveal", en: "Commit-reveal registry" },
    demoIntro: {
      es: "Comprometé una predicción: se publica solo su hash. Después revelala; si cambiás algún dato, la verificación falla. También podés dejar vencer la ventana y ver cómo cuenta en el historial.",
      en: "Commit a prediction: only its hash is published. Then reveal it; change any field and verification fails. You can also let the window close and see how it counts in the record.",
    },
    evidence: { label: { es: "Arquitectura del proyecto", en: "Project architecture" }, path: "docs/architecture.md", revision: "HEAD" },
    readme: "en",
    metrics: [
      { value: "4", label: { es: "estados de una predicción", en: "prediction states" } },
      { value: "1", label: { es: "hash publicado antes del resultado", en: "hash published before the outcome" } },
      { value: "100%", label: { es: "de las predicciones en el historial", en: "of predictions in the record" } },
    ],
    stack: ["Solidity", "Hardhat", "React", "wagmi", "Chainlink"],
    flow: [
      { es: "Commit · hash", en: "Commit · hash" },
      { es: "Fecha límite", en: "Deadline" },
      { es: "Reveal · verificación", en: "Reveal · verify" },
      { es: "Resolución · oráculo", en: "Settle · oracle" },
    ],
  },
];

export const otherProjects = [
  {
    id: "todo-app",
    name: "Mis Tareas",
    stack: ["Next.js", "TypeScript", "Prisma", "NextAuth"],
    text: {
      es: "Gestor de tareas con autenticación, CRUD, filtros y panel protegido.",
      en: "Task manager with authentication, CRUD, filters and a protected dashboard.",
    },
  },
  {
    id: "file-organizer",
    name: "File Organizer",
    stack: ["Python", "Typer", "Rich"],
    text: {
      es: "CLI que ordena carpetas por tipo, detecta duplicados por hash y ofrece modo de simulación.",
      en: "CLI that sorts folders by file type, detects duplicates by hash and offers a dry-run mode.",
    },
  },
  {
    id: "active-brain",
    name: "Active Brain",
    stack: ["Next.js", "Obsidian", "Telegram", "Claude"],
    text: {
      es: "Segundo cerebro: notas en Obsidian, razonamiento con IA, Telegram como interfaz y dashboard web.",
      en: "Second brain: Obsidian notes, AI reasoning, Telegram as the interface and a web dashboard.",
    },
  },
];

export const route = (language: Language, path = "") =>
  `/${language === "en" ? "en/" : ""}${path ? `${path}/` : ""}`;

export const projectPath = (id: string) => `proyectos/${id}`;

export const repoUrl = (id: string) => `${profile.github}/${id}`;

const months: Record<Language, string[]> = {
  es: ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"],
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
};

export const formatMonth = (value: string, language: Language) => {
  const [year, month] = value.split("-").map(Number);
  return `${months[language][month - 1]} ${year}`;
};

export const period = (entry: Pick<Experience, "start" | "end">, language: Language) =>
  `${formatMonth(entry.start, language)} – ${formatMonth(entry.end, language)}`;
