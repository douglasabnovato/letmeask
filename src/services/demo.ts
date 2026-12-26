/* Demonstração sem Firebase: as salas ficam só no localStorage, com a parte da API do Realtime Database que o app usa */
import { initialsAvatar } from "../domain/avatar";

type Node = Record<string, unknown>;
type Snapshot = { val: () => unknown; exists: () => boolean };
type Listener = (snapshot: Snapshot) => void;

const FLAG = "letmeask_demo";
const DATA = "letmeask_demo_salas";
export const DEMO_ROOM = "demo-exemplo";
export const DEMO_USER = { id: "demo-visitante", name: "Visitante", avatar: initialsAvatar("Visitante") };

/* Pergunta de exemplo, de uma pessoa inventada */
function example(name: string, content: string, order: number, extra: Node = {}): Node {
  const authorId = `demo-${name.split(" ")[0].toLowerCase()}`;
  return { content, author: { name, avatar: initialsAvatar(name) }, authorId, isAnswered: false, isHighlighted: false, createdAt: order, ...extra };
}

/* Sala de exemplo: quem abre a demonstração é a dona dela, para ver os dois lados */
function seed(): Node {
  return {
    rooms: {
      [DEMO_ROOM]: {
        title: "Primeiros passos em React",
        authorId: DEMO_USER.id,
        createdAt: 1,
        questions: {
          q1: example("Ana Exemplo", "Quando vale a pena criar um hook próprio?", 1, { isHighlighted: true, likes: { "demo-bia": { authorId: "demo-bia" } } }),
          q2: example("Bia Modelo", "Preciso aprender TypeScript antes de React?", 2, { likes: { "demo-ana": { authorId: "demo-ana" }, "demo-caio": { authorId: "demo-caio" } } }),
          q3: example("Caio Teste", "Qual a diferença entre estado e propriedade?", 3, { isAnswered: true }),
        },
      },
    },
  };
}

let memory: Node | undefined;
const listeners = new Set<() => void>();

/* Lê as salas do navegador; sem nada gravado (ou com o armazenamento bloqueado), usa a sala de exemplo */
function readAll(): Node {
  try {
    const saved = window.localStorage.getItem(DATA);
    if (saved) return JSON.parse(saved) as Node;
  } catch {
    /* Armazenamento bloqueado ou dado ilegível: segue com a memória da página */
  }
  return structuredClone(memory ?? seed());
}

/* Grava as salas e avisa esta janela; as outras recebem o evento "storage" */
function writeAll(data: Node) {
  memory = data;
  try {
    window.localStorage.setItem(DATA, JSON.stringify(data));
  } catch {
    /* Sem armazenamento, a demonstração vale só nesta janela */
  }
  listeners.forEach((notify) => notify());
}

/* Troca a marca de data do servidor pela hora do navegador */
function withDates(value: unknown): unknown {
  if (value === null || typeof value !== "object") return value;
  if ((value as Node)[".sv"] === "timestamp") return Date.now();
  return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, withDates(v)]));
}

/* Só o que foi gravado no próprio objeto conta: "__proto__" ou "constructor" no endereço não acham nada */
const ownValue = (node: unknown, key: string): unknown =>
  node !== null && typeof node === "object" && Object.hasOwn(node, key) ? (node as Node)[key] : undefined;

/* Lê o valor de um caminho como "rooms/abc/questions" */
const valueAt = (path: string) => path.split("/").reduce<unknown>(ownValue, readAll());

const RESERVED = ["__proto__", "constructor", "prototype"];

/* Grava (ou apaga, com undefined) o valor de um caminho */
function setAt(path: string, value: unknown) {
  const data = readAll();
  const keys = path.split("/");
  if (keys.some((key) => RESERVED.includes(key))) throw new Error("Caminho inválido na demonstração.");
  const last = keys.pop() as string;
  const parent = keys.reduce<Node>((node, key) => (ownValue(node, key) ?? (node[key] = {})) as Node, data);
  if (value === undefined) delete parent[last];
  else parent[last] = withDates(value);
  writeAll(data);
}

/* Referência a um caminho, com os mesmos métodos do Firebase usados nas telas */
function ref(path: string) {
  const snapshot = (): Snapshot => {
    const value = valueAt(path) ?? null;
    return { val: () => value, exists: () => value !== null };
  };
  const active = new Map<Listener, () => void>();
  return {
    child: (key: string) => ref(`${path}/${key}`),
    get: async () => snapshot(),
    set: async (value: unknown) => setAt(path, value),
    update: async (value: Node) => setAt(path, { ...(valueAt(path) as Node), ...value }),
    remove: async () => setAt(path, undefined),
    push: async (value: unknown) => {
      const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
      const key = path === "rooms" ? `demo-${id}` : id;
      setAt(`${path}/${key}`, value);
      return { key };
    },
    on: (_event: "value", listener: Listener) => {
      const notify = () => listener(snapshot());
      const fromOtherWindow = (event: StorageEvent) => { if (event.key === DATA) notify(); };
      listeners.add(notify);
      window.addEventListener("storage", fromOtherWindow);
      active.set(listener, () => { listeners.delete(notify); window.removeEventListener("storage", fromOtherWindow); });
      notify();
      return listener;
    },
    off: (_event: "value", listener: Listener) => { active.get(listener)?.(); active.delete(listener); },
  };
}

export const demoDatabase = { ref };

let on: boolean | undefined;

/* A demonstração vale por janela; um link de sala "demo-…" também a liga */
export function isDemo(): boolean {
  if (on === undefined) {
    on = false;
    if (/\/rooms\/demo-/.test(window.location.pathname)) startDemo();
    else try { on = window.sessionStorage.getItem(FLAG) === "1"; } catch { /* Sem armazenamento, a demonstração não sobrevive a recarregar */ }
  }
  return Boolean(on);
}

/* Liga a demonstração nesta janela */
export function startDemo() {
  on = true;
  try { window.sessionStorage.setItem(FLAG, "1"); } catch { /* Sem armazenamento, vale até recarregar */ }
}

/* Desliga e apaga do navegador tudo o que foi criado */
export function stopDemo() {
  on = false;
  memory = undefined;
  try {
    window.sessionStorage.removeItem(FLAG);
    window.localStorage.removeItem(DATA);
  } catch { /* Nada foi gravado */ }
}
/* Fim de demo.ts */
