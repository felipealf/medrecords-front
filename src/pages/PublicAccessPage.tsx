import { useState } from "react";
import type { FormEvent } from "react";
import { useParams } from "react-router-dom";
import { api } from "../lib/api";
import { getApiErrorMessage } from "../lib/api-error";

type PublicProfile = {
  firstName: string;
  lastName: string;
  sex: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  emergencyContactEmail: string | null;
  bloodType: string;
  allergies: string;
  medications: string;
  diseases: string;
  surgeries: string;
  notes: string | null;
};

function formatSexLabel(value: string) {
  const normalized = value.toLowerCase();
  if (normalized === "male") return "Masculino";
  if (normalized === "female") return "Feminino";
  if (normalized === "other") return "Outro";
  if (normalized === "prefer_not_to_say") return "Prefiro nao informar";
  return value;
}

export function PublicAccessPage() {
  const { slug } = useParams();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [profile, setProfile] = useState<PublicProfile | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!slug) return;

    setLoading(true);
    setError("");
    try {
      const response = await api.post(`/public/${slug}/access`, { password });
      setProfile(response.data as PublicProfile);
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, "Nao foi possivel acessar o perfil."));
      setProfile(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="shell public-shell">
      <section className="card public-auth-card">
        <h1>Acesso publico MedRecords</h1>
        <p>Insira a senha publica para visualizar os dados clinicos autorizados.</p>
        <form onSubmit={onSubmit} className="form-grid">
          <label>
            Senha publica
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </label>
          {error ? <p className="error-text">{error}</p> : null}
          <button disabled={loading}>{loading ? "Validando..." : "Acessar perfil"}</button>
        </form>
      </section>

      {profile ? (
        <section className="card clinical-view">
          <h2>Dados clinicos</h2>
          <div className="info-grid">
            <p><strong>Nome:</strong> {profile.firstName} {profile.lastName}</p>
            <p><strong>Sexo:</strong> {formatSexLabel(profile.sex)}</p>
            <p><strong>Tipo sanguineo:</strong> {profile.bloodType}</p>
            <p><strong>Contato de emergencia:</strong> {profile.emergencyContactName} ({profile.emergencyContactPhone})</p>
            <p><strong>Email emergencia:</strong> {profile.emergencyContactEmail || "-"}</p>
            <p><strong>Alergias:</strong> {profile.allergies}</p>
            <p><strong>Medicamentos:</strong> {profile.medications}</p>
            <p><strong>Doencas:</strong> {profile.diseases}</p>
            <p><strong>Cirurgias:</strong> {profile.surgeries}</p>
            <p><strong>Observacoes:</strong> {profile.notes || "-"}</p>
          </div>
        </section>
      ) : null}
    </main>
  );
}
