/* Demonstração: entra sem Firebase e sem login, usa as telas de verdade e guarda tudo só no navegador */
import { describe, it, expect, vi, beforeEach } from "vitest";
import { act, render, screen, cleanup, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

/* Sem configuração: qualquer uso do Firebase de verdade quebraria o teste */
vi.mock("../services/firebase", () => ({
  isFirebaseConfigured: false,
  auth: null,
  database: null,
  firebase: { database: { ServerValue: { TIMESTAMP: { ".sv": "timestamp" } } } },
}));

const { default: App } = await import("../App");
const { DEMO_ROOM, demoDatabase, stopDemo } = await import("../services/demo");

beforeEach(() => {
  cleanup();
  stopDemo();
  window.history.pushState({}, "", "/");
});

/* Abre o app sem Firebase e entra na demonstração */
async function enter() {
  render(<App />);
  await userEvent.click(screen.getByRole("button", { name: "Ver demonstração" }));
  await screen.findByRole("heading", { name: "Sala Primeiros passos em React" });
}

describe("demonstração", () => {
  it("abre a sala de exemplo com aviso, na ordem de destaque, curtidas e respondidas", async () => {
    await enter();
    expect(screen.getByRole("region", { name: "Demonstração" }).textContent).toMatch(/inventadas.*só neste navegador/);
    expect(window.location.pathname).toBe(`/rooms/${DEMO_ROOM}`);
    const texts = screen.getAllByText(/\?$/).map((p) => p.textContent);
    expect(texts).toEqual(["Quando vale a pena criar um hook próprio?", "Preciso aprender TypeScript antes de React?", "Qual a diferença entre estado e propriedade?"]);
  });

  it("envia pergunta, curte e descurte, e a pergunta continua depois de recarregar", async () => {
    await enter();
    await userEvent.type(screen.getByLabelText("Sua pergunta"), "Como testar um hook?");
    await userEvent.click(screen.getByRole("button", { name: "Enviar pergunta" }));
    expect(await screen.findByText("Pergunta enviada.")).toBeTruthy();
    const likes = () => screen.getByRole("button", { name: /^Curtir pergunta, ?2 ?curtidas$|^Curtir pergunta, ?3 ?curtidas$/ });
    await userEvent.click(likes());
    expect(likes().getAttribute("aria-pressed")).toBe("true");
    expect(likes().textContent).toContain("3");
    await userEvent.click(likes());
    expect(likes().textContent).toContain("2");
    cleanup();
    render(<App />);
    expect(await screen.findByText("Como testar um hook?")).toBeTruthy();
  });

  it("o dono destaca, responde, exclui e encerra; quem entra pelo código vê a sala encerrada", async () => {
    await enter();
    await userEvent.click(screen.getByRole("link", { name: "Administrar sala" }));
    expect(await screen.findByRole("button", { name: "Encerrar sala" })).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "Remover destaque" }));
    expect(screen.queryByRole("button", { name: "Remover destaque" })).toBeNull();
    await userEvent.click(screen.getAllByRole("button", { name: "Marcar pergunta como respondida" })[0]);
    expect(screen.getAllByRole("button", { name: "Marcar pergunta como respondida" })).toHaveLength(1);
    await userEvent.click(screen.getAllByRole("button", { name: "Excluir pergunta" })[0]);
    await userEvent.click(within(screen.getByRole("alertdialog")).getByRole("button", { name: "Sim, excluir" }));
    expect(await screen.findByText("2 perguntas")).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "Encerrar sala" }));
    await userEvent.click(within(screen.getByRole("alertdialog")).getByRole("button", { name: "Sim, encerrar" }));
    await userEvent.type(await screen.findByLabelText("Código da sala"), DEMO_ROOM);
    await userEvent.click(screen.getByRole("button", { name: "Entrar na sala" }));
    expect(await screen.findByText("Esta sala já foi encerrada.")).toBeTruthy();
  });

  it("cria uma sala nova, com o visitante como dono e data numérica", async () => {
    await enter();
    window.history.pushState({}, "", "/rooms/new");
    cleanup();
    render(<App />);
    await userEvent.type(await screen.findByLabelText("Nome da sala"), "Aula de teste");
    await userEvent.click(screen.getByRole("button", { name: "Criar sala" }));
    expect(await screen.findByRole("heading", { name: "Sala Aula de teste" })).toBeTruthy();
    const id = window.location.pathname.split("/").pop() as string;
    expect(id).toMatch(/^demo-[a-z0-9]+$/);
    const room = (await demoDatabase.ref(`rooms/${id}`).get()).val() as { createdAt: unknown };
    expect(typeof room.createdAt).toBe("number");
  });

  it("outra janela recebe a pergunta nova, e parar de ouvir encerra os avisos", async () => {
    await enter();
    const saved = JSON.parse(JSON.stringify((await demoDatabase.ref("rooms").get()).val()));
    saved[DEMO_ROOM].questions.nova = { content: "Veio de outra janela", author: { name: "Dora", avatar: "" }, createdAt: 9 };
    act(() => {
      window.localStorage.setItem("letmeask_demo_salas", JSON.stringify({ rooms: saved }));
      window.dispatchEvent(new StorageEvent("storage", { key: "letmeask_demo_salas" }));
    });
    expect(await screen.findByText("Veio de outra janela")).toBeTruthy();
    const room = demoDatabase.ref(`rooms/${DEMO_ROOM}`);
    const listener = vi.fn();
    room.off("value", room.on("value", listener));
    act(() => { window.dispatchEvent(new StorageEvent("storage", { key: "letmeask_demo_salas" })); });
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it("sair apaga o que foi criado e volta ao aviso de configuração", async () => {
    await enter();
    await userEvent.type(screen.getByLabelText("Sua pergunta"), "Some depois?");
    await userEvent.click(screen.getByRole("button", { name: "Enviar pergunta" }));
    await userEvent.click(screen.getByRole("button", { name: "Sair e apagar" }));
    expect(await screen.findByRole("heading", { name: "Configuração pendente" })).toBeTruthy();
    expect(window.localStorage.length + window.sessionStorage.length).toBe(0);
    expect(window.location.pathname).toBe("/");
  });

  it.each(["__proto__", "constructor", "prototype", "toString"])("o endereço %s não acha sala nem altera o navegador", async (key) => {
    const path = `rooms/${key}`;
    expect((await demoDatabase.ref(path).get()).exists()).toBe(false);
    if (key !== "toString") await expect(demoDatabase.ref(`${path}/questions`).push({ content: "x" })).rejects.toThrow("Caminho inválido");
    else await demoDatabase.ref(`${path}/questions`).push({ content: "x" });
    expect(({} as Record<string, unknown>).questions).toBeUndefined();
    expect((Object.prototype.toString as unknown as Record<string, unknown>).questions).toBeUndefined();
  });

  it("com o armazenamento bloqueado, a demonstração funciona na mesma janela", async () => {
    const blocked = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("bloqueado"); });
    try {
      await enter();
      await userEvent.type(screen.getByLabelText("Sua pergunta"), "E sem armazenamento?");
      await userEvent.click(screen.getByRole("button", { name: "Enviar pergunta" }));
      expect(await screen.findByText("E sem armazenamento?", { selector: "p" })).toBeTruthy();
    } finally {
      blocked.mockRestore();
    }
  });
});
/* Fim de demo.test.tsx */
