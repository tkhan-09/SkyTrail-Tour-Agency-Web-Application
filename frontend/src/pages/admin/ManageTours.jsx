import { useState, useEffect } from "react";
import { AdminLayout } from "./Dashboard";
import axios from "../../api/axios";

const EMPTY = {
  title: "",
  location: "",
  category: "Adventure",
  price: "",
  available_seats: "",
  duration_days: "",
  description: "",
  tour_date: "",
  image_url: "",
  is_active: true,
};

function Modal({ tour, onClose, onSave }) {
  const [form, setForm] = useState(tour ? { ...tour } : EMPTY);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");

  const handle = (e) => {
    const { name, value } = e.target;
    setForm(f => ({
      ...f,
      [name]: name === "is_active" ? value === "true" : value
    }));
  };

  const submit = async () => {
    if (!form.title || !form.location || !form.price || !form.available_seats || !form.duration_days || !form.tour_date) {
      setErr("Title, location, price, seats, duration, tour date — সব required।");
      return;
    }
    setSaving(true); setErr("");
    try {
      const payload = {
        ...form,
        price: parseFloat(form.price),
        available_seats: parseInt(form.available_seats),
        duration_days: parseInt(form.duration_days),
      };
      if (form.id) {
        const r = await axios.put(`/tours/${form.id}`, payload);
        onSave(r.data, "edit");
      } else {
        const r = await axios.post("/tours/", payload);
        onSave(r.data, "add");
      }
    } catch (e) {
      const detail = e.response?.data?.detail;
      setErr(typeof detail === "string" ? detail : JSON.stringify(detail) || "Failed to save.");
    } finally { setSaving(false); }
  };

  const inputStyle = {
    width: "100%", background: "#0D0F14", border: "1px solid #2D3448",
    borderRadius: 8, padding: "10px 12px", color: "#E2E8F0", fontSize: 13,
    fontFamily: "inherit", boxSizing: "border-box", outline: "none"
  };

  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", zIndex: 200,
      display: "flex", alignItems: "center", justifyContent: "center"
    }} onClick={onClose}>
      <div style={{
        background: "#111318", border: "1px solid #1E2230", borderRadius: 16,
        padding: "28px", width: 500, maxHeight: "90vh", overflowY: "auto"
      }} onClick={e => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: "#E2E8F0", margin: 0 }}>
            {form.id ? "Edit Tour" : "Add New Tour"}
          </h2>
          <button onClick={onClose} style={{ background: "none", border: "none", color: "#64748B", fontSize: 20, cursor: "pointer" }}>×</button>
        </div>

        {err && (
          <div style={{ background: "#2D1515", border: "1px solid #7F1D1D", borderRadius: 8, padding: "10px 12px", color: "#FCA5A5", fontSize: 13, marginBottom: 16 }}>
            {err}
          </div>
        )}

        <div style={{ display: "grid", gap: 14 }}>
          <div>
            <label style={{ fontSize: 12, color: "#64748B", display: "block", marginBottom: 6 }}>Tour Title *</label>
            <input name="title" value={form.title} onChange={handle} placeholder="e.g. Cox's Bazar 3-Day Package" style={inputStyle} />
          </div>

          <div>
            <label style={{ fontSize: 12, color: "#64748B", display: "block", marginBottom: 6 }}>Location *</label>
            <input name="location" value={form.location} onChange={handle} placeholder="e.g. Cox's Bazar" style={inputStyle} />
          </div>

          <div>
            <label style={{ fontSize: 12, color: "#64748B", display: "block", marginBottom: 6 }}>Category</label>
            <select name="category" value={form.category} onChange={handle} style={inputStyle}>
              {["Adventure", "Beach", "Mountain", "Wildlife", "Cultural", "Heritage", "Religious"].map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
            <div>
              <label style={{ fontSize: 12, color: "#64748B", display: "block", marginBottom: 6 }}>Price (BDT) *</label>
              <input name="price" type="number" value={form.price} onChange={handle} placeholder="8500" style={inputStyle} />
            </div>
            <div>
              <label style={{ fontSize: 12, color: "#64748B", display: "block", marginBottom: 6 }}>Seats *</label>
              <input name="available_seats" type="number" value={form.available_seats} onChange={handle} placeholder="20" style={inputStyle} />
            </div>
            <div>
              <label style={{ fontSize: 12, color: "#64748B", display: "block", marginBottom: 6 }}>Duration (days) *</label>
              <input name="duration_days" type="number" value={form.duration_days} onChange={handle} placeholder="3" style={inputStyle} />
            </div>
          </div>

          <div>
            <label style={{ fontSize: 12, color: "#64748B", display: "block", marginBottom: 6 }}>Tour Date *</label>
            <input name="tour_date" type="date" value={form.tour_date || ""} onChange={handle} style={inputStyle} />
          </div>

          <div>
            <label style={{ fontSize: 12, color: "#64748B", display: "block", marginBottom: 6 }}>Image URL</label>
            <input name="image_url" value={form.image_url || ""} onChange={handle} placeholder="https://..." style={inputStyle} />
          </div>

          <div>
            <label style={{ fontSize: 12, color: "#64748B", display: "block", marginBottom: 6 }}>Description</label>
            <textarea name="description" value={form.description || ""} onChange={handle}
              rows={3} placeholder="Tour description..." style={{ ...inputStyle, resize: "vertical" }} />
          </div>

          <div>
            <label style={{ fontSize: 12, color: "#64748B", display: "block", marginBottom: 6 }}>Status</label>
            <select name="is_active" value={String(form.is_active)} onChange={handle} style={inputStyle}>
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>
          </div>
        </div>

        <div style={{ display: "flex", gap: 10, marginTop: 24, justifyContent: "flex-end" }}>
          <button onClick={onClose} style={{
            padding: "9px 18px", background: "none", border: "1px solid #2D3448",
            borderRadius: 8, color: "#94A3B8", fontSize: 13, cursor: "pointer", fontFamily: "inherit"
          }}>Cancel</button>
          <button onClick={submit} disabled={saving} style={{
            padding: "9px 18px", background: "#1D4ED8", border: "none",
            borderRadius: 8, color: "#fff", fontSize: 13, cursor: "pointer", fontFamily: "inherit",
            opacity: saving ? 0.6 : 1
          }}>{saving ? "Saving…" : "Save Tour"}</button>
        </div>
      </div>
    </div>
  );
}

