/* Assina a sala no Realtime Database e expõe título, perguntas ordenadas, autor e estado */
import { useEffect, useState } from "react";
import { db } from "../services/data";
import { useAuth } from "./useAuth";
import { FirebaseQuestion, isRoomCode, parseQuestions, QuestionType, sortQuestions } from "../domain/questions";

type RoomState = {
  loading: boolean;
  notFound: boolean;
  /* Aviso de que a sala não chegou: sem conexão ou leitura recusada */
  problem?: string;
  title: string;
  authorId?: string;
  endedAt?: number | string;
  questions: QuestionType[];
};

/* Tempo até avisar que a sala está demorando; o SDK continua tentando sozinho */
const SLOW_MS = 8000;

export function useRoom(roomId: string | undefined) {
  const { user } = useAuth();
  const [state, setState] = useState<RoomState>({ loading: true, notFound: false, title: "", questions: [] });

  useEffect(() => {
    const database = db();
    if (!database) return undefined;
    if (!isRoomCode(roomId)) {
      setState({ loading: false, notFound: true, title: "", questions: [] });
      return undefined;
    }
    const slow = setTimeout(() => setState((s) => (s.loading ? { ...s, problem: "Sem conexão com a sala. Tentando de novo…" } : s)), SLOW_MS);
    const roomRef = database.ref(`rooms/${roomId}`);
    const listener = roomRef.on("value", (snapshot) => {
      clearTimeout(slow);
      const room = snapshot.val() as { title: string; authorId: string; endedAt?: number; questions?: Record<string, FirebaseQuestion> } | null;
      if (!room) {
        setState({ loading: false, notFound: true, title: "", questions: [] });
        return;
      }
      setState({
        loading: false,
        notFound: false,
        title: room.title,
        authorId: room.authorId,
        endedAt: room.endedAt,
        questions: sortQuestions(parseQuestions(room.questions, user?.id)),
      });
    }, () => {
      clearTimeout(slow);
      setState((s) => ({ ...s, loading: false, problem: "Não foi possível abrir a sala. Recarregue a página." }));
    });
    return () => {
      clearTimeout(slow);
      roomRef.off("value", listener);
    };
  }, [roomId, user?.id]);

  return state;
}
/* Fim de useRoom.ts */
