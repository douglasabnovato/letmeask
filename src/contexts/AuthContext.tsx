/* Contexto de autenticação com Google (Firebase Auth); sem foto, usa avatar gerado pelas iniciais */
import { createContext, ReactNode, useEffect, useState } from "react";
import { auth, firebase, isFirebaseConfigured } from "../services/firebase";
import { DEMO_USER, isDemo } from "../services/demo";
import { initialsAvatar } from "../domain/avatar";

export type User = { id: string; name: string; avatar: string };

type AuthContextType = {
  user: User | undefined;
  ready: boolean;
  signInWithGoogle: () => Promise<User | undefined>;
  signOut: () => Promise<void>;
};

/* Fechar a janela é escolha da pessoa; o resto (janela bloqueada, sem rede) é falha */
export function loginErrorMessage(error: unknown): string {
  const code = String((error as { code?: string } | null)?.code ?? "");
  return /popup-closed-by-user|cancelled-popup-request/.test(code) ? "Login cancelado." : "Não foi possível entrar com o Google. Tente novamente.";
}

export const AuthContext = createContext({} as AuthContextType);

/* Converte o usuário do Firebase no formato da aplicação */
function toUser(u: firebase.User): User {
  const name = u.displayName || "Participante";
  return { id: u.uid, name, avatar: u.photoURL || initialsAvatar(name) };
}

export function AuthContextProvider({ children }: { children: ReactNode }) {
  const demo = isDemo();
  const [user, setUser] = useState<User | undefined>(demo ? DEMO_USER : undefined);
  const [ready, setReady] = useState(demo || !isFirebaseConfigured);

  useEffect(() => {
    if (demo || !isFirebaseConfigured) return undefined;
    return auth.onAuthStateChanged((u) => {
      setUser(u ? toUser(u) : undefined);
      setReady(true);
    });
  }, [demo]);

  /* Abre o popup do Google e devolve o usuário autenticado; na demonstração, entra o visitante de exemplo */
  async function signInWithGoogle() {
    if (demo) {
      setUser(DEMO_USER);
      return DEMO_USER;
    }
    const result = await auth.signInWithPopup(new firebase.auth.GoogleAuthProvider());
    const signed = result.user ? toUser(result.user) : undefined;
    setUser(signed);
    return signed;
  }

  /* Encerra a sessão */
  async function signOut() {
    if (!demo) await auth.signOut();
    setUser(undefined);
  }

  return <AuthContext.Provider value={{ user, ready, signInWithGoogle, signOut }}>{children}</AuthContext.Provider>;
}
/* Fim de AuthContext.tsx */
