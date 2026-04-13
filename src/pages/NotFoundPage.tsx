import { Link } from "react-router-dom";

export function NotFoundPage() {
  return (
    <main className="shell">
      <section className="card">
        <h1>Pagina nao encontrada</h1>
        <p>O caminho solicitado nao existe.</p>
        <Link to="/login">Voltar para login</Link>
      </section>
    </main>
  );
}
