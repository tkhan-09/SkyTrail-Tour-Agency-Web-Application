import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "../api/axios";
import {
  MapPin, Clock, Calendar, Users, ChevronRight, AlertCircle,
  Loader2, RefreshCw, Ticket, CheckCircle2, XCircle, HourglassIcon,
  Ban, Star, MessageCircle
} from "lucide-react";

// Status config
const STATUS_CONFIG = {
  pending: {
    label: "Pending",
    sublabel: "Payment যাচাই হচ্ছে",
    color: "text-amber-600",
    bg: "bg-amber-50",
    border: "border-amber-200",
    dot: "bg-amber-400",
    icon: <HourglassIcon size={14} className="text-amber-500" />,
  },
  confirmed: {
    label: "Confirmed",
    sublabel: "Booking নিশ্চিত",
    color: "text-emerald-600",
    bg: "bg-emerald-50",
    border: "border-emerald-200",
    dot: "bg-emerald-500",
    icon: <CheckCircle2 size={14} className="text-emerald-500" />,
  },
  completed: {
    label: "Completed",
    sublabel: "Tour শেষ হয়েছে",
    color: "text-blue-600",
    bg: "bg-blue-50",
    border: "border-blue-200",
    dot: "bg-blue-400",
    icon: <Star size={14} className="text-blue-500" />,
  },
  cancelled: {
    label: "Cancelled",
    sublabel: "Booking বাতিল",
    color: "text-red-500",
    bg: "bg-red-50",
    border: "border-red-200",
    dot: "bg-red-400",
    icon: <XCircle size={14} className="text-red-400" />,
  },
  rejected: {
    label: "Rejected",
    sublabel: "Payment গৃহীত হয়নি",
    color: "text-gray-500",
    bg: "bg-gray-50",
    border: "border-gray-200",
    dot: "bg-gray-400",
    icon: <Ban size={14} className="text-gray-400" />,
  },
};

const formatDate = (d) => {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-BD", { day: "numeric", month: "short", year: "numeric" });
};

// Skeleton
const BookingSkeleton = () => (
  <div className="bg-white rounded-2xl border border-gray-100 animate-pulse overflow-hidden">
    <div className="p-5">
      <div className="flex gap-4">
        <div className="w-20 h-20 rounded-xl bg-gray-200 flex-shrink-0" />
        <div className="flex-1 space-y-2">
          <div className="h-4 bg-gray-200 rounded w-3/4" />
          <div className="h-3 bg-gray-100 rounded w-1/2" />
          <div className="h-3 bg-gray-100 rounded w-2/3" />
        </div>
        <div className="w-20 h-7 bg-gray-100 rounded-full" />
      </div>
    </div>
    <div className="border-t border-gray-50 px-5 py-3 flex gap-4">
      <div className="h-3 bg-gray-100 rounded w-24" />
      <div className="h-3 bg-gray-100 rounded w-20" />
    </div>
  </div>
);

