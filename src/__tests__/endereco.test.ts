/* O cartão de compartilhamento usa o endereço no ar: o do README, publicado pelo projeto do .firebaserc */
import { describe, it, expect } from "vitest";
import html from "../../index.html?raw";
import readme from "../../readme.md?raw";
import firebaserc from "../../.firebaserc?raw";

const og = (nome: string) => html.match(new RegExp(`<meta property="og:${nome}" content="([^"]+)"`))?.[1];
const noAr = readme.match(/O endereço no ar, (https:\/\/[^\s,]+),/)?.[1];

describe("endereço oficial", () => {
  it("og:url é o endereço no ar do README", () => {
    expect(noAr).toBeDefined();
    expect(og("url")).toBe(`${noAr}/`);
  });

  it("og:image fica no mesmo endereço", () => {
    expect(og("image")).toBe(`${noAr}/cartao.jpg`);
  });

  it("o endereço é o do projeto do Firebase", () => {
    expect(noAr).toBe(`https://${JSON.parse(firebaserc).projects.default}.web.app`);
  });
});
/* Fim de endereco.test.ts */
