export const languages = ["es", "en"] as const;
export type Language = (typeof languages)[number];
export type Bilingual = Record<Language, string>;
export const profile = {
  name: "Ciro Urrustarazú",
  location: "Buenos Aires, Argentina",
  github: "https://github.com/cirola",
  linkedin: "https://www.linkedin.com/in/cirourrustarazu/",
  role: { es: "Desarrollador Backend / Full-Stack", en: "Backend / Full-Stack Developer" },
  intro: {
    es: "Desarrollo APIs y aplicaciones web para procesos de negocio, con foco en datos, reglas claras y código mantenible.",
    en: "I build APIs and web applications for business workflows, with a focus on data, clear business rules, and maintainable code.",
  },
};

export const experience = [
  {
    organization: "Coderhouse",
    title: { es: "Tutoría de programación y React", en: "Programming and React tutoring" },
    text: {
      es: "Acompañamiento de proyectos prácticos y revisión de código. Tutoría sobre componentes, hooks, estado y navegación.",
      en: "Supported hands-on projects and reviewed code. Tutored students on components, hooks, state, and routing.",
    },
  },
  {
    organization: "Distrinando S.A.",
    title: { es: "Middleware y soporte de sistemas", en: "Middleware and IT systems support" },
    text: {
      es: "Diagnóstico de incidentes, resolución de problemas de conectividad y soporte de infraestructura.",
      en: "Diagnosed incidents, troubleshot connectivity, and provided infrastructure support.",
    },
  },
];

export const skills = [
  { label: { es: "Backend y datos", en: "Backend and data" }, tools: "Python · FastAPI · Java · SQL" },
  { label: { es: "Frontend", en: "Frontend" }, tools: "React · TypeScript · JavaScript · Next.js" },
  { label: { es: "Herramientas", en: "Tools" }, tools: "Git · GitHub · Docker · Linux · pytest" },
];

export interface Project {
  id: string;
  name: string;
  area: Bilingual;
  summary: Bilingual;
  problem: Bilingual;
  decision: Bilingual;
  status: Bilingual;
  evidence: { label: Bilingual; path: string };
  stack: string[];
  flow: string[];
}

export const projects: Project[] = [
  {
    id: "tienda-api",
    name: "Tienda API",
    area: { es: "Backend · API REST", en: "Backend · REST API" },
    summary: {
      es: "API de catálogo con búsqueda, filtros, paginación y operaciones de escritura protegidas por roles.",
      en: "A catalog API with search, filters, pagination, and role-based write access.",
    },
    problem: {
      es: "Un catálogo necesita responder consultas públicas sin exponer las operaciones que modifican productos y categorías. La API separa ambos flujos y ofrece un formato de error común.",
      en: "A catalog needs to serve public queries while protecting operations that change products and categories. The API separates both flows and uses a consistent error format.",
    },
    decision: {
      es: "La validación y los permisos viven en la capa HTTP. El router aplica la dependencia de administrador a las operaciones de escritura y delega las reglas de negocio a servicios que trabajan con SQLAlchemy.",
      en: "Validation and access control live in the HTTP layer. The router applies the admin dependency to write operations and delegates business rules to services backed by SQLAlchemy.",
    },
    status: {
      es: "El repositorio incluye los pasos para ejecutar la API y abrir Swagger en local, además de pruebas de permisos y validación.",
      en: "The repository documents how to run the API and open Swagger locally, and includes permissions and validation tests.",
    },
    evidence: { label: { es: "Pruebas del catálogo", en: "Catalog tests" }, path: "tests/test_products.py" },
    stack: ["Python", "FastAPI", "SQLAlchemy", "pytest"],
    flow: ["FastAPI", "Product service", "SQLite"],
  },
  {
    id: "sigiv-ferreteria",
    name: "SIGIV Ferretería",
    area: { es: "Java · Inventario y ventas", en: "Java · Inventory and sales" },
    summary: {
      es: "Prototipo académico de escritorio para registrar ventas, gestionar stock y consultar cuentas corrientes.",
      en: "An academic desktop prototype for recording sales, managing stock, and tracking customer accounts.",
    },
    problem: {
      es: "Una venta afecta el inventario, el registro de la operación y, según el pago, la cuenta del cliente. Esos datos tienen que quedar sincronizados aun si la base de datos devuelve un error.",
      en: "A sale affects inventory, the transaction record, and sometimes the customer's balance. Those records need to stay consistent even when a database operation fails.",
    },
    decision: {
      es: "La aplicación usa Swing para presentación, servicios para reglas de negocio y DAOs para persistencia. VentaDAO agrupa los cambios en una transacción MySQL y revierte la operación ante un error.",
      en: "The application uses Swing for presentation, services for business rules, and DAOs for persistence. VentaDAO groups changes into a MySQL transaction and rolls it back on failure.",
    },
    status: {
      es: "Prototipo del Seminario de Práctica Informática. El código incluye un esquema MySQL y datos de prueba para ejecutar el proyecto en local.",
      en: "Prototype for the Seminario de Práctica Informática course. The source includes a MySQL schema and sample data for local setup.",
    },
    evidence: { label: { es: "Implementación de VentaDAO", en: "VentaDAO implementation" }, path: "src/main/java/com/sigiv/dao/VentaDAO.java" },
    stack: ["Java", "Swing", "Maven", "MySQL"],
    flow: ["Swing", "Services / DAO", "MySQL"],
  },
  {
    id: "proof-of-call",
    name: "Proof of Call",
    area: { es: "Solidity · React", en: "Solidity · React" },
    summary: {
      es: "Registro de predicciones con un historial auditable, incluidas las predicciones que no llegan a revelarse.",
      en: "A prediction registry with an auditable record, including predictions that are never revealed.",
    },
    problem: {
      es: "Si un historial de predicciones muestra solamente los aciertos, resulta imposible evaluar su fiabilidad. El registro conserva los compromisos y sus resultados.",
      en: "A track record that only shows successful predictions is difficult to evaluate. The registry preserves commitments and their outcomes.",
    },
    decision: {
      es: "El contrato registra primero un hash. Al revelar la predicción, verifica que coincida con el compromiso original. Un adaptador separado consulta las fuentes de precios para resolver el resultado.",
      en: "The contract records a hash first. During reveal it checks that the prediction matches the original commitment. A separate adapter reads the price feeds to determine the outcome.",
    },
    status: {
      es: "El repositorio documenta una demo local con Hardhat, React y un oráculo simulado. El diagrama resume el flujo sin necesidad de una wallet.",
      en: "The repository documents a local demo with Hardhat, React, and a simulated oracle. The diagram explains the flow without requiring a wallet.",
    },
    evidence: { label: { es: "Arquitectura del proyecto", en: "Project architecture" }, path: "docs/architecture.md" },
    stack: ["Solidity", "Hardhat", "React", "Chainlink"],
    flow: ["Commit", "Reveal", "Settle"],
  },
];

export const otherProjects = [
  { id: "todo-app", name: "Mis Tareas", text: { es: "Gestión de tareas con autenticación y persistencia.", en: "Task management with authentication and persistence." } },
  { id: "file-organizer", name: "File Organizer", text: { es: "Automatización de archivos por CLI con modo de simulación.", en: "File automation CLI with a dry-run mode." } },
  { id: "active-brain", name: "Active Brain", text: { es: "Proyecto de gestión de conocimiento alrededor de Obsidian.", en: "A knowledge-management project built around Obsidian." } },
];

export const route = (language: Language, path = "") =>
  `/${language === "en" ? "en/" : ""}${path ? `${path}/` : ""}`;
