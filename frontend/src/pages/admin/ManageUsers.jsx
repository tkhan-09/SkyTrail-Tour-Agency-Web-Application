import { useState, useEffect } from "react";
import { AdminLayout } from "./Dashboard";
import axios from "../../api/axios";

const DEMO_USERS = [
  { id: 1, name: "Rafiq Ahmed", email: "rafiq@example.com", role: "user", created_at: "2025-01-15", bookings_count: 3 },
  { id: 2, name: "Nusrat Jahan", email: "nusrat@example.com", role: "user", created_at: "2025-02-03", bookings_count: 1 },
  { id: 3, name: "Admin User", email: "admin@touragency.com", role: "admin", created_at: "2024-12-01", bookings_count: 0 },
  { id: 4, name: "Tariq Islam", email: "tariq@example.com", role: "user", created_at: "2025-03-22", bookings_count: 2 },
  { id: 5, name: "Sadia Khanam", email: "sadia@example.com", role: "user", created_at: "2025-04-10", bookings_count: 1 },
];

const RoleBadge = ({ role }) => (
  <span style={{
    background: role === "admin" ? "#312E8140" : "#1E264040",
    color: role === "admin" ? "#C4B5FD" : "#7DD3FC",
    border: `1px solid ${role === "admin" ? "#312E81" : "#1D4ED8"}`,
    borderRadius: 6, padding: "2px 10px", fontSize: 11, fontWeight: 600, textTransform: "capitalize"
  }}>{role}</span>
);

const formatDate = (d) => {
  try { return new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }); }
  catch { return d; }
};

export default function ManageUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    axios.get("/admin/users")
      .then(r => setUsers(r.data))
      .catch(() => setUsers(DEMO_USERS))
      .finally(() => setLoading(false));
  }, []);

  const filtered = users.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  const thStyle = { padding: "10px 14px", textAlign: "left", fontSize: 11, color: "#4A5568", fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", borderBottom: "1px solid #1E2230" };
  const tdStyle = { padding: "13px 14px", fontSize: 13, color: "#CBD5E1", borderBottom: "1px solid #1A1D27", verticalAlign: "middle" };

  const initials = (name) => name.split(" ").map(p => p[0]).join("").slice(0, 2).toUpperCase();
  const avatarColors = ["#1D4ED8", "#166534", "#312E81", "#7C2D12", "#065F46"];

  return (
    <AdminLayout>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 28 }}>
        <div>
          <div style={{ fontSize: 11, letterSpacing: "0.15em", color: "#4A5568", textTransform: "uppercase", marginBottom: 8 }}>Admin</div>
          <h1 style={{ fontSize: 28, fontWeight: 700, color: "#E2E8F0", margin: 0 }}>Manage Users</h1>
        </div>
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search by name or email…"
          style={{
            background: "#111318", border: "1px solid #2D3448", borderRadius: 10,
            padding: "9px 16px", color: "#E2E8F0", fontSize: 13, width: 260,
            fontFamily: "inherit", outline: "none"
          }}
        />
      </div>

      {/* Summary */}
      <div style={{ display: "flex", gap: 20, marginBottom: 20 }}>
        {[
          { label: "Total Users", value: users.length },
          { label: "Admins", value: users.filter(u => u.role === "admin").length },
          { label: "Regular Users", value: users.filter(u => u.role === "user").length },
        ].map(s => (
          <div key={s.label} style={{
            background: "#111318", border: "1px solid #1E2230", borderRadius: 10,
            padding: "14px 20px", display: "flex", gap: 10, alignItems: "center"
          }}>
            <span style={{ fontSize: 20, fontWeight: 700, color: "#E2E8F0" }}>{s.value}</span>
            <span style={{ fontSize: 12, color: "#4A5568" }}>{s.label}</span>
          </div>
        ))}
      </div>

      <div style={{ background: "#111318", border: "1px solid #1E2230", borderRadius: 14, overflow: "hidden" }}>
        {loading ? (
          <div style={{ padding: 40, textAlign: "center", color: "#4A5568", fontSize: 14 }}>Loading users…</div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: 40, textAlign: "center", color: "#4A5568", fontSize: 14 }}>No users found.</div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                {["User", "Email", "Role", "Join Date", "Bookings"].map(h => (
                  <th key={h} style={thStyle}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((user, i) => (
                <tr key={user.id}
                  onMouseEnter={e => e.currentTarget.style.background = "#13161E"}
                  onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                >
                  <td style={tdStyle}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div style={{
                        width: 34, height: 34, borderRadius: "50%",
                        background: avatarColors[i % avatarColors.length],
                        display: "flex", alignItems: "center", justifyContent: "center",
                        fontSize: 12, fontWeight: 700, color: "#fff", flexShrink: 0
                      }}>{initials(user.name)}</div>
                      <span style={{ fontWeight: 600, color: "#E2E8F0" }}>{user.name}</span>
                    </div>
                  </td>
                  <td style={{ ...tdStyle, color: "#94A3B8" }}>{user.email}</td>
                  <td style={tdStyle}><RoleBadge role={user.role} /></td>
                  <td style={{ ...tdStyle, fontSize: 12, color: "#64748B" }}>{formatDate(user.created_at)}</td>
                  <td style={{ ...tdStyle, textAlign: "center" }}>
                    <span style={{
                      display: "inline-block", minWidth: 28, padding: "2px 8px",
                      background: user.bookings_count > 0 ? "#1E264060" : "transparent",
                      color: user.bookings_count > 0 ? "#7DD3FC" : "#4A5568",
                      borderRadius: 6, fontSize: 13, fontWeight: 600
                    }}>{user.bookings_count}</span>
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
