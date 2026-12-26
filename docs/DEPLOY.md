# Deploy · Letmeask

> Revisto em 16/11/2026. O front é estático (Vite) e o backend é o Firebase (Authentication com Google e Realtime Database, plano gratuito Spark). Tudo o que pede conta, Variable ou Settings é do responsável; cada passo tem issue com `depende-do-responsavel`.

## 1. Estado em 16/11/2026

| Endereço | Resposta | O que serve |
|---|---|---|
| https://letmeask-aulas.web.app | 200 | Build antiga, do Create React App (`<html lang="en">`, `/static/js/`). Não é a versão atual (#12) |
| https://douglasabnovato.github.io/letmeask/ | 404 | Pages desligado |

Comando: `curl -s -o /dev/null -w "%{http_code}" <endereço>`, em 16/11/2026.

## 2. Caminhos de publicação

| Caminho | Arquivo | Quem dispara | Estado |
|---|---|---|---|
| **GitHub Pages por Actions** (preferido no plano de 03/11) | `.github/workflows/pages.yml` | push na `main`, depois que o CI (`raiz`, `regras`, `e2e`) passou no PR | Preparado. Parado até a Variable `PAGES_VIA_ACTIONS=true` (#17) |
| Firebase Hosting | `firebase.json` (`hosting`) e a Etapa 5 | o responsável, do computador dele | Manual. Serve a build antiga hoje (#12) |

O `pages.yml` substitui o modelo antigo `ci/github-actions-ci.yml`, que saiu em 16/11/2026. O modelo juntava teste e deploy num job `web`, que não bate com os checks exigidos pelo ruleset (`raiz` e `regras`). Agora o teste fica no `ci.yml` e a publicação no `pages.yml`. Sem a Variable, os jobs do `pages.yml` aparecem como pulados, sem CI vermelho.

Ajustes que o build do Pages já tem:
- `npm run build:pages`: `vite build --base=/letmeask/` e cópia de `build/index.html` para `build/404.html`, para os links diretos (`/letmeask/rooms/<id>`).
- `BrowserRouter basename` vem de `import.meta.env.BASE_URL` (`src/App.tsx`).
- O modo emulador (`VITE_FIREBASE_EMULATORS=true`) só existe nos testes. Ele recusa projeto que não começa com `demo-`, então não liga num projeto real por engano.

## 3. Passo a passo do responsável

### Etapa 1 · Firebase (issue #12)

1. Abra o [console do Firebase](https://console.firebase.google.com) e o projeto `letmeask-aulas` (o do `.firebaserc`).
2. **Authentication → Sign-in method → Google**: confira que está **Ativado**.
3. **Authentication → Settings → Authorized domains → Add domain**: `douglasabnovato.github.io`. O `localhost` e o `letmeask-aulas.web.app` já vêm na lista.
4. **Realtime Database → Regras**: só confira por enquanto. As regras são publicadas logo depois do site, na Etapa 5.
5. **Configurações do projeto (engrenagem) → Geral → Seus apps → app Web → Configuração do SDK**: copie os 7 valores. Eles são públicos (vão no JavaScript do site); quem protege os dados são as regras do banco.

### Etapa 2 · Variables do repositório (issue #17)

1. GitHub → repositório `letmeask` → **Settings → Secrets and variables → Actions → aba Variables → New repository variable**.
2. Crie uma por vez, com os valores da Etapa 1, passo 5:
   `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_DATABASE_URL`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`.
3. Crie por último `PAGES_VIA_ACTIONS` com o valor `true`.

### Etapa 3 · Ligar o Pages (issue #17)

1. **Settings → Pages → Build and deployment → Source**: escolha **GitHub Actions**.
2. **Actions → Pages → Run workflow** (branch `main`), ou espere o próximo merge na `main`.
3. Os jobs `build` e `deploy` ficam verdes. O `deploy` mostra o endereço `https://douglasabnovato.github.io/letmeask/`.
4. O endereço oficial é https://letmeask-aulas.web.app. Se o Pages passar a ser o oficial, troque o endereço no `readme.md` e no `og:url` e `og:image` do `index.html`, e ajuste o `src/__tests__/endereco.test.ts`, que exige o do Firebase.

### Etapa 4 · Conferir no ar

1. `curl -s https://douglasabnovato.github.io/letmeask/ | grep -o '<html lang="[^"]*"'` mostra `<html lang="pt-BR">`.
2. No navegador: "Crie sua sala com o Google" abre o popup e volta logado, sem `auth/unauthorized-domain`.
3. Crie uma sala. A URL vira `/letmeask/admin/rooms/<id>`, e o F5 continua na sala.
4. Em outra janela anônima, com outra conta, abra `/letmeask/rooms/<id>` e pergunte. A pergunta aparece na janela do dono sem recarregar.
5. Registre a data e o resultado na #14 e no `docs/MVP.md`.

### Etapa 5 · Publicar site e regras juntos (issue #12)

**Por que juntos:** as regras novas aceitam uma curtida só na chave do próprio usuário. A versão antiga do site grava a curtida numa chave sorteada, então, com as regras novas, curtir nela passa a dar erro. Pela leitura das regras (não testado), a versão nova do site funciona com as anteriores deste repositório e com as novas. Por isso a ordem é **site primeiro, regras logo depois**.

#### Antes

1. O CI da `main` está verde nos jobs `raiz`, `regras` e `e2e`, no commit que vai ao ar.
2. Escolha um horário sem sala aberta.
3. Guarde o caminho de volta: no console do Firebase, em **Realtime Database → Regras**, copie o texto atual para um arquivo seu. Compare com o `database.rules.json` anterior da `main`. Se for muito diferente, pare: a versão nova do site não foi conferida com outras regras.
4. O computador tem as 7 variáveis `VITE_FIREBASE_*` do projeto real. Sem elas, o site publicado mostra "Configuração pendente" e só a demonstração funciona.

#### Publicar

1. Na pasta do projeto, com a `main` atualizada:
   ```bash
   npm ci
   ```
   ```bash
   npm run build
   ```
2. Entre na sua conta e publique **só o site**:
   ```bash
   npx firebase-tools login
   ```
   ```bash
   npx firebase-tools deploy --only hosting
   ```
3. Abra https://letmeask-aulas.web.app numa janela anônima. O código da página começa com `<html lang="pt-BR">`. Entre, crie uma sala, pergunte e curta com outra conta. Se algo falhar, volte o site (abaixo) e não publique as regras.
4. Publique **só as regras**, em seguida:
   ```bash
   npx firebase-tools deploy --only database
   ```
5. Repita o teste: perguntar, curtir, descurtir, destacar, responder e encerrar a sala.

Não use `npm run deploy`: ele publica site e regras de uma vez, sem a conferência do passo 3, e chama um `firebase` que o projeto não instala.

**Se o site for para o GitHub Pages:** a Etapa 3 troca o passo 2. O endereço antigo continua servindo a versão antiga, então atualize-o também ou desligue-o (`npx firebase-tools hosting:disable`) **antes** do passo 4.

#### O que esperar

- Quem estiver com a versão antiga aberta precisa recarregar a página para curtir.
- As curtidas já gravadas continuam contando, e quem curtiu ainda pode desfazer.
- Entre os passos 2 e 4, valem as regras de antes.

#### Voltar atrás

- **Regras:** cole o texto guardado em **Realtime Database → Regras → Publicar**.
- **Site:** **Hosting → Histórico de versões → Reverter**. Se as regras novas já estiverem no ar, volte as regras primeiro: a versão antiga do site não curte com elas.
- Nenhum passo apaga salas, perguntas ou curtidas.

#### Depois

- Para ficar só com o Pages: `npx firebase-tools hosting:disable`, que tira do ar a build antiga de `letmeask-aulas.web.app`.

### Etapa 6 · Proteções recomendadas (issues abertas neste ciclo)

- Restringir a `apiKey` por referenciador HTTP no Google Cloud Console.
- Exigir o check `e2e` no ruleset `principal-protegida`.
- Ligar os alertas do Dependabot.

Os números das issues estão no README, na seção "Estado e próximos passos".

## 4. Limites do plano gratuito

- Realtime Database (Spark): 1 GB guardado, 10 GB/mês de download e 100 conexões simultâneas. Basta para salas pequenas.
- O GitHub Pages exige repositório público.
- Cada pergunta grava o nome e a foto da conta Google de quem perguntou, visíveis a quem abre a sala. É o produto. Não há outro dado pessoal.
- Salas antigas sem `authorId` igual a um uid ficam só para leitura com as regras atuais.

## 5. Testes que protegem a publicação

| Comando | O que prova | Onde roda |
|---|---|---|
| `npm test` | 15 testes de interface e de unidade (Vitest, Firebase simulado) | job `raiz` |
| `npm run test:rules` | 9 testes das regras do banco no emulador (precisa de Java 21) | job `regras` |
| `npm run test:e2e` | Fluxo completo no Chromium, com duas contas, nos emuladores de Auth e de banco, com axe em cada tela (desktop 1280 px e celular 375 px) e teclado | job `e2e` |
