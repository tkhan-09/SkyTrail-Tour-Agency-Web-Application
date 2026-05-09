import { useState, useEffect, useContext } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import axios from "../api/axios";
import { AuthContext } from "../context/AuthContext";
import {
  ArrowLeft, Users, Phone, MessageSquare, CheckCircle2,
  AlertCircle, Loader2, ChevronRight, Info, Copy, Check,
  CreditCard, Clock, MapPin, Calendar, Mail, User
} from "lucide-react";

const StepBar = ({ step }) => {
  const steps = ["Tour Info", "Your Details", "Payment", "Confirm"];
  return (
    <div className="flex items-center justify-center gap-0 mb-8">
      {steps.map((s, i) => (
        <div key={s} className="flex items-center">
          <div className="flex flex-col items-center">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${
              i < step ? "bg-emerald-500 text-white" :
              i === step ? "bg-emerald-600 text-white ring-4 ring-emerald-100" :
              "bg-gray-100 text-gray-400"
            }`}>
              {i < step ? <Check size={14} /> : i + 1}
            </div>
            <span className={`text-[10px] mt-1 font-medium hidden sm:block ${i === step ? "text-emerald-600" : "text-gray-400"}`}>
              {s}
            </span>
          </div>
          {i < steps.length - 1 && (
            <div className={`w-12 sm:w-20 h-0.5 mb-4 transition-all duration-500 ${i < step ? "bg-emerald-400" : "bg-gray-200"}`} />
          )}
        </div>
      ))}
    </div>
  );
};

const BKASH_NUMBER = "01XXXXXXXXX"; // Replace with actual bKash number

const Booking = () => {
  const { tourId } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const [tour, setTour] = useState(null);
  const [tourLoading, setTourLoading] = useState(true);
  const [step, setStep] = useState(0);

  const [form, setForm] = useState({
    num_persons: 1,
    contact_name: user?.name || "",
    contact_phone: "",
    contact_email: user?.email || "",
    note: "",
  });
  const [errors, setErrors] = useState({});

  const [txnId, setTxnId] = useState("");
  const [txnError, setTxnError] = useState("");
  const [copied, setCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [bookingResult, setBookingResult] = useState(null);

  useEffect(() => {
    if (!tourId) return;
    axios.get(`/tours/${tourId}`)
      .then(res => setTour(res.data))
      .catch(() => setTour(null))
      .finally(() => setTourLoading(false));
  }, [tourId]);

  // Prefill name/email when user loads
  useEffect(() => {
    if (user) {
      setForm(f => ({
        ...f,
        contact_name: f.contact_name || user.name || "",
        contact_email: f.contact_email || user.email || "",
      }));
    }
  }, [user]);

  const totalPrice = tour ? tour.price * form.num_persons : 0;

  const formatDate = (d) => {
    if (!d) return "—";
    return new Date(d).toLocaleDateString("en-BD", { day: "numeric", month: "short", year: "numeric" });
  };

  const copyNumber = () => {
    navigator.clipboard.writeText(BKASH_NUMBER);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const validateStep1 = () => {
    const e = {};
    if (!form.num_persons || form.num_persons < 1)
      e.num_persons = "কমপক্ষে ১টি আসন বেছে নিন";
    if (tour && form.num_persons > tour.available_seats)
      e.num_persons = `সর্বোচ্চ ${tour.available_seats}টি আসন বুক করা যাবে`;
    if (!form.contact_name.trim())
      e.contact_name = "নাম দিন";
    if (!form.contact_phone.trim())
      e.contact_phone = "ফোন নম্বর দিন";
    if (!/^01[3-9]\d{8}$/.test(form.contact_phone.replace(/\s/g, "")))
      e.contact_phone = "সঠিক বাংলাদেশি ফোন নম্বর দিন (01XXXXXXXXX)";
    if (!form.contact_email.trim())
      e.contact_email = "ইমেইল দিন";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const validatePayment = () => {
    if (!txnId.trim()) { setTxnError("bKash Transaction ID দিন"); return false; }
    if (txnId.trim().length < 8) { setTxnError("সঠিক Transaction ID দিন (কমপক্ষে ৮ অক্ষর)"); return false; }
    setTxnError("");
    return true;
  };

  const handleSubmit = async () => {
    if (!validatePayment()) return;
    setSubmitting(true);
    try {
      const res = await axios.post("/bookings/", {
        tour_id: Number(tourId),
        num_persons: form.num_persons,
        contact_name: form.contact_name,
        contact_phone: form.contact_phone,
        contact_email: form.contact_email,
        note: form.note || null,
      });
      setBookingResult(res.data);
      setStep(3);
    } catch (err) {
      setTxnError(
        err.response?.data?.detail || "Booking submit করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।"
      );
    } finally {
      setSubmitting(false);
    }
  };

  // ── Loading ──────────────────────────────────────────────────────────────
  if (tourLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader2 className="animate-spin text-emerald-500" size={36} />
      </div>
    );
  }

  if (!tour) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <AlertCircle className="mx-auto text-red-400 mb-2" size={40} />
          <p className="text-gray-600">Tour পাওয়া যায়নি</p>
          <Link to="/tours" className="text-emerald-600 text-sm hover:underline mt-2 block">← Tours এ ফিরে যান</Link>
        </div>
      </div>
    );
  }

  // ── Step 3: Success ──────────────────────────────────────────────────────
  if (step === 3 && bookingResult) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full">
          <div className="bg-white rounded-3xl shadow-xl overflow-hidden">
            <div className="bg-gradient-to-br from-emerald-500 to-teal-600 p-8 text-center text-white">
              <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 size={40} className="text-white" />
              </div>
              <h1 className="text-2xl font-extrabold mb-1">Booking Submitted!</h1>
              <p className="text-emerald-100 text-sm">আপনার booking পর্যালোচনার অপেক্ষায়</p>
            </div>
            <div className="p-6 space-y-4">
              <div className="bg-emerald-50 rounded-2xl p-4 text-center">
                <p className="text-xs text-emerald-600 font-medium mb-1">Booking ID</p>
                <p className="text-3xl font-extrabold text-emerald-700">#{bookingResult.id}</p>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between py-2 border-b border-gray-100">
                  <span className="text-gray-500">Tour</span>
                  <span className="font-semibold text-gray-800">{tour.title}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-gray-100">
                  <span className="text-gray-500">Seats</span>
                  <span className="font-semibold text-gray-800">{bookingResult.num_persons}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-gray-100">
                  <span className="text-gray-500">Total Paid</span>
                  <span className="font-extrabold text-emerald-600">৳{Number(bookingResult.total_price).toLocaleString()}</span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-gray-500">Status</span>
                  <span className="bg-yellow-100 text-yellow-700 text-xs font-bold px-3 py-1 rounded-full">Pending</span>
                </div>
              </div>
              <p className="text-xs text-gray-400 text-center bg-gray-50 rounded-xl p-3">
                আমরা শীঘ্রই আপনার booking confirm করব। ধন্যবাদ! 🙏
              </p>
              <div className="flex gap-3">
                <button onClick={() => navigate("/my-bookings")}
                  className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-sm transition">
                  My Bookings
                </button>
                <button onClick={() => navigate("/tours")}
                  className="flex-1 py-3 border border-gray-200 text-gray-600 hover:bg-gray-50 rounded-xl font-bold text-sm transition">
                  More Tours
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── Main Layout ──────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-5xl mx-auto">

        {/* Back button */}
        <button onClick={() => step > 0 ? setStep(s => s - 1) : navigate(`/tours/${tourId}`)}
          className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 mb-6 transition">
          <ArrowLeft size={16} /> {step > 0 ? "আগের ধাপে ফিরুন" : "Tour এ ফিরুন"}
        </button>

        <StepBar step={step} />

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Left: Steps */}
          <div className="lg:col-span-3 space-y-4">

            {/* STEP 0: Tour Info */}
            {step === 0 && (
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="p-5 border-b border-gray-100">
                  <h2 className="font-bold text-gray-800 text-base">🗺️ Tour Details</h2>
                </div>
                <div className="p-5 space-y-4">
                  {tour.image_url && (
                    <img src={tour.image_url} alt={tour.title}
                      className="w-full h-44 object-cover rounded-xl" />
                  )}
                  <h3 className="font-extrabold text-gray-900 text-lg">{tour.title}</h3>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="flex items-center gap-2 text-gray-500">
                      <MapPin size={14} className="text-emerald-500" />
                      <span>{tour.location}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-500">
                      <Clock size={14} className="text-emerald-500" />
                      <span>{tour.duration_days} days</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-500">
                      <Calendar size={14} className="text-emerald-500" />
                      <span>{formatDate(tour.tour_date)}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-500">
                      <Users size={14} className="text-emerald-500" />
                      <span>{tour.available_seats} seats left</span>
                    </div>
                  </div>
                  {tour.description && (
                    <p className="text-sm text-gray-500 leading-relaxed">{tour.description}</p>
                  )}
                  <button onClick={() => setStep(1)}
                    className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-sm transition flex items-center justify-center gap-2">
                    এগিয়ে যান <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 1: Your Details */}
            {step === 1 && (
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="p-5 border-b border-gray-100">
                  <h2 className="font-bold text-gray-800 text-base">👤 Your Details</h2>
                  <p className="text-xs text-gray-400 mt-0.5">যোগাযোগের তথ্য দিন</p>
                </div>
                <div className="p-5 space-y-4">

                  {/* Seats */}
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">
                      কতটি আসন বুক করবেন? *
                    </label>
                    <div className="flex items-center gap-3">
                      <button onClick={() => setForm(f => ({ ...f, num_persons: Math.max(1, f.num_persons - 1) }))}
                        className="w-10 h-10 rounded-xl border border-gray-200 bg-gray-50 font-bold text-gray-600 hover:bg-gray-100 transition text-lg">−</button>
                      <span className="text-2xl font-extrabold text-gray-800 w-8 text-center">{form.num_persons}</span>
                      <button onClick={() => setForm(f => ({ ...f, num_persons: Math.min(tour.available_seats, f.num_persons + 1) }))}
                        className="w-10 h-10 rounded-xl border border-gray-200 bg-gray-50 font-bold text-gray-600 hover:bg-gray-100 transition text-lg">+</button>
                      <span className="text-sm text-gray-400 ml-2">× ৳{Number(tour.price).toLocaleString()} = <strong className="text-emerald-600">৳{totalPrice.toLocaleString()}</strong></span>
                    </div>
                    {errors.num_persons && <p className="text-red-500 text-xs mt-1">{errors.num_persons}</p>}
                  </div>

                  {/* Contact Name */}
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">
                      নাম *
                    </label>
                    <div className="relative">
                      <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input type="text" placeholder="আপনার পুরো নাম"
                        value={form.contact_name}
                        onChange={e => setForm(f => ({ ...f, contact_name: e.target.value }))}
                        className={`w-full pl-10 pr-4 py-3 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-emerald-300 transition ${errors.contact_name ? "border-red-300 bg-red-50" : "border-gray-200 bg-gray-50"}`}
                      />
                    </div>
                    {errors.contact_name && <p className="text-red-500 text-xs mt-1">{errors.contact_name}</p>}
                  </div>

                  {/* Contact Phone */}
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">
                      ফোন নম্বর *
                    </label>
                    <div className="relative">
                      <Phone size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input type="tel" placeholder="01XXXXXXXXX"
                        value={form.contact_phone}
                        onChange={e => setForm(f => ({ ...f, contact_phone: e.target.value }))}
                        className={`w-full pl-10 pr-4 py-3 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-emerald-300 transition ${errors.contact_phone ? "border-red-300 bg-red-50" : "border-gray-200 bg-gray-50"}`}
                      />
                    </div>
                    {errors.contact_phone && <p className="text-red-500 text-xs mt-1">{errors.contact_phone}</p>}
                  </div>

                  {/* Contact Email */}
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">
                      ইমেইল *
                    </label>
                    <div className="relative">
                      <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input type="email" placeholder="you@example.com"
                        value={form.contact_email}
                        onChange={e => setForm(f => ({ ...f, contact_email: e.target.value }))}
                        className={`w-full pl-10 pr-4 py-3 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-emerald-300 transition ${errors.contact_email ? "border-red-300 bg-red-50" : "border-gray-200 bg-gray-50"}`}
                      />
                    </div>
                    {errors.contact_email && <p className="text-red-500 text-xs mt-1">{errors.contact_email}</p>}
                  </div>

                  {/* Note */}
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">
                      বিশেষ অনুরোধ (ঐচ্ছিক)
                    </label>
                    <div className="relative">
                      <MessageSquare size={15} className="absolute left-3.5 top-3.5 text-gray-400" />
                      <textarea placeholder="কোনো বিশেষ প্রয়োজন থাকলে জানান..."
                        value={form.note}
                        onChange={e => setForm(f => ({ ...f, note: e.target.value }))}
                        rows={3}
                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-300 transition resize-none"
                      />
                    </div>
                  </div>

                  <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 flex gap-2">
                    <Info size={14} className="text-blue-400 flex-shrink-0 mt-0.5" />
                    <p className="text-xs text-blue-600">
                      Logged in as: <strong>{user?.name || user?.email}</strong>
                    </p>
                  </div>

                  <button onClick={() => { if (validateStep1()) setStep(2); }}
                    className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-sm transition flex items-center justify-center gap-2">
                    Payment এ যান <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2: bKash Payment */}
            {step === 2 && (
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="bg-gradient-to-r from-pink-50 to-rose-50 p-5 border-b border-gray-100">
                  <h2 className="font-bold text-gray-800 text-base">💳 bKash Payment</h2>
                  <p className="text-xs text-gray-500 mt-0.5">নিচের নির্দেশ অনুসরণ করুন</p>
                </div>
                <div className="p-5 space-y-5">
                  <div className="bg-gradient-to-br from-pink-500 to-rose-600 rounded-2xl p-5 text-white text-center">
                    <p className="text-pink-100 text-xs uppercase tracking-wide mb-1">পরিশোধ করুন</p>
                    <p className="text-4xl font-extrabold">৳{totalPrice.toLocaleString()}</p>
                    <p className="text-pink-200 text-xs mt-1">
                      {form.num_persons} seat{form.num_persons > 1 ? "s" : ""} × ৳{Number(tour.price).toLocaleString()}
                    </p>
                  </div>

                  <div className="space-y-3">
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">কিভাবে পেমেন্ট করবেন</p>
                    {[
                      { n: 1, text: "আপনার bKash app বা *247# ডায়াল করুন" },
                      { n: 2, text: "Send Money → নিচের নম্বরে টাকা পাঠান" },
                      { n: 3, text: `পরিমাণ: ৳${totalPrice.toLocaleString()} পাঠান` },
                      { n: 4, text: "Transaction ID (TxnID) টি নিচে লিখুন" },
                    ].map(({ n, text }) => (
                      <div key={n} className="flex items-start gap-3">
                        <div className="w-6 h-6 bg-pink-100 text-pink-600 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">{n}</div>
                        <p className="text-sm text-gray-600">{text}</p>
                      </div>
                    ))}
                  </div>

                  <div className="bg-gray-50 rounded-xl border border-gray-200 p-4 flex items-center justify-between">
                    <div>
                      <p className="text-xs text-gray-400 mb-0.5">bKash নম্বর (Send Money)</p>
                      <p className="text-xl font-extrabold text-gray-800 tracking-widest">{BKASH_NUMBER}</p>
                    </div>
                    <button onClick={copyNumber}
                      className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition ${
                        copied ? "bg-emerald-100 text-emerald-600" : "bg-white border border-gray-200 text-gray-500 hover:bg-gray-50"
                      }`}>
                      {copied ? <><Check size={13} /> Copied!</> : <><Copy size={13} /> Copy</>}
                    </button>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">
                      Transaction ID (TxnID) *
                    </label>
                    <div className="relative">
                      <CreditCard size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input type="text" placeholder="e.g. 8N6XXXXXXX"
                        value={txnId}
                        onChange={e => { setTxnId(e.target.value.toUpperCase()); setTxnError(""); }}
                        className={`w-full pl-10 pr-4 py-3 rounded-xl border text-sm font-mono focus:outline-none focus:ring-2 focus:ring-pink-300 transition ${txnError ? "border-red-300 bg-red-50" : "border-gray-200 bg-gray-50"}`}
                      />
                    </div>
                    {txnError && <p className="text-red-500 text-xs mt-1">{txnError}</p>}
                  </div>

                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 flex gap-2">
                    <AlertCircle size={14} className="text-amber-500 flex-shrink-0 mt-0.5" />
                    <p className="text-xs text-amber-700">
                      ভুল TxnID দিলে booking confirm হবে না। সঠিক ID দিন।
                    </p>
                  </div>

                  <button onClick={handleSubmit} disabled={submitting}
                    className="w-full py-3.5 bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 disabled:opacity-60 text-white rounded-xl font-bold text-sm transition flex items-center justify-center gap-2 shadow-md shadow-pink-200">
                    {submitting
                      ? <><Loader2 size={16} className="animate-spin" /> Submit করা হচ্ছে...</>
                      : "✅ Booking Confirm করুন"}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right: Summary card */}
          {step < 3 && (
            <div className="lg:col-span-2">
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sticky top-20">
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-3">Order Summary</p>
                {tour.image_url && (
                  <img src={tour.image_url} alt="" className="w-full h-28 object-cover rounded-xl mb-3" />
                )}
                <p className="font-bold text-gray-800 text-sm mb-3 leading-snug">{tour.title}</p>
                <div className="space-y-2 text-xs text-gray-500 mb-4">
                  <div className="flex justify-between">
                    <span>Location</span>
                    <span className="text-gray-700 font-medium">{tour.location}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Duration</span>
                    <span className="text-gray-700 font-medium">{tour.duration_days} days</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Date</span>
                    <span className="text-gray-700 font-medium">{formatDate(tour.tour_date)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Seats</span>
                    <span className="text-gray-700 font-medium">{form.num_persons}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Price/seat</span>
                    <span className="text-gray-700 font-medium">৳{Number(tour.price).toLocaleString()}</span>
                  </div>
                </div>
                <div className="border-t border-dashed border-gray-200 pt-3 flex justify-between items-center">
                  <span className="text-sm font-bold text-gray-700">Total</span>
                  <span className="text-xl font-extrabold text-emerald-600">৳{totalPrice.toLocaleString()}</span>
                </div>
                <div className="mt-3 bg-emerald-50 rounded-lg p-2 flex items-center gap-2">
                  <CheckCircle2 size={13} className="text-emerald-500" />
                  <p className="text-[10px] text-emerald-700">Free cancellation up to 48 hrs before</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Booking;