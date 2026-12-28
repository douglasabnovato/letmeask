/* Rotas da aplicação (React Router 7), com a demonstração sem Firebase e o aviso quando ele não está configurado; basename segue o base do Vite (/ no Firebase Hosting, /letmeask/ no GitHub Pages) */
import { useState } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";

import { Home } from "./pages/Home";
import { NewRoom } from "./pages/NewRoom";
import { Room } from "./pages/Room";
import { AdminRoom } from "./pages/AdminRoom";
import { NotFound } from "./pages/NotFound";
import { Button } from "./components/Button";
import { DemoBanner } from "./components/DemoBanner";
import { AuthContextProvider } from "./contexts/AuthContext";
import { isFirebaseConfigured } from "./services/firebase";
import { DEMO_ROOM, isDemo, startDemo, stopDemo } from "./services/demo";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

export default function App() {
  const [demo, setDemo] = useState(isDemo);

  /* Entra na demonstração pela sala de exemplo */
  function enterDemo() {
    startDemo();
    window.history.pushState({}, "", `${BASE}/rooms/${DEMO_ROOM}`);
    setDemo(true);
  }

  /* Volta ao app de verdade e apaga o que a demonstração gravou */
  function leaveDemo() {
    stopDemo();
    window.history.pushState({}, "", `${BASE}/`);
    setDemo(false);
  }

  if (!isFirebaseConfigured && !demo) {
    return (
      <main className="config-error">
        <h1>Letmeask</h1>
        <p>Salas de perguntas e respostas ao vivo. Veja como funciona, com dados inventados e sem login.</p>
        <Button onClick={enterDemo}>Ver demonstração</Button>
        <h2>Configuração pendente</h2>
        <p>Para usar salas de verdade, crie o arquivo <code>.env</code> a partir de <code>.env.example</code> com as chaves do seu projeto Firebase e reinicie o servidor.</p>
      </main>
    );
  }
  return (
    <BrowserRouter key={demo ? "demo" : "app"} basename={BASE}>
      {demo && <DemoBanner onLeave={leaveDemo} />}
      <AuthContextProvider>
        <Routes>
          <Route path="/" element={<Home onDemo={enterDemo} />} />
          <Route path="/rooms/new" element={<NewRoom />} />
          <Route path="/rooms/:id" element={<Room />} />
          <Route path="/admin/rooms/:id" element={<AdminRoom />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </AuthContextProvider>
    </BrowserRouter>
  );
}
/* Fim de App.tsx */
