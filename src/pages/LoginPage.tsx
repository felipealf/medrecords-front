import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { getApiErrorMessage } from "../lib/api-error";

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const from = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname || "/dashboard";

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, "Falha ao entrar."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="shell auth-shell">
      <section className="hero-panel">
        <p className="kicker">MedRecords</p>
        <h1>Seu historico clinico, seguro e acessivel.</h1>
        <p>Entre para gerenciar perfil clinico, gerar QR e compartilhar acesso publico com senha dedicada.</p>
      </section>

      <section className="card auth-card">
        <h2>Entrar</h2>
        <form onSubmit={onSubmit} className="form-grid">
          <label>
            Email
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>
          <label>
            Senha
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </label>
          {error ? <p className="error-text">{error}</p> : null}
          <button disabled={submitting}>{submitting ? "Entrando..." : "Entrar"}</button>
        </form>
        <p className="helper-text">
          Ainda nao tem conta? <Link to="/register">Criar conta</Link>
        </p>
      </section>
    </main>
  );
}
