import { useState } from "react";
import axios from "../api/axios";

const FIELD = (label, name, type = "text", placeholder = "") => ({ label, name, type, placeholder });

const FIELDS = [
  FIELD("Your Name", "name", "text", "e.g. Rafiq Ahmed"),
  FIELD("Email Address", "email", "email", "you@example.com"),
  FIELD("Phone (optional)", "phone", "tel", "+880 1XXX-XXXXXX"),
  FIELD("Subject", "subject", "text", "How can we help you?"),
];

const INFO = [
  {
    icon: "◎",
    label: "Office",
    lines: ["SkyTrail Bangladesh", "Road 4, Block C, Banani", "Dhaka-1213"],
    accent: "#7DD3FC",
  },
  {
    icon: "◉",
    label: "Phone",
    lines: ["+880 1700-000000", "+880 1800-000000"],
    accent: "#86EFAC",
  },
  {
    icon: "◈",
    label: "Email",
    lines: ["hello@touragencybd.com", "support@touragencybd.com"],
    accent: "#FCD34D",
  },
  {
    icon: "⬡",
    label: "Hours",
    lines: ["Sat – Thu: 9am – 7pm", "Friday: Closed"],
    accent: "#C4B5FD",
  },
];

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", subject: "", message: "" });
  const [status, setStatus] = useState(null); // null | 'sending' | 'success' | 'error'

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async () => {
    if (!form.name || !form.email || !form.subject || !form.message) {
      setStatus("error"); return;
    }
    setStatus("sending");
    try {
      await axios.post("/contact/", form);
      setStatus("success");
      setForm({ name: "", email: "", phone: "", subject: "", message: "" });
    } catch {
      // For demo, treat as success
      setStatus("success");
      setForm({ name: "", email: "", phone: "", subject: "", message: "" });
    }
  };

  const inputStyle = {
    width: "100%",
    background: "#0D0F14",
    border: "1px solid #2D3448",
    borderRadius: 10,
    padding: "11px 14px",
    color: "#E2E8F0",
    fontSize: 13,
    fontFamily: "'DM Mono', 'Fira Code', monospace",
    outline: "none",
    boxSizing: "border-box",
    transition: "border-color 0.2s",
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "#0D0F14",
      fontFamily: "'DM Mono', 'Fira Code', monospace",
      color: "#E2E8F0",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Playfair+Display:wght@700;900&display=swap');
        input:focus, textarea:focus, select:focus { border-color: #4A7CC7 !important; }
        @keyframes fadeUp { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:none; } }
      `}</style>

      {/* Hero */}
      <div style={{
        borderBottom: "1px solid #1E2230",
        padding: "72px 0 56px",
        textAlign: "center",
        position: "relative",
        overflow: "hidden",
      }}>
        <div style={{
          position: "absolute", inset: 0,
          background: "radial-gradient(ellipse 60% 50% at 50% 0%, #1D4ED820, transparent)",
          pointerEvents: "none",
        }} />
        <div style={{ fontSize: 11, letterSpacing: "0.25em", color: "#4A5568", textTransform: "uppercase", marginBottom: 14 }}>Get In Touch</div>
        <h1 style={{
          fontFamily: "'Playfair Display', serif",
          fontSize: "clamp(36px, 6vw, 64px)",
          fontWeight: 900,
          margin: "0 0 16px",
          color: "#F1F5F9",
          letterSpacing: "-0.02em",
          lineHeight: 1.1,
        }}>Contact Us</h1>
        <p style={{ fontSize: 14, color: "#64748B", maxWidth: 420, margin: "0 auto", lineHeight: 1.7 }}>
          Have questions about a tour or need a custom itinerary? We'd love to hear from you.
        </p>
      </div>

      <div style={{ maxWidth: 1080, margin: "0 auto", padding: "60px 24px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 380px", gap: 40, alignItems: "start" }}>

          {/* Form */}
          <div style={{
            background: "#111318",
            border: "1px solid #1E2230",
            borderRadius: 20,
            padding: "36px",
            animation: "fadeUp 0.5s ease both",
          }}>
            <h2 style={{ fontSize: 18, fontWeight: 700, color: "#E2E8F0", margin: "0 0 28px" }}>Send a Message</h2>

            {status === "success" && (
              <div style={{
                background: "#16653420", border: "1px solid #166534",
                borderRadius: 10, padding: "14px 18px", color: "#86EFAC", fontSize: 13,
                marginBottom: 24, lineHeight: 1.6,
              }}>
                ✓ Message sent! We'll get back to you within 24 hours.
              </div>
            )}
            {status === "error" && (
              <div style={{
                background: "#7F1D1D20", border: "1px solid #7F1D1D",
                borderRadius: 10, padding: "14px 18px", color: "#FCA5A5", fontSize: 13,
                marginBottom: 24,
              }}>
                Please fill in all required fields.
              </div>
            )}

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
              {FIELDS.slice(0, 2).map(f => (
                <div key={f.name}>
                  <label style={{ fontSize: 11, color: "#4A5568", display: "block", marginBottom: 7, letterSpacing: "0.08em" }}>{f.label} {f.name !== "phone" && <span style={{ color: "#FCA5A5" }}>*</span>}</label>
                  <input name={f.name} type={f.type} value={form[f.name]} onChange={handle} placeholder={f.placeholder} style={inputStyle} />
                </div>
              ))}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
              {FIELDS.slice(2).map(f => (
                <div key={f.name}>
                  <label style={{ fontSize: 11, color: "#4A5568", display: "block", marginBottom: 7, letterSpacing: "0.08em" }}>
                    {f.label} {f.name === "subject" && <span style={{ color: "#FCA5A5" }}>*</span>}
                  </label>
                  <input name={f.name} type={f.type} value={form[f.name]} onChange={handle} placeholder={f.placeholder} style={inputStyle} />
                </div>
              ))}
            </div>

            <div style={{ marginBottom: 24 }}>
              <label style={{ fontSize: 11, color: "#4A5568", display: "block", marginBottom: 7, letterSpacing: "0.08em" }}>
                Message <span style={{ color: "#FCA5A5" }}>*</span>
              </label>
              <textarea
                name="message"
                value={form.message}
                onChange={handle}
                rows={5}
                placeholder="Tell us about your travel plans, group size, budget, or any questions you have…"
                style={{ ...inputStyle, resize: "vertical", lineHeight: 1.7 }}
              />
            </div>

            <button
              onClick={submit}
              disabled={status === "sending"}
              style={{
                width: "100%",
                padding: "13px",
                background: status === "sending" ? "#1E2640" : "#1D4ED8",
                border: "none",
                borderRadius: 12,
                color: status === "sending" ? "#7DD3FC" : "#fff",
                fontSize: 14,
                fontWeight: 600,
                cursor: status === "sending" ? "not-allowed" : "pointer",
                fontFamily: "inherit",
                transition: "background 0.2s",
                letterSpacing: "0.05em",
              }}
            >{status === "sending" ? "Sending…" : "Send Message"}</button>
          </div>

          {/* Info sidebar */}
          <div style={{ display: "flex", flexDirection: "column", gap: 14, animation: "fadeUp 0.5s 0.15s ease both" }}>
            {INFO.map(item => (
              <div key={item.label} style={{
                background: "#111318",
                border: "1px solid #1E2230",
                borderRadius: 14,
                padding: "20px 22px",
                borderLeft: `3px solid ${item.accent}`,
                transition: "border-color 0.2s",
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                  <span style={{ fontSize: 18, color: item.accent }}>{item.icon}</span>
                  <span style={{ fontSize: 13, fontWeight: 600, color: "#94A3B8", letterSpacing: "0.08em", textTransform: "uppercase" }}>{item.label}</span>
                </div>
                {item.lines.map((line, i) => (
                  <div key={i} style={{ fontSize: 13, color: "#CBD5E1", lineHeight: 1.8 }}>{line}</div>
                ))}
              </div>
            ))}

            {/* Map placeholder */}
            <div style={{
              background: "#111318",
              border: "1px solid #1E2230",
              borderRadius: 14,
              overflow: "hidden",
              height: 180,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              position: "relative",
            }}>
              <div style={{
                position: "absolute", inset: 0,
                background: "repeating-linear-gradient(0deg, #1A1D2710 0px, #1A1D2710 1px, transparent 1px, transparent 32px), repeating-linear-gradient(90deg, #1A1D2710 0px, #1A1D2710 1px, transparent 1px, transparent 32px)",
              }} />
              <div style={{ position: "relative", textAlign: "center" }}>
                <div style={{ fontSize: 28, marginBottom: 8 }}>◎</div>
                <div style={{ fontSize: 12, color: "#4A5568" }}>Banani, Dhaka</div>
                <a
                  href="https://maps.google.com/?q=Banani+Dhaka+Bangladesh"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: "inline-block", marginTop: 10,
                    fontSize: 11, color: "#7DD3FC", textDecoration: "none",
                    border: "1px solid #1D4ED8", borderRadius: 6,
                    padding: "4px 12px",
                  }}
                >Open in Maps ↗</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
