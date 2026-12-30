> **Projeto de estudo.** O endereço no ar, https://letmeask-aulas.web.app, ainda mostra uma versão antiga. Para ver a atual, rode no computador (seção "Como executar"). A publicação espera decisão ([#12](https://github.com/douglasabnovato/letmeask/issues/12) e [#17](https://github.com/douglasabnovato/letmeask/issues/17)).

<h4 align="center"> 
  Letmeask 🚀
</h4> 

<h1 align="center">
    <img alt="Capa do Letmeask: o título, a frase Next Level Week Together e a tela de entrada, com o botão de criar sala com o Google e o campo do código da sala" src=".github/cover.svg" />
</h1>

<p align="center">
  <img alt="Letmeask" src=".github/logo.svg" width="160px">
</p>

<p align="center">
  <img src="https://img.shields.io/static/v1?label=NLW&message=06&color=8257E5&labelColor=000000" alt="NLW Together 06" />
  
  <img  src="https://img.shields.io/static/v1?label=license&message=MIT&color=8257E5&labelColor=000000" alt="Licença MIT">   
</p>

<br>

<p align="center">
  <img alt="Sala da demonstração no computador: o campo para perguntar e as perguntas de pessoas inventadas, com as curtidas" src="./docs/imagens/tela-computador-2026-12-26.png" width="620">
  <img alt="A mesma sala no celular, com o código da sala e o botão Administrar sala em cima" src="./docs/imagens/tela-celular-2026-12-26.png" width="190">
</p>
<p align="center"><sub>Capturas de 26/12/2026, da versão deste README rodando no computador, em 1366 px e 375 px, na demonstração, com pessoas e perguntas inventadas.</sub></p>

## Estado

Critérios, testes e medições: [docs/MVP.md](docs/MVP.md). O que falta: [issues abertas](https://github.com/douglasabnovato/letmeask/issues). Ciclos anteriores: [docs/HISTORICO.md](docs/HISTORICO.md). Documentação: [arquitetura](docs/ARQUITETURA.md), [plano de ação](docs/PLANO-DE-ACAO.md) e [publicação](docs/DEPLOY.md).

## 🧠 O que aprendi

- Criar uma aplicação React em TypeScript com Vite.
- Usar o Firebase como backend, com regras de segurança testadas (`tests/rules.test.ts`).
- Organizar rotas com React Router.
- Testar a interface com Vitest.

## 🌐 Publicação

- Conferido em 16/11/2026 com `curl`: https://letmeask-aulas.web.app responde 200, mas com uma build antiga (do Create React App, anterior à versão 2.0). Para ver a versão atual, rode localmente (seção "Como executar"). Publicar a atual: #12.
- Hospedagem preparada: GitHub Pages pelo workflow `.github/workflows/pages.yml`, parado até o responsável criar as Variables e ligar o Pages (#17). Alternativa: Firebase Hosting, na Etapa 5 de `docs/DEPLOY.md`. Backend: Firebase (Authentication e Realtime Database, plano gratuito Spark).
- Passo a passo, incluindo a publicação das regras do banco: [docs/DEPLOY.md](docs/DEPLOY.md)

## 💻 Projeto 

Letmeask é perfeito para criadores de conteúdos poderem criar salas de Q&A com o seu público, de uma forma muito organizada e democrática.  

E pode ser adaptado a outras situações comerciais.

## 🧪 Tecnologias 

Esse projeto foi desenvolvido com as seguintes tecnologias: 
- [React](https://reactjs.org)
- [Firebase](https://firebase.google.com/)
- [TypeScript](https://www.typescriptlang.org/)

## 🚀 Como executar

Requisitos: Node 22+ e, para os testes de regras e de ponta a ponta, Java 21 (os emuladores do Firebase usam Java; o CI usa o 21).

```bash
$ git clone https://github.com/douglasabnovato/letmeask
$ cd letmeask
$ npm ci
$ cp .env.example .env   # preencha com as chaves do seu projeto Firebase
$ npm run dev            # http://localhost:5173
```

**Sem Firebase:** abra o endereço e clique em "Ver demonstração". As salas e perguntas ficam só no seu navegador, e nada pede login.

Para salas de verdade, no [Firebase](https://firebase.google.com/): crie o projeto, ative **Authentication > Google** e o **Realtime Database**.

| Comando | O que faz |
|---|---|
| `npm test` | Testes de interface (Vitest) |
| `npm run test:rules` | Testes das regras no emulador do Realtime Database |
| `npm run test:e2e` | Fluxo completo no navegador (Playwright e axe) nos emuladores de Auth e de banco. Antes, uma vez: `npx playwright install chromium` |
| `npm run typecheck:e2e` | Typecheck dos testes de ponta a ponta |
| `npm run build` | Typecheck + build em `build/` (base `/`, para o Firebase Hosting) |
| `npm run build:pages` | Build com base `/letmeask/` e `404.html` para o GitHub Pages (usado pelo `.github/workflows/pages.yml`, parado até a #17) |
| `npm run deploy` | Não use sem ler a Etapa 5 de docs/DEPLOY.md: publica site e regras de uma vez |
| `npx firebase-tools deploy --only database` | Publica só as regras do Realtime Database |

## 🔖 Layout 

Você pode visualizar o layout do projeto através do link abaixo:

- [Layout Web](https://www.figma.com/community/file/1009824839797878169/Letmeask)  
Lembrando que você precisa ter uma conta no [Figma](http://figma.com/).

## 📝 License

Esse projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE.md) para mais detalhes.

---  

Feito com ❤️ por Douglas A B Novato 👋🏽 [Entre em contato!](https://www.linkedin.com/in/douglasabnovato/).

Fonte do projeto: [NLW Together Edição 6 na trilha Mission: ReactJS da Rocketseat](https://www.rocketseat.com.br/)
