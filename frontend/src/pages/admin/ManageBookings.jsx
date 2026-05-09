import { useState, useEffect } from "react";
import { AdminLayout } from "./Dashboard";
import axios from "../../api/axios";

const STATUS_COLORS = {
  pending:   { bg: "#78350F40", color: "#FCD34D", border: "#78350F" },
  confirmed: { bg: "#16653440", color: "#86EFAC", border: "#166534" },
  cancelled: { bg: "#7F1D1D40", color: "#FCA5A5", border: "#7F1D1D" },
  completed: { bg: "#1E264060", color: "#7DD3FC", border: "#1D4ED8" },
};

const Badge = ({ status }) => {
  const s = STATUS_COLORS[status] || STATUS_COLORS.pending;
  return (
    <span style={{
      background: s.bg, color: s.color, border: `1px solid ${s.border}`,
      borderRadius: 6, padding: "2px 10px", fontSize: 11, fontWeight: 600,
      textTransform: "capitalize",
    }}>{status}</span>
  );
};

const FILTERS = ["all", "pending", "confirmed", "cancelled", "completed"];

const fmtDate = (d) => {
  if (!d) return "—";
  try { return new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }); }
  catch { return d; }
};

export default function ManageBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [acting, setActing] = useState(null);

  useEffect(() => {
    axios.get("/bookings/")          // ← admin-only endpoint in router
      .then(r => setBookings(r.data))
      .catch(e => {
        setError(e.response?.data?.detail || "Failed to load bookings.");
        setBookings([]);
      })
      .finally(() => setLoading(false));
  }, []);

  const updateStatus = async (id, status) => {
    setActing(id + status);
    try {
      const r = await axios.patch(`/bookings/${id}/status`, { status });
      setBookings(b => b.map(x => x.id === id ? r.data : x));
    } catch {
      setBookings(b => b.map(x => x.id === id ? { ...x, status } : x));
    } finally {
      setActing(null);
    }
  };

  const filtered = filter === "all"
    ? bookings
    : bookings.filter(b => b.status === filter);

  const thStyle = {
    padding: "10px 14px", textAlign: "left", fontSize: 11,
    color: "#4A5568", fontWeight: 600, letterSpacing: "0.1em",
    textTransform: "uppercase", borderBottom: "1px solid #1E2230",
  };
  const tdStyle = {
    padding: "13px 14px", fontSize: 13, color: "#CBD5E1",
    borderBottom: "1px solid #1A1D27", verticalAlign: "middle",
  };

  return (
    <AdminLayout>
      <div style={{ marginBottom: 28 }}>
        <div style={{ fontSize: 11, letterSpacing: "0.15em", color: "#4A5568", textTransform: "uppercase", marginBottom: 8 }}>Admin</div>
        <h1 style={{ fontSize: 28, fontWeight: 700, color: "#E2E8F0", margin: 0 }}>Manage Bookings</h1>
      </div>

      {/* Filter tabs */}
      <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
        {FILTERS.map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{
            padding: "6px 16px", borderRadius: 8, border: "1px solid",
            borderColor: filter === f ? "#1D4ED8" : "#1E2230",
            background: filter === f ? "#1E2640" : "transparent",
            color: filter === f ? "#7DD3FC" : "#64748B",
            fontSize: 12, fontWeight: filter === f ? 600 : 400,
            cursor: "pointer", fontFamily: "inherit", textTransform: "capitalize",
          }}>{f}</button>
        ))}
        <span style={{ marginLeft: "auto", fontSize: 12, color: "#4A5568", alignSelf: "center" }}>
          {filtered.length} booking{filtered.length !== 1 ? "s" : ""}
        </span>
      </div>

      <div style={{ background: "#111318", border: "1px solid #1E2230", borderRadius: 14, overflow: "hidden" }}>
        {loading && (
          <div style={{ padding: 40, textAlign: "center", color: "#4A5568", fontSize: 14 }}>Loading bookings…</div>
        )}
        {!loading && error && (
          <div style={{ padding: 40, textAlign: "center", color: "#FCA5A5", fontSize: 14 }}>{error}</div>
        )}
        {!loading && !error && filtered.length === 0 && (
          <div style={{ padding: 40, textAlign: "center", color: "#4A5568", fontSize: 14 }}>No bookings found.</div>
        )}
        {!loading && !error && filtered.length > 0 && (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                {["User", "Tour", "Persons", "Total", "Status", "Date", "Actions"].map(h => (
                  <th key={h} style={thStyle}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(b => (
                <tr key={b.id}
                  onMouseEnter={e => e.currentTarget.style.background = "#13161E"}
                  onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                >
                  {/* User */}
                  <td style={tdStyle}>
                    <div style={{ fontWeight: 600, color: "#E2E8F0", fontSize: 13 }}>
                      {b.user_name || b.contact_name || "—"}
                    </div>
                    <div style={{ fontSize: 11, color: "#4A5568" }}>
                      {b.user_email || b.contact_email || "—"}
                    </div>
                  </td>

                  {/* Tour */}
                  <td style={{ ...tdStyle, maxWidth: 180 }}>
                    <div style={{ fontSize: 12, color: "#94A3B8", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {b.tour_title || `Tour #${b.tour_id}`}
                    </div>
                  </td>

                  {/* Persons */}
                  <td style={{ ...tdStyle, textAlign: "center" }}>{b.num_persons}</td>

                  {/* Total */}
                  <td style={{ ...tdStyle, color: "#86EFAC", fontWeight: 600 }}>
                    ৳{Number(b.total_price).toLocaleString()}
                  </td>

                  {/* Status */}
                  <td style={tdStyle}><Badge status={b.status} /></td>

                  {/* Date */}
                  <td style={{ ...tdStyle, fontSize: 11, color: "#4A5568" }}>
                    {fmtDate(b.created_at)}
                  </td>

                  {/* Actions */}
                  <td style={tdStyle}>
                    <div style={{ display: "flex", gap: 6 }}>
                      {b.status === "pending" && (
                        <button onClick={() => updateStatus(b.id, "confirmed")}
                          disabled={!!acting}
                          style={{
                            padding: "5px 10px", background: "#16653440", border: "1px solid #166534",
                            borderRadius: 6, color: "#86EFAC", fontSize: 11, cursor: "pointer",
                            fontFamily: "inherit", opacity: acting ? 0.5 : 1,
                          }}>Confirm</button>
                      )}
                      {(b.status === "pending" || b.status === "confirmed") && (
                        <button onClick={() => updateStatus(b.id, "cancelled")}
                          disabled={!!acting}
                          style={{
                            padding: "5px 10px", background: "#7F1D1D40", border: "1px solid #7F1D1D",
                            borderRadius: 6, color: "#FCA5A5", fontSize: 11, cursor: "pointer",
                            fontFamily: "inherit", opacity: acting ? 0.5 : 1,
                          }}>Cancel</button>
                      )}
                      {(b.status === "cancelled" || b.status === "completed") && (
                        <span style={{ fontSize: 11, color: "#2D3448" }}>—</span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </AdminLayout>
  );
}