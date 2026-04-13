import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { getApiErrorMessage } from "../lib/api-error";

export function RegisterPage() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await register(username, email, password);
      navigate("/dashboard", { replace: true });
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, "Falha ao cadastrar."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="shell auth-shell">
      <section className="hero-panel">
        <p className="kicker">Cadastro</p>
        <h1>Crie sua conta MedRecords</h1>
        <p>Defina usuario, email e senha. Depois complete seus dados clinicos no dashboard.</p>
      </section>

      <section className="card auth-card">
        <h2>Criar conta</h2>
        <form onSubmit={onSubmit} className="form-grid">
          <label>
            Nome de usuario
            <input value={username} onChange={(e) => setUsername(e.target.value)} minLength={3} required />
          </label>
          <label>
            Email
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>
          <label>
            Senha
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={8}
              required
              placeholder="Use maiuscula, minuscula e numero"
            />
          </label>
          {error ? <p className="error-text">{error}</p> : null}
          <button disabled={submitting}>{submitting ? "Criando..." : "Criar conta"}</button>
        </form>
        <p className="helper-text">
          Ja possui conta? <Link to="/login">Entrar</Link>
        </p>
      </section>
    </main>
  );
}
