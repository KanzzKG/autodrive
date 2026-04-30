import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { apiFetch } from "./api/http.js";

export default function Dashboard() {
  const { t } = useTranslation();

  const times = useMemo(
    () => ["09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00"],
    [],
  );

  const [selectedDate, setSelectedDate] = useState("");
  const [instructors, setInstructors] = useState([]);
  const [myBookings, setMyBookings] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    setError("");
    try {
      const [ins, bookings] = await Promise.all([
        apiFetch("/api/instructors"),
        apiFetch("/api/bookings"),
      ]);
      setInstructors(ins.instructors);
      setMyBookings(bookings.bookings);
    } catch (e) {
      setError(e?.message || t("common.error"));
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function book(instructorId, timeSlot) {
    if (!selectedDate) {
      alert(t("dashboard.bookErrorPickDate"));
      return;
    }
    setBusy(true);
    try {
      await apiFetch("/api/bookings", {
        method: "POST",
        body: { instructorId, date: selectedDate, timeSlot },
      });
      await load();
      alert(t("dashboard.bookSuccess"));
    } catch (e) {
      alert(e?.message || t("common.error"));
    } finally {
      setBusy(false);
    }
  }

  const takenSet = useMemo(() => {
    const set = new Set();
    for (const b of myBookings) {
      const d = new Date(b.date);
      const yyyy = d.getUTCFullYear();
      const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
      const dd = String(d.getUTCDate()).padStart(2, "0");
      const day = `${yyyy}-${mm}-${dd}`;
      set.add(`${b.instructor.id}|${day}|${b.timeSlot}`);
    }
    return set;
  }, [myBookings]);

  return (
    <div className="container">
      <div className="row" style={{ justifyContent: "space-between", alignItems: "end" }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 28 }}>{t("dashboard.title")}</h1>
          <p className="muted" style={{ marginTop: 6 }}>
            {t("dashboard.pickDate")}
          </p>
        </div>
        <div style={{ width: 220 }}>
          <input
            className="input"
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
          />
        </div>
      </div>

      {error ? (
        <div className="card" style={{ padding: 14, marginTop: 14 }}>
          {error}
        </div>
      ) : null}

      <div style={{ marginTop: 16, display: "grid", gridTemplateColumns: "repeat(12, 1fr)", gap: 16 }}>
        {instructors.map((inst) => (
          <section
            key={inst.id}
            className="card"
            style={{ gridColumn: "span 6", padding: 16, minHeight: 180 }}
          >
            <div className="row" style={{ justifyContent: "space-between" }}>
              <div>
                <h2 style={{ margin: 0, fontSize: 20 }}>{inst.name}</h2>
                <div className="muted" style={{ marginTop: 4 }}>
                  {t("dashboard.pricePerHour", { price: inst.priceKgs })}
                </div>
              </div>
            </div>

            <div className="row" style={{ marginTop: 14 }}>
              {times.map((timeSlot) => {
                const key = `${inst.id}|${selectedDate || "none"}|${timeSlot}`;
                const taken = selectedDate ? takenSet.has(key) : false;
                return (
                  <button
                    key={timeSlot}
                    className={`btn ${taken ? "btnGhost" : "btnPrimary"}`}
                    style={{ padding: "8px 10px", opacity: taken ? 0.55 : 1 }}
                    disabled={busy || taken || !selectedDate}
                    onClick={() => book(inst.id, timeSlot)}
                    type="button"
                    title={taken ? t("dashboard.taken") : timeSlot}
                  >
                    {taken ? t("dashboard.taken") : timeSlot}
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}