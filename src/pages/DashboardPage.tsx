import axios from "axios";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { api, authHeader } from "../lib/api";
import { getApiErrorMessage } from "../lib/api-error";

type ClinicalForm = {
  firstName: string;
  lastName: string;
  sex: "male" | "female" | "other" | "prefer_not_to_say";
  emergencyContactName: string;
  emergencyContactPhone: string;
  emergencyContactEmail: string;
  bloodType: string;
  allergies: string;
  medications: string;
  diseases: string;
  surgeries: string;
  notes: string;
};

const initialClinical: ClinicalForm = {
  firstName: "",
  lastName: "",
  sex: "prefer_not_to_say",
  emergencyContactName: "",
  emergencyContactPhone: "",
  emergencyContactEmail: "",
  bloodType: "",
  allergies: "",
  medications: "",
  diseases: "",
  surgeries: "",
  notes: ""
};

export function DashboardPage() {
  const navigate = useNavigate();
  const { tokens, logout, hardLogout } = useAuth();
  const [clinical, setClinical] = useState<ClinicalForm>(initialClinical);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [publicPassword, setPublicPassword] = useState("");
  const [printPassword, setPrintPassword] = useState("");
  const [deletePassword, setDeletePassword] = useState("");
  const [publicEnabled, setPublicEnabled] = useState(true);
  const [publicUrl, setPublicUrl] = useState("");
  const [slug, setSlug] = useState("");
  const [qrSvg, setQrSvg] = useState("");
  const [qrPngDataUrl, setQrPngDataUrl] = useState("");
  const [printQr, setPrintQr] = useState("");
  const [printQrPngDataUrl, setPrintQrPngDataUrl] = useState("");
  const [printPasswordCard, setPrintPasswordCard] = useState<{ publicUrl: string; publicPassword: string } | null>(null);

  const headers = useMemo(() => (tokens ? authHeader(tokens.accessToken) : undefined), [tokens]);

  useEffect(() => {
    const loadData = async () => {
      if (!headers) return;
      try {
        const [clinicalResponse, linkResponse, qrResponse] = await Promise.all([
          api.get("/clinical/me", { headers }).catch(() => null),
          api.get("/public/link", { headers }).catch(() => null),
          api.get("/public/qr", { headers }).catch(() => null)
        ]);

        if (clinicalResponse?.data) {
          setClinical({
            firstName: clinicalResponse.data.firstName ?? "",
            lastName: clinicalResponse.data.lastName ?? "",
            sex: clinicalResponse.data.sex ?? "prefer_not_to_say",
            emergencyContactName: clinicalResponse.data.emergencyContactName ?? "",
            emergencyContactPhone: clinicalResponse.data.emergencyContactPhone ?? "",
            emergencyContactEmail: clinicalResponse.data.emergencyContactEmail ?? "",
            bloodType: clinicalResponse.data.bloodType ?? "",
            allergies: clinicalResponse.data.allergies ?? "",
            medications: clinicalResponse.data.medications ?? "",
            diseases: clinicalResponse.data.diseases ?? "",
            surgeries: clinicalResponse.data.surgeries ?? "",
            notes: clinicalResponse.data.notes ?? ""
          });
        }

        if (linkResponse?.data) {
          setPublicUrl(linkResponse.data.publicUrl);
          setSlug(linkResponse.data.slug);
          setPublicEnabled(linkResponse.data.enabled);
        }

        if (qrResponse?.data?.qrSvg) {
          setQrSvg(qrResponse.data.qrSvg);
        }
        if (qrResponse?.data?.qrPngDataUrl) {
          setQrPngDataUrl(qrResponse.data.qrPngDataUrl);
        }
      } catch (err: unknown) {
        if (axios.isAxiosError(err) && err.response?.status === 401) {
          hardLogout();
          navigate("/login");
          return;
        }
        setError(getApiErrorMessage(err, "Erro ao carregar dados."));
      }
    };

    loadData();
  }, [hardLogout, headers, navigate]);

  const saveClinical = async () => {
    if (!headers) return;
    setMessage("");
    setError("");
    try {
      await api.put(
        "/clinical/me",
        {
          ...clinical,
          emergencyContactEmail: clinical.emergencyContactEmail || undefined,
          notes: clinical.notes || undefined
        },
        { headers }
      );
      setMessage("Informacoes clinicas salvas com sucesso.");
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, "Erro ao salvar informacoes clinicas."));
    }
  };

  const savePublicPassword = async () => {
    if (!headers) return;
    setMessage("");
    setError("");
    try {
      await api.put("/public/password", { password: publicPassword }, { headers });
      const [linkResponse, qrResponse] = await Promise.all([
        api.get("/public/link", { headers }),
        api.get("/public/qr", { headers })
      ]);
      setPublicUrl(linkResponse.data.publicUrl);
      setSlug(linkResponse.data.slug);
      setPublicEnabled(linkResponse.data.enabled);
      setQrSvg(qrResponse.data.qrSvg);
      setQrPngDataUrl(qrResponse.data.qrPngDataUrl ?? "");
      setPublicPassword("");
      setMessage("Senha de acesso publico atualizada.");
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, "Erro ao configurar senha publica."));
    }
  };

  const updatePublicStatus = async (enabled: boolean) => {
    if (!headers) return;
    setMessage("");
    setError("");
    try {
      await api.put("/public/status", { enabled }, { headers });
      setPublicEnabled(enabled);
      setMessage(enabled ? "Perfil publico ativado." : "Perfil publico desativado.");
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, "Erro ao atualizar status publico."));
    }
  };

  const loadPrintQr = async () => {
    if (!headers) return;
    try {
      const response = await api.get("/public/print/qr", { headers });
      setPrintQr(response.data.qrSvg);
      setPrintQrPngDataUrl(response.data.qrPngDataUrl ?? "");
      setMessage("Payload de impressao do QR gerado.");
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, "Erro ao gerar impressao de QR."));
    }
  };

  const loadPrintPassword = async () => {
    if (!headers) return;
    try {
      const response = await api.post("/public/print/password", { publicPassword: printPassword }, { headers });
      setPrintPasswordCard(response.data);
      setMessage("Payload de impressao da senha gerado.");
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, "Erro ao gerar impressao da senha."));
    }
  };

  const deleteAccount = async () => {
    if (!headers) return;
    const ok = window.confirm("Tem certeza que deseja excluir sua conta? Essa acao e irreversivel.");
    if (!ok) return;
    try {
      await api.delete("/auth/me", { headers, data: { password: deletePassword } });
      await logout();
      navigate("/login", { replace: true });
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, "Erro ao excluir conta."));
    }
  };

  return (
    <main className="shell dashboard-shell">
      <header className="topbar card">
        <div>
          <p className="kicker">MedRecords</p>
          <h1>Dashboard Clinico</h1>
        </div>
        <button className="ghost" onClick={() => logout().then(() => navigate("/login"))}>
          Sair
        </button>
      </header>

      {message ? <p className="success-text">{message}</p> : null}
      {error ? <p className="error-text">{error}</p> : null}

      <section className="card">
        <h2>Informacoes Clinicas</h2>
        <div className="form-grid two-col">
          <label>Nome<input value={clinical.firstName} onChange={(e) => setClinical({ ...clinical, firstName: e.target.value })} /></label>
          <label>Sobrenome<input value={clinical.lastName} onChange={(e) => setClinical({ ...clinical, lastName: e.target.value })} /></label>
          <label>
            Sexo
            <select value={clinical.sex} onChange={(e) => setClinical({ ...clinical, sex: e.target.value as ClinicalForm["sex"] })}>
              <option value="male">Masculino</option>
              <option value="female">Feminino</option>
              <option value="other">Outro</option>
              <option value="prefer_not_to_say">Prefiro nao informar</option>
            </select>
          </label>
          <label>Tipo sanguineo<input value={clinical.bloodType} onChange={(e) => setClinical({ ...clinical, bloodType: e.target.value })} /></label>
          <label>Contato de emergencia (nome)<input value={clinical.emergencyContactName} onChange={(e) => setClinical({ ...clinical, emergencyContactName: e.target.value })} /></label>
          <label>Contato de emergencia (telefone)<input value={clinical.emergencyContactPhone} onChange={(e) => setClinical({ ...clinical, emergencyContactPhone: e.target.value })} /></label>
          <label className="full">Contato de emergencia (email)<input type="email" value={clinical.emergencyContactEmail} onChange={(e) => setClinical({ ...clinical, emergencyContactEmail: e.target.value })} /></label>
          <label className="full">Alergias<textarea value={clinical.allergies} onChange={(e) => setClinical({ ...clinical, allergies: e.target.value })} /></label>
          <label className="full">Medicamentos<textarea value={clinical.medications} onChange={(e) => setClinical({ ...clinical, medications: e.target.value })} /></label>
          <label className="full">Doencas<textarea value={clinical.diseases} onChange={(e) => setClinical({ ...clinical, diseases: e.target.value })} /></label>
          <label className="full">Cirurgias<textarea value={clinical.surgeries} onChange={(e) => setClinical({ ...clinical, surgeries: e.target.value })} /></label>
          <label className="full">Observacoes<textarea value={clinical.notes} onChange={(e) => setClinical({ ...clinical, notes: e.target.value })} /></label>
        </div>
        <button onClick={saveClinical}>Salvar informacoes clinicas</button>
      </section>

      <section className="card">
        <h2>Acesso Publico e QR</h2>
        <div className="form-grid two-col">
          <label className="full">
            Definir/alterar senha publica
            <input type="password" value={publicPassword} onChange={(e) => setPublicPassword(e.target.value)} placeholder="Minimo de 8 caracteres" />
          </label>
          <button onClick={savePublicPassword}>Salvar senha publica</button>
          <label className="status-label">
            <input type="checkbox" checked={publicEnabled} onChange={(e) => updatePublicStatus(e.target.checked)} />
            Perfil publico ativo
          </label>
        </div>

        <div className="public-block">
          <p><strong>Slug:</strong> {slug || "-"}</p>
          <p><strong>Link publico:</strong> {publicUrl || "Configure a senha publica para gerar link."}</p>
          {qrPngDataUrl ? <img className="qr-box" src={qrPngDataUrl} alt="QR code" /> : null}
          {!qrPngDataUrl && qrSvg ? <div className="qr-box" dangerouslySetInnerHTML={{ __html: qrSvg }} /> : null}
        </div>

        <div className="actions-row">
          <button onClick={loadPrintQr}>Gerar payload de impressao do QR</button>
          <div className="inline-input">
            <input
              type="password"
              placeholder="Senha publica para impressao"
              value={printPassword}
              onChange={(e) => setPrintPassword(e.target.value)}
            />
            <button onClick={loadPrintPassword}>Gerar impressao da senha</button>
          </div>
        </div>

        {(printQrPngDataUrl || printQr) ? (
          <div className="print-card">
            <h3>Impressao do QR</h3>
            {printQrPngDataUrl ? <img className="qr-box" src={printQrPngDataUrl} alt="QR para impressao" /> : null}
            {!printQrPngDataUrl && printQr ? <div dangerouslySetInnerHTML={{ __html: printQr }} /> : null}
          </div>
        ) : null}

        {printPasswordCard ? (
          <div className="print-card">
            <h3>Impressao da Senha Publica</h3>
            <p><strong>Link:</strong> {printPasswordCard.publicUrl}</p>
            <p><strong>Senha:</strong> {printPasswordCard.publicPassword}</p>
          </div>
        ) : null}
      </section>

      <section className="card danger-zone">
        <h2>Zona de perigo</h2>
        <p>Exclui permanentemente sua conta e todos os dados relacionados.</p>
        <div className="inline-input">
          <input type="password" placeholder="Confirme sua senha" value={deletePassword} onChange={(e) => setDeletePassword(e.target.value)} />
          <button className="danger" onClick={deleteAccount}>Excluir conta</button>
        </div>
      </section>
    </main>
  );
}