const statusBadge = (isActive) => {
  const [bg, color] = isActive ? ["#166534", "#86EFAC"] : ["#374151", "#9CA3AF"];
  return (
    <span style={{ background: bg + "40", color, border: `1px solid ${bg}`, borderRadius: 6, padding: "2px 10px", fontSize: 11, fontWeight: 600 }}>
      {isActive ? "Active" : "Inactive"}
    </span>
  );
};

export default function ManageTours() {
  const [tours, setTours] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    axios.get("/tours/")
      .then(r => setTours(r.data))
      .catch(() => setTours([]))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = (tour, mode) => {
    if (mode === "add") setTours(t => [tour, ...t]);
    else setTours(t => t.map(x => x.id === tour.id ? tour : x));
    setModal(null);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this tour?")) return;
    setDeleting(id);
    try {
      await axios.delete(`/tours/${id}`);
      setTours(t => t.filter(x => x.id !== id));
    } catch { alert("Delete failed."); }
    finally { setDeleting(null); }
  };

  const thStyle = { padding: "10px 14px", textAlign: "left", fontSize: 11, color: "#4A5568", fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", borderBottom: "1px solid #1E2230" };
  const tdStyle = { padding: "13px 14px", fontSize: 13, color: "#CBD5E1", borderBottom: "1px solid #1A1D27" };

  return (
    <AdminLayout>
      {modal !== null && (
        <Modal tour={modal === "add" ? null : modal} onClose={() => setModal(null)} onSave={handleSave} />
      )}

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 28 }}>
        <div>
          <div style={{ fontSize: 11, letterSpacing: "0.15em", color: "#4A5568", textTransform: "uppercase", marginBottom: 8 }}>Admin</div>
          <h1 style={{ fontSize: 28, fontWeight: 700, color: "#E2E8F0", margin: 0 }}>Manage Tours</h1>
        </div>
        <button onClick={() => setModal("add")} style={{
          display: "flex", alignItems: "center", gap: 8, padding: "10px 20px",
          background: "#1D4ED8", border: "none", borderRadius: 10, color: "#fff",
          fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "inherit"
        }}>+ Add Tour</button>
      </div>

      <div style={{ background: "#111318", border: "1px solid #1E2230", borderRadius: 14, overflow: "hidden" }}>
        {loading ? (
          <div style={{ padding: 40, textAlign: "center", color: "#4A5568", fontSize: 14 }}>Loading tours…</div>
        ) : tours.length === 0 ? (
          <div style={{ padding: 40, textAlign: "center", color: "#4A5568", fontSize: 14 }}>No tours found.</div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                {["Title", "Location", "Category", "Price", "Seats", "Duration", "Date", "Status", "Actions"].map(h => (
                  <th key={h} style={thStyle}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tours.map(tour => (
                <tr key={tour.id}
                  onMouseEnter={e => e.currentTarget.style.background = "#13161E"}
                  onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                >
                  <td style={{ ...tdStyle, fontWeight: 600, color: "#E2E8F0" }}>{tour.title}</td>
                  <td style={tdStyle}>{tour.location}</td>
                  <td style={tdStyle}>{tour.category || "—"}</td>
                  <td style={{ ...tdStyle, color: "#86EFAC" }}>৳{Number(tour.price).toLocaleString()}</td>
                  <td style={tdStyle}>{tour.available_seats}</td>
                  <td style={tdStyle}>{tour.duration_days} days</td>
                  <td style={tdStyle}>{tour.tour_date}</td>
                  <td style={tdStyle}>{statusBadge(tour.is_active)}</td>
                  <td style={tdStyle}>
                    <div style={{ display: "flex", gap: 8 }}>
                      <button onClick={() => setModal(tour)} style={{
                        padding: "5px 12px", background: "#1E2640", border: "1px solid #2D3A6B",
                        borderRadius: 6, color: "#7DD3FC", fontSize: 12, cursor: "pointer", fontFamily: "inherit"
                      }}>Edit</button>
                      <button onClick={() => handleDelete(tour.id)} disabled={deleting === tour.id} style={{
                        padding: "5px 12px", background: "#2D1515", border: "1px solid #7F1D1D",
                        borderRadius: 6, color: "#FCA5A5", fontSize: 12, cursor: "pointer", fontFamily: "inherit",
                        opacity: deleting === tour.id ? 0.5 : 1
                      }}>{deleting === tour.id ? "…" : "Delete"}</button>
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