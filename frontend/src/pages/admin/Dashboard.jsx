import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import axios from "../../api/axios";

const NAV = [
  { label: "Dashboard", icon: "⬡", path: "/admin" },
  { label: "Tours",     icon: "◈", path: "/admin/tours" },
  { label: "Bookings",  icon: "◉", path: "/admin/bookings" },
  { label: "Users",     icon: "◎", path: "/admin/users" },
  { label: "Messages",  icon: "✉", path: "/admin/messages" },  // ← নতুন
];

export function AdminLayout({ children }) {
  const location = useLocation();
  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#0D0F14", fontFamily: "'DM Mono', 'Fira Code', monospace" }}>
      {/* Sidebar */}
      <aside style={{
        width: 220, background: "#111318", borderRight: "1px solid #1E2230",
        display: "flex", flexDirection: "column", padding: "0",
        position: "fixed", top: 0, left: 0, height: "100vh", zIndex: 100
      }}>
        <div style={{ padding: "28px 24px 20px", borderBottom: "1px solid #1E2230" }}>
          <div style={{ fontSize: 11, letterSpacing: "0.2em", color: "#4A5568", textTransform: "uppercase", marginBottom: 6 }}>SkyTrail</div>
          <div style={{ fontSize: 18, fontWeight: 700, color: "#E2E8F0", letterSpacing: "-0.02em" }}>Admin Panel</div>
        </div>
        <nav style={{ padding: "16px 12px", flex: 1 }}>
          {NAV.map(item => {
            const active = location.pathname === item.path;
            return (
              <Link key={item.path} to={item.path} style={{
                display: "flex", alignItems: "center", gap: 12,
                padding: "10px 12px", borderRadius: 8, marginBottom: 4,
                textDecoration: "none",
                background: active ? "#1E2640" : "transparent",
                color: active ? "#7DD3FC" : "#94A3B8",
                fontSize: 13, fontWeight: active ? 600 : 400,
                transition: "all 0.15s",
                borderLeft: active ? "2px solid #7DD3FC" : "2px solid transparent"
              }}>
                <span style={{ fontSize: 16 }}>{item.icon}</span>
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div style={{ padding: "16px 24px", borderTop: "1px solid #1E2230" }}>
          <Link to="/" style={{ fontSize: 12, color: "#4A5568", textDecoration: "none" }}>← Back to Site</Link>
        </div>
      </aside>

      {/* Main content */}
      <main style={{ marginLeft: 220, flex: 1, padding: "32px 36px", minHeight: "100vh" }}>
        {children}
      </main>
    </div>
  );
}

const StatCard = ({ label, value, sub, accent }) => (
  <div style={{
    background: "#111318", border: "1px solid #1E2230", borderRadius: 12,
    padding: "24px", position: "relative", overflow: "hidden"
  }}>
    <div style={{
      position: "absolute", top: 0, left: 0, width: "3px", height: "100%",
      background: accent, borderRadius: "12px 0 0 12px"
    }} />
    <div style={{ fontSize: 28, fontWeight: 700, color: "#E2E8F0", marginBottom: 6 }}>{value}</div>
    <div style={{ fontSize: 13, color: "#94A3B8", marginBottom: 4 }}>{label}</div>
    {sub && <div style={{ fontSize: 11, color: "#4A5568" }}>{sub}</div>}
  </div>
);

export default function Dashboard() {
  const [stats, setStats] = useState({ tours: 0, bookings: 0, pending: 0, users: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get("/admin/stats")
      .then(r => setStats(r.data))
      .catch(() => setStats({ tours: 0, bookings: 0, pending: 0, users: 0 }))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AdminLayout>
      <div style={{ marginBottom: 32 }}>
        <div style={{ fontSize: 11, letterSpacing: "0.15em", color: "#4A5568", textTransform: "uppercase", marginBottom: 8 }}>Overview</div>
        <h1 style={{ fontSize: 28, fontWeight: 700, color: "#E2E8F0", margin: 0 }}>Dashboard</h1>
      </div>

      {loading ? (
        <div style={{ color: "#4A5568", fontSize: 14 }}>Loading stats…</div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 40 }}>
          <StatCard label="Total Tours"     value={stats.tours}    sub="Active packages"        accent="#7DD3FC" />
          <StatCard label="Total Bookings"  value={stats.bookings} sub="All time"               accent="#86EFAC" />
          <StatCard label="Pending"         value={stats.pending}  sub="Awaiting confirmation"  accent="#FCD34D" />
          <StatCard label="Total Users"     value={stats.users}    sub="Registered accounts"    accent="#C4B5FD" />
        </div>
      )}

      <div style={{ fontSize: 11, letterSpacing: "0.15em", color: "#4A5568", textTransform: "uppercase", marginBottom: 16 }}>Quick Actions</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 12 }}>
        {[
          { label: "Manage Tours",     desc: "Add, edit, or remove tour packages",  path: "/admin/tours",     accent: "#7DD3FC" },
          { label: "Manage Bookings",  desc: "Confirm or cancel bookings",           path: "/admin/bookings",  accent: "#86EFAC" },
          { label: "Manage Users",     desc: "View registered users",                path: "/admin/users",     accent: "#C4B5FD" },
          { label: "Contact Messages", desc: "View messages from contact form",      path: "/admin/messages",  accent: "#FCD34D" },  // ← নতুন
        ].map(item => (
          <Link key={item.path} to={item.path} style={{
            display: "block", background: "#111318", border: "1px solid #1E2230",
            borderRadius: 12, padding: "20px", textDecoration: "none", transition: "border-color 0.2s"
          }}
            onMouseEnter={e => e.currentTarget.style.borderColor = item.accent}
            onMouseLeave={e => e.currentTarget.style.borderColor = "#1E2230"}
          >
            <div style={{ fontSize: 15, fontWeight: 600, color: item.accent, marginBottom: 6 }}>{item.label}</div>
            <div style={{ fontSize: 12, color: "#64748B" }}>{item.desc}</div>
          </Link>
        ))}
      </div>
    </AdminLayout>
  );
}