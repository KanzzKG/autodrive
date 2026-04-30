import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "./providers/AuthProvider.jsx";

export default function Login() {
  const { t } = useTranslation();
  const auth = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function login() {
    setError("");
    setBusy(true);
    try {
      await auth.login({ email, password });
      navigate("/dashboard");
    } catch (e) {
      setError(e?.message || t("common.error"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="container">
      <div className="card" style={{ padding: 20, maxWidth: 520, margin: "32px auto" }}>
        <h1 style={{ margin: 0, fontSize: 28 }}>{t("auth.loginTitle")}</h1>
        <p className="muted" style={{ marginTop: 6 }}>
          {t("appName")}
        </p>

        <div style={{ marginTop: 16 }} className="grid2">
          <div>
            <label className="muted" style={{ fontSize: 13 }}>
              {t("auth.email")}
            </label>
            <input className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <label className="muted" style={{ fontSize: 13 }}>
              {t("auth.password")}
            </label>
            <input
              className="input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
        </div>

        {error ? (
          <div
            className="card"
            style={{
              marginTop: 14,
              padding: 12,
              borderColor: "rgba(239, 68, 68, 0.35)",
              background: "rgba(239, 68, 68, 0.10)",
            }}
          >
            {error}
          </div>
        ) : null}

        <div className="row" style={{ marginTop: 16, justifyContent: "space-between" }}>
          <button className="btn btnPrimary" onClick={login} disabled={busy} type="button">
            {t("auth.loginCta")}
          </button>
          <Link to="/register" className="btn btnGhost">
            {t("auth.toRegister")}
          </Link>
        </div>
      </div>
    </div>
  );
}