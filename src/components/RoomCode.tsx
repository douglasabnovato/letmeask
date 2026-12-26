/* Botão que copia o código da sala e confirma a cópia para leitores de tela */
import { useState } from "react";
import copyImg from "../assets/images/copy.svg";
import "../styles/room-code.scss";

export function RoomCode({ code }: { code: string | undefined }) {
  const [notice, setNotice] = useState("");

  /* Copia o código para a área de transferência */
  async function copyRoomCodeToClipboard() {
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      setNotice("Código copiado!");
    } catch {
      setNotice("Não deu para copiar");
    }
    setTimeout(() => setNotice(""), 2000);
  }

  return (
    <button type="button" className="room-code" onClick={copyRoomCodeToClipboard} aria-label={`Copiar código da sala ${code}`}>
      <div><img src={copyImg} alt="" /></div>
      <span aria-live="polite">{notice || `Sala #${code}`}</span>
    </button>
  );
}
/* Fim de RoomCode.tsx */
