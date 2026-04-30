import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "../providers/AuthProvider.jsx";
import { applyTheme, getInitialTheme } from "../theme.js";

function cx(...parts) {
  return parts.filter(Boolean).join(" ");
}

export default function Layout() {
  const { t, i18n } = useTranslation();
  const auth = useAuth();
  const navigate = useNavigate();

  const theme = getInitialTheme();

  function setLang(next) {
    i18n.changeLanguage(next);
    try {
      localStorage.setItem("lang", next);
    } catch {
      // ignore
    }
  }

  function toggleTheme() {
    applyTheme(theme === "dark" ? "light" : "dark");
    navigate(0);
  }

  return (
    <div style={{ padding: 24 }}>
      <div className="container">
        <header
          className="card"
          style={{
            padding: 16,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          <div className="row" style={{ gap: 10 }}>
            <Link to="/" style={{ fontWeight: 800, letterSpacing: 0.2 }}>
              {t("appName")}
            </Link>
            {auth.isAuthed ? (
              <nav className="row" style={{ gap: 10 }}>
                <NavLink
                  to="/dashboard"
                  className={({ isActive }) => cx("btn", "btnGhost", isActive && "btnPrimary")}
                  style={{ padding: "8px 10px", borderRadius: 12 }}
                >
                  {t("nav.dashboard")}
                </NavLink>
                <NavLink
                  to="/bookings"
                  className={({ isActive }) => cx("btn", "btnGhost", isActive && "btnPrimary")}
                  style={{ padding: "8px 10px", borderRadius: 12 }}
                >
                  {t("nav.myBookings")}
                </NavLink>
              </nav>
            ) : null}
          </div>

          <div className="row">
            <button className="btn btnGhost" onClick={toggleTheme} type="button">
              {t("common.theme")}: {theme === "dark" ? t("common.dark") : t("common.light")}
            </button>

            <select
              className="input"
              value={i18n.language}
              onChange={(e) => setLang(e.target.value)}
              style={{ width: 140 }}
            >
              <option value="ru">RU</option>
              <option value="en">EN</option>
            </select>

            {auth.isAuthed ? (
              <>
                <span className="muted" style={{ fontSize: 14 }}>
                  {auth.me?.email}
                </span>
                <button
                  className="btn btnDanger"
                  onClick={() => {
                    auth.logout();
                    navigate("/");
                  }}
                  type="button"
                >
                  {t("nav.logout")}
                </button>
              </>
            ) : (
              <>
                <NavLink to="/" className="btn btnGhost">
                  {t("nav.login")}
                </NavLink>
                <NavLink to="/register" className="btn btnPrimary">
                  {t("nav.register")}
                </NavLink>
              </>
            )}
          </div>
        </header>

        <main style={{ marginTop: 18 }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}