// Single booking card
const BookingCard = ({ booking, onCancel }) => {
  const { id, tour, num_seats, total_amount, status, created_at, transaction_id, special_requests } = booking;
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.pending;
  const [expanded, setExpanded] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const canCancel = ["pending", "confirmed"].includes(status);

  const handleCancel = async () => {
    if (!window.confirm("এই booking বাতিল করতে চান?")) return;
    setCancelling(true);
    try {
      await axios.patch(`/bookings/${id}/cancel`);
      onCancel(id);
    } catch {
      alert("Booking বাতিল করতে সমস্যা হয়েছে।");
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className={`bg-white rounded-2xl border shadow-sm overflow-hidden transition-all duration-300 ${cfg.border}`}>
      {/* Main row */}
      <div className="p-5">
        <div className="flex gap-4">
          {/* Tour thumbnail */}
          <div className="w-20 h-20 rounded-xl overflow-hidden bg-gradient-to-br from-emerald-100 to-teal-200 flex-shrink-0">
            {tour?.cover_image ? (
              <img src={tour.cover_image} alt={tour.title} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-2xl opacity-40">🏔️</div>
            )}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <Link to={`/tours/${tour?.id}`}
                className="font-bold text-gray-800 text-sm hover:text-emerald-600 transition leading-snug line-clamp-2">
                {tour?.title || "Tour"}
              </Link>
              <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold flex-shrink-0 ${cfg.bg} ${cfg.color}`}>
                {cfg.icon}
                {cfg.label}
              </div>
            </div>

            <div className="flex flex-wrap gap-3 mt-2 text-xs text-gray-500">
              {tour?.location && (
                <span className="flex items-center gap-1">
                  <MapPin size={11} className="text-emerald-500" />
                  {tour.location}
                </span>
              )}
              {tour?.duration_days && (
                <span className="flex items-center gap-1">
                  <Clock size={11} className="text-blue-400" />
                  {tour.duration_days} days
                </span>
              )}
              <span className="flex items-center gap-1">
                <Users size={11} className="text-purple-400" />
                {num_seats} seat{num_seats > 1 ? "s" : ""}
              </span>
            </div>
          </div>
        </div>

        {/* Price + Booking ID row */}
        <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-50">
          <div>
            <p className="text-[10px] text-gray-400 uppercase tracking-wide">Total Paid</p>
            <p className="text-lg font-extrabold text-gray-800">৳{Number(total_amount).toLocaleString()}</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] text-gray-400 uppercase tracking-wide">Booking ID</p>
            <p className="text-sm font-bold text-gray-600">#{id}</p>
          </div>
        </div>
      </div>

      {/* Bottom action bar */}
      <div className={`px-5 py-3 ${cfg.bg} border-t ${cfg.border} flex items-center justify-between`}>
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full animate-pulse ${cfg.dot}`} />
          <span className={`text-xs font-medium ${cfg.color}`}>{cfg.sublabel}</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setExpanded(!expanded)}
            className="text-xs text-gray-500 hover:text-gray-700 flex items-center gap-1 transition"
          >
            Details
            <ChevronRight size={12} className={`transition-transform ${expanded ? "rotate-90" : ""}`} />
          </button>
        </div>
      </div>

      {/* Expanded details */}
      {expanded && (
        <div className="px-5 pb-5 pt-4 border-t border-gray-100 space-y-4 bg-gray-50/50">
          <div className="grid grid-cols-2 gap-3 text-sm">
            {[
              ["Booked On", formatDate(created_at)],
              ["Tour Date", formatDate(tour?.start_date)],
              ["Seats", num_seats],
              ["Price/seat", `৳${tour ? Math.round(total_amount / num_seats).toLocaleString() : "—"}`],
              ["bKash TxnID", transaction_id || "—"],
              ["Payment", "bKash"],
            ].map(([k, v]) => (
              <div key={k}>
                <p className="text-[10px] text-gray-400 uppercase tracking-wide mb-0.5">{k}</p>
                <p className="font-semibold text-gray-700 text-xs">{v}</p>
              </div>
            ))}
          </div>

          {special_requests && (
            <div className="bg-white rounded-xl p-3 border border-gray-100">
              <p className="text-[10px] text-gray-400 uppercase tracking-wide mb-1">Special Requests</p>
              <p className="text-xs text-gray-600">{special_requests}</p>
            </div>
          )}

          <div className="flex gap-2 pt-1">
            {status === "completed" && (
              <Link to={`/tours/${tour?.id}#reviews`}
                className="flex-1 py-2 bg-amber-100 hover:bg-amber-200 text-amber-700 rounded-xl text-xs font-semibold text-center transition flex items-center justify-center gap-1">
                <Star size={12} /> Review দিন
              </Link>
            )}
            {status === "confirmed" && (
              <Link to="/contact"
                className="flex-1 py-2 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-xl text-xs font-semibold text-center transition flex items-center justify-center gap-1">
                <MessageCircle size={12} /> যোগাযোগ করুন
              </Link>
            )}
            {canCancel && (
              <button onClick={handleCancel} disabled={cancelling}
                className="flex-1 py-2 bg-red-50 hover:bg-red-100 text-red-500 rounded-xl text-xs font-semibold transition disabled:opacity-60 flex items-center justify-center gap-1">
                {cancelling ? <Loader2 size={12} className="animate-spin" /> : <XCircle size={12} />}
                Cancel Booking
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// Filter tabs
const TABS = [
  { key: "all", label: "সব" },
  { key: "pending", label: "Pending" },
  { key: "confirmed", label: "Confirmed" },
  { key: "completed", label: "Completed" },
  { key: "cancelled", label: "Cancelled" },
];

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("all");
  const navigate = useNavigate();

  const fetchBookings = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.get("/bookings/my");
      setBookings(res.data);
    } catch (err) {
      if (err.response?.status === 401) {
        navigate("/login");
      } else {
        setError("Bookings লোড করতে সমস্যা হয়েছে।");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchBookings(); }, []);

  const handleCancel = (id) => {
    setBookings(prev => prev.map(b => b.id === id ? { ...b, status: "cancelled" } : b));
  };

  const filtered = activeTab === "all" ? bookings : bookings.filter(b => b.status === activeTab);

  // Stats
  const stats = {
    total: bookings.length,
    confirmed: bookings.filter(b => b.status === "confirmed").length,
    pending: bookings.filter(b => b.status === "pending").length,
    completed: bookings.filter(b => b.status === "completed").length,
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-br from-slate-800 to-slate-900 text-white">
        <div className="max-w-3xl mx-auto px-4 py-10">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center">
              <Ticket size={20} />
            </div>
            <div>
              <h1 className="text-xl font-extrabold">আমার Bookings</h1>
              <p className="text-slate-400 text-xs">আপনার সব tour booking এখানে</p>
            </div>
          </div>

          {/* Stats row */}
          {!loading && bookings.length > 0 && (
            <div className="grid grid-cols-4 gap-3">
              {[
                { label: "Total", val: stats.total, color: "text-white" },
                { label: "Confirmed", val: stats.confirmed, color: "text-emerald-400" },
                { label: "Pending", val: stats.pending, color: "text-amber-400" },
                { label: "Completed", val: stats.completed, color: "text-blue-400" },
              ].map(({ label, val, color }) => (
                <div key={label} className="bg-white/10 backdrop-blur rounded-xl p-3 text-center">
                  <p className={`text-2xl font-extrabold ${color}`}>{val}</p>
                  <p className="text-slate-400 text-[10px] uppercase tracking-wide mt-0.5">{label}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-6">
        {/* Filter tabs */}
        <div className="flex gap-2 overflow-x-auto pb-1 mb-5 scrollbar-hide">
          {TABS.map(tab => {
            const count = tab.key === "all" ? bookings.length : bookings.filter(b => b.status === tab.key).length;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex-shrink-0 px-4 py-2 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 ${
                  activeTab === tab.key
                    ? "bg-slate-800 text-white shadow-md"
                    : "bg-white text-gray-500 hover:bg-gray-100 border border-gray-200"
                }`}
              >
                {tab.label}
                {count > 0 && (
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                    activeTab === tab.key ? "bg-white/20 text-white" : "bg-gray-100 text-gray-500"
                  }`}>
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center mb-4">
            <AlertCircle className="mx-auto text-red-400 mb-2" size={32} />
            <p className="text-red-600 text-sm font-medium mb-3">{error}</p>
            <button onClick={fetchBookings}
              className="inline-flex items-center gap-2 bg-red-500 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-red-600 transition">
              <RefreshCw size={14} /> আবার চেষ্টা করুন
            </button>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="space-y-4">
            {[1, 2, 3].map(i => <BookingSkeleton key={i} />)}
          </div>
        )}

        {/* Bookings list */}
        {!loading && !error && (
          <>
            {filtered.length > 0 ? (
              <div className="space-y-4">
                {filtered.map(booking => (
                  <BookingCard key={booking.id} booking={booking} onCancel={handleCancel} />
                ))}
              </div>
            ) : (
              <div className="text-center py-20">
                {bookings.length === 0 ? (
                  <>
                    <div className="text-6xl mb-4">🎒</div>
                    <h3 className="text-xl font-bold text-gray-700 mb-2">এখনো কোনো booking নেই</h3>
                    <p className="text-gray-500 text-sm mb-5">আপনার স্বপ্নের tour বেছে নিন!</p>
                    <Link to="/tours"
                      className="inline-flex items-center gap-2 bg-emerald-600 text-white px-6 py-3 rounded-xl font-bold text-sm hover:bg-emerald-700 transition">
                      Tours দেখুন <ChevronRight size={16} />
                    </Link>
                  </>
                ) : (
                  <>
                    <div className="text-5xl mb-3">🔍</div>
                    <p className="text-gray-500">এই category তে কোনো booking নেই</p>
                  </>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default MyBookings;
