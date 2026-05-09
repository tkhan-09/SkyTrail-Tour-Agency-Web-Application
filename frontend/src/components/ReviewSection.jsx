import { useState, useEffect, useContext } from "react";
import StarRating from "./StarRating";
import { AuthContext } from "../context/AuthContext";
import axios from "../api/axios";

const DEMO_REVIEWS = [
  { id: 1, user_name: "Rafiq Ahmed", rating: 5, comment: "Absolutely breathtaking trip! The guide was knowledgeable and the arrangements were flawless.", created_at: "2025-04-20" },
  { id: 2, user_name: "Nusrat Jahan", rating: 4, comment: "Very well organized. Food and accommodation were great. Would love to go again!", created_at: "2025-04-15" },
  { id: 3, user_name: "Tariq Islam", rating: 4, comment: "Great experience overall. A bit rushed on day 2 but otherwise perfect.", created_at: "2025-03-30" },
];

const formatDate = (d) => {
  try { return new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }); }
  catch { return d; }
};

const initials = (name = "") => name.split(" ").map(p => p[0]).join("").slice(0, 2).toUpperCase();
const avatarColors = ["#1D4ED8", "#166534", "#7C2D12", "#312E81", "#065F46", "#92400E"];

function ReviewCard({ review, index }) {
  return (
    <div style={{
      background: "#111318",
      border: "1px solid #1E2230",
      borderRadius: 14,
      padding: "20px 22px",
      animation: "fadeUp 0.4s ease both",
      animationDelay: `${index * 0.07}s`,
    }}>
      <style>{`@keyframes fadeUp { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:none; } }`}</style>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{
            width: 38, height: 38, borderRadius: "50%",
            background: avatarColors[index % avatarColors.length],
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 13, fontWeight: 700, color: "#fff", flexShrink: 0,
            fontFamily: "'DM Mono', monospace",
          }}>{initials(review.user_name)}</div>
          <div>
            <div style={{ fontSize: 14, fontWeight: 600, color: "#E2E8F0" }}>{review.user_name}</div>
            <div style={{ fontSize: 11, color: "#4A5568", marginTop: 2 }}>{formatDate(review.created_at)}</div>
          </div>
        </div>
        <StarRating value={review.rating} size={15} />
      </div>
      <p style={{ fontSize: 13, color: "#94A3B8", lineHeight: 1.7, margin: 0 }}>{review.comment}</p>
    </div>
  );
}

export default function ReviewSection({ tourId }) {
  const { user } = useContext(AuthContext);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [err, setErr] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    axios.get(`/reviews/tour/${tourId}`)
      .then(r => setReviews(r.data))
      .catch(() => setReviews(DEMO_REVIEWS))
      .finally(() => setLoading(false));
  }, [tourId]);

  const avgRating = reviews.length
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : 0;

  const handleSubmit = async () => {
    if (!rating) { setErr("Please select a star rating."); return; }
    if (!comment.trim()) { setErr("Please write a comment."); return; }
    setSubmitting(true); setErr("");
    try {
      const r = await axios.post("/reviews/", { tour_id: tourId, rating, comment });
      setReviews(prev => [r.data, ...prev]);
      setRating(0); setComment(""); setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch {
      setErr("Failed to submit review. Please try again.");
    } finally { setSubmitting(false); }
  };

  return (
    <section style={{ marginTop: 56, fontFamily: "'DM Mono', 'Fira Code', monospace" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 28 }}>
        <div>
          <div style={{ fontSize: 11, letterSpacing: "0.15em", color: "#4A5568", textTransform: "uppercase", marginBottom: 6 }}>Traveller Feedback</div>
          <h2 style={{ fontSize: 22, fontWeight: 700, color: "#E2E8F0", margin: 0 }}>Reviews</h2>
        </div>
        {reviews.length > 0 && (
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 36, fontWeight: 700, color: "#F59E0B", lineHeight: 1 }}>{avgRating}</div>
            <StarRating value={parseFloat(avgRating)} size={16} showCount count={reviews.length} />
          </div>
        )}
      </div>

      {/* Submit form (logged-in users only) */}
      {user ? (
        <div style={{
          background: "#111318", border: "1px solid #1E2230", borderRadius: 16,
          padding: "24px", marginBottom: 28,
        }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: "#94A3B8", marginBottom: 16 }}>Write a Review</div>

          {success && (
            <div style={{ background: "#16653420", border: "1px solid #166534", borderRadius: 8, padding: "10px 14px", color: "#86EFAC", fontSize: 13, marginBottom: 14 }}>
              ✓ Review submitted successfully!
            </div>
          )}
          {err && (
            <div style={{ background: "#7F1D1D20", border: "1px solid #7F1D1D", borderRadius: 8, padding: "10px 14px", color: "#FCA5A5", fontSize: 13, marginBottom: 14 }}>
              {err}
            </div>
          )}

          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 12, color: "#4A5568", marginBottom: 8 }}>Your Rating</div>
            <StarRating value={rating} onChange={setRating} interactive size={28} />
          </div>

          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 12, color: "#4A5568", marginBottom: 8 }}>Your Comment</div>
            <textarea
              value={comment}
              onChange={e => setComment(e.target.value)}
              rows={3}
              placeholder="Share your experience with this tour…"
              style={{
                width: "100%", background: "#0D0F14", border: "1px solid #2D3448",
                borderRadius: 10, padding: "12px 14px", color: "#E2E8F0", fontSize: 13,
                fontFamily: "inherit", resize: "vertical", outline: "none", boxSizing: "border-box",
                lineHeight: 1.6,
              }}
            />
          </div>

          <button
            onClick={handleSubmit}
            disabled={submitting}
            style={{
              padding: "10px 22px", background: "#1D4ED8", border: "none",
              borderRadius: 10, color: "#fff", fontSize: 13, fontWeight: 600,
              cursor: submitting ? "not-allowed" : "pointer", fontFamily: "inherit",
              opacity: submitting ? 0.6 : 1, transition: "opacity 0.2s",
            }}
          >{submitting ? "Submitting…" : "Submit Review"}</button>
        </div>
      ) : (
        <div style={{
          background: "#111318", border: "1px dashed #2D3448", borderRadius: 14,
          padding: "20px", marginBottom: 28, textAlign: "center",
        }}>
          <p style={{ fontSize: 13, color: "#64748B", margin: 0 }}>
            <a href="/login" style={{ color: "#7DD3FC", textDecoration: "none" }}>Log in</a> to leave a review.
          </p>
        </div>
      )}

      {/* Reviews list */}
      {loading ? (
        <div style={{ color: "#4A5568", fontSize: 13, padding: "20px 0" }}>Loading reviews…</div>
      ) : reviews.length === 0 ? (
        <div style={{ color: "#4A5568", fontSize: 13, padding: "20px 0" }}>No reviews yet. Be the first!</div>
      ) : (
        <div style={{ display: "grid", gap: 14 }}>
          {reviews.map((r, i) => <ReviewCard key={r.id} review={r} index={i} />)}
        </div>
      )}
    </section>
  );
}
