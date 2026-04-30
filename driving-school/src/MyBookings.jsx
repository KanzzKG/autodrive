import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { apiFetch } from "./api/http.js";

export default function MyBookings() {
  const { t } = useTranslation();

  const [bookings, setBookings] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    setError("");
    try {
      const data = await apiFetch("/api/bookings");
      setBookings(data.bookings);
    } catch (e) {
      setError(e?.message || t("common.error"));
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function removeBooking(id) {
    setBusy(true);
    try {
      await apiFetch(`/api/bookings/${id}`, { method: "DELETE" });
      await load();
    } catch (e) {
      alert(e?.message || t("common.error"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="container">
      <h1 style={{ margin: 0, fontSize: 28 }}>{t("bookings.title")}</h1>
      <p className="muted" style={{ marginTop: 6 }}>
        {bookings.length ? `${bookings.length}` : t("bookings.empty")}
      </p>

      {error ? (
        <div className="card" style={{ padding: 14, marginTop: 14 }}>
          {error}
        </div>
      ) : null}

      <div style={{ marginTop: 16, display: "grid", gap: 12 }}>
        {bookings.map((b) => {
          const d = new Date(b.date);
          const yyyy = d.getUTCFullYear();
          const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
          const dd = String(d.getUTCDate()).padStart(2, "0");
          const day = `${yyyy}-${mm}-${dd}`;
          return (
            <div key={b.id} className="card" style={{ padding: 16 }}>
              <div className="row" style={{ justifyContent: "space-between" }}>
                <div>
                  <div style={{ fontWeight: 800 }}>{b.instructor.name}</div>
                  <div className="muted" style={{ fontSize: 14, marginTop: 4 }}>
                    {t("bookings.date")}: {day} · {t("bookings.time")}: {b.timeSlot}
                  </div>
                </div>
                <button
                  className="btn btnDanger"
                  onClick={() => removeBooking(b.id)}
                  disabled={busy}
                  type="button"
                >
                  {t("bookings.remove")}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}