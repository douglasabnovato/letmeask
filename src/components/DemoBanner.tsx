/* Faixa no topo da demonstração, que rola com a página: diz onde ficam os dados e como sair */
import { Link } from "react-router-dom";
import { DEMO_ROOM } from "../services/demo";

export function DemoBanner({ onLeave }: { onLeave: () => void }) {
  return (
    <section className="demo-banner" aria-label="Demonstração">
      <p><strong>Demonstração.</strong> Pessoas e perguntas inventadas. O que você criar fica só neste navegador.</p>
      <Link to={`/rooms/${DEMO_ROOM}`}>Sala de exemplo</Link>
      <button type="button" className="link-button" onClick={onLeave}>Sair e apagar</button>
    </section>
  );
}
/* Fim de DemoBanner.tsx */
