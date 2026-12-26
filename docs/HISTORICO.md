# Histórico do README

Trechos que saíram do README em 25/12/2026, sem mudança no texto. O estado atual está no README e no [MVP.md](MVP.md).

## 🧪 Construindo o projeto

Diário do curso (2021). As ferramentas de hoje estão no readme.

#### Liftoff 

- [x] Fluxo SPA
- [x] Conceitos React: componente, propriedade e estado
- [x] Configuração do ambiente
- [x] Criado projeto com `yarn create react-app letme-ask --template typescript`
- [x] Integração com o Firebase: autenticação, banco de dados
- [x] Instalar o Firebase no projeto: `yarn add firebase`
- [x] Lembrando da versão do Firebase: `"^9.6.1"`
- [x] Variáveis de ambiente

#### Maximum Speed 

- [x] Sass: `yarn add node-sass@^5.0.0` 
- [x] Google Fonts: Roboto e Poppins 
- [x] Tela de autenticação: estrutura
- [x] Tela de autenticação: estilização com .scss, componentização do botão
- [x] Tela de criação de sala
- [x] Roteamento e navegação react-router: `yarn add react-router-dom` e `yarn add @types/react-router-dom -D`
- [x] Mudança em React-Router-Dom: ao invés de `component={Home}`, é `element={<Home />}`
- [x] Navegação com Hook: ao invés de `useHistory`, é `useNavigate`
- [x] Roteamento e Navegação
- [x] Experimentação do banco de dados do Firebase
- [x] Autenticação com Firebase
- [x] Contextos no React: uso de hook useContext
- [x] Contexto de autenticação para armazenar informações (useContext)
- [x] Recuperar o estado de autenticação: sair da página ou apertar F5
- [x] Criar Hook de autenticação 
- [x] Atualização de dependência: `npx browserslist@latest --update-db`

#### In Orbit

- [x] Criação de sala: usando informação do input.
- [x] Redirecionamento por rota: usar useNavigate.
- [x] Entrando na sala
- [x] Estipulando autorização: construíndo as especificações em .json
- [x] Função para copiar código no RoomCode
- [x] Pegar o código da sala vindo na url
- [x] Criando nova pergunta 
- [x] As três rotas dinâmicas
- [x] Página de sala (hmtl + css)
- [x] Consumindo perguntas do Firebase: trazendo as perguntas
- [x] Ouvindo novas perguntas: um teste com `{JSON.stringify(questions)}`
 
#### Landing 

- [x] Criando hook useRoom
- [x] Estrutura de perguntas 
- [x] Criando Hook useRoom
- [x] Página de Sala
- [x] Funcionalidade de Like
- [x] Remoção de pesquisa: pacote react-modal para construir modal de exclusão
- [x] Encerrar sala

#### Surface Exploration

- [x] Html e Css de destaque e respondida
- [x] Dar destaque na pergunta
- [x] Marcar como respondida
- [x] Hospedando projeto: Firebase Hosting

#### Levar o projeto ao próximo nível
  
- [x] 1. responsividade
- [x] 2. acessibilidade
- [ ] 3. modo dark / light
- [ ] 4. variação de cores
- [ ] 5. hospedar aplicação
- [ ] 6. versão PWA: create-react-app para web parecer app
- [ ] 7. styled components - sass
- [ ] 8. eSLint e prettier - padrões de código

---

#### Versão 2.0 (revisão de qualidade)

- [x] Build com Vite 8 (saiu do CRA 4 e do node-sass, que não rodava no Node 20)
- [x] Regras do banco corrigidas: `auth.uid`, só o dono modera, curtidas e perguntas em nome próprio
- [x] Rotas corrigidas, página 404, painel só para quem criou a sala
- [x] Copiar código da sala, mensagens em português, estados de carregando e sala encerrada
- [x] Acessibilidade WCAG AA (axe-core sem violações) e layout responsivo
- [x] Testes: `npm test` (interface) e `npm run test:rules` (regras no emulador)

Detalhes em [docs/ANALISE.md](ANALISE.md), [docs/ARQUITETURA.md](ARQUITETURA.md) e [docs/PLANO-DE-ACAO.md](PLANO-DE-ACAO.md).

---

## Estado e próximos passos (ciclo de 16/11/2026)

Projeto de estudo (N1): 9 de 10 critérios aplicáveis atendidos. **Finalizado: não**. Em 21/12/2026, o critério 9 voltou a Parcial: 9 alertas abertos do Dependabot sem decisão (8 de produção e 1 de desenvolvimento; 2 críticos). Em 16/11/2026, com os alertas ligados (#24), havia 0 abertos. Seguem com o responsável: publicar (#12, #17) e o Firebase real (#14). A `main` está protegida desde 10/11/2026 (#13).

**O que foi feito**
- Estado de estudo, avaliação e CI de verificação registrados (#2).
- MVP de estudo com acessibilidade conferida (#6).
- Alertas altos do Firebase resolvidos com override do `@grpc/grpc-js` (#9).
- CI também nos PRs para `developer/**`, testes das regras do banco no CI, testes de falhas do Firebase e limpeza dos arquivos do Create React App (#11).
- Ciclo de 16/11/2026 (#21): teste de ponta a ponta no navegador com axe, nos emuladores do Firebase (job `e2e`); contraste do contador de perguntas, nome do botão de curtir e cabeçalho da sala no celular corrigidos; Tab preso no diálogo de confirmação; workflow do Pages preparado.

**O que queremos fazer**
- #12 Confirmar o Firebase e publicar a versão atual (responsável).
- #14 Percorrer o fluxo completo com o Firebase real (responsável).
- #17 Decidir e ligar a publicação: Pages por Actions (Variables e fonte do Pages) ou Firebase Hosting (responsável).
- #22 Exigir o check `e2e` no ruleset da `main` (responsável).
- #23 Restringir a chave da API do Firebase aos endereços do app (responsável).
- #24 Ligar os alertas do Dependabot (ligados pelo responsável em 16/11/2026, com 0 alertas abertos; a issue fica para ele fechar).
- #25 Migrar para a API modular do Firebase 13.
- #15 Moderação de perguntas pelo dono da sala.
- #16 Pergunta anônima em sala com moderação.

**Onde está a documentação**
- Estado e critérios: [docs/MVP.md](MVP.md)
- Plano, pesquisa e backlog: [docs/PLANO-DE-ACAO.md](PLANO-DE-ACAO.md) (seção "Ciclo de 16/11/2026")
- Publicação: [docs/DEPLOY.md](DEPLOY.md)
- Arquitetura: [docs/ARQUITETURA.md](ARQUITETURA.md)
