import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import axios from "../api/axios";
import {
  MapPin, Clock, Users, Star, Calendar, CheckCircle2,
  ArrowLeft, ChevronLeft, ChevronRight, X, Share2, Heart,
  Loader2, AlertCircle
} from "lucide-react";

// Image Gallery Modal
const GalleryModal = ({ images, startIndex, onClose }) => {
  const [current, setCurrent] = useState(startIndex);

  const prev = () => setCurrent((c) => (c - 1 + images.length) % images.length);
  const next = () => setCurrent((c) => (c + 1) % images.length);

  useEffect(() => {
    const handler = (e) => {
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  return (
    <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center" onClick={onClose}>
      <button onClick={onClose} className="absolute top-4 right-4 text-white/80 hover:text-white">
        <X size={28} />
      </button>
      <button
        onClick={(e) => { e.stopPropagation(); prev(); }}
        className="absolute left-4 text-white/80 hover:text-white bg-white/10 rounded-full p-2"
      >
        <ChevronLeft size={24} />
      </button>
      <button
        onClick={(e) => { e.stopPropagation(); next(); }}
        className="absolute right-4 text-white/80 hover:text-white bg-white/10 rounded-full p-2"
      >
        <ChevronRight size={24} />
      </button>
      <img
        src={images[current]}
        alt={`Gallery ${current + 1}`}
        className="max-h-[85vh] max-w-[90vw] object-contain rounded-lg"
        onClick={(e) => e.stopPropagation()}
      />
      <div className="absolute bottom-4 text-white/60 text-sm">
        {current + 1} / {images.length}
      </div>
    </div>
  );
};

// Skeleton for detail page
const DetailSkeleton = () => (
  <div className="animate-pulse max-w-5xl mx-auto px-4 py-8">
    <div className="h-4 bg-gray-200 rounded w-32 mb-6" />
    <div className="grid grid-cols-3 gap-2 mb-8">
      <div className="col-span-2 h-80 bg-gray-200 rounded-2xl" />
      <div className="grid grid-rows-2 gap-2">
        <div className="h-full bg-gray-200 rounded-2xl" />
        <div className="h-full bg-gray-200 rounded-2xl" />
      </div>
    </div>
    <div className="grid grid-cols-3 gap-6">
      <div className="col-span-2 space-y-4">
        <div className="h-8 bg-gray-200 rounded w-3/4" />
        <div className="h-4 bg-gray-100 rounded w-full" />
        <div className="h-4 bg-gray-100 rounded w-5/6" />
      </div>
      <div className="h-64 bg-gray-100 rounded-2xl" />
    </div>
  </div>
);

const TourDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [tour, setTour] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const fetchTour = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await axios.get(`/tours/${id}`);
        setTour(res.data);
      } catch (err) {
        console.error(err);
        setError("Tour তথ্য লোড করতে সমস্যা হয়েছে।");
      } finally {
        setLoading(false);
      }
    };
    fetchTour();
  }, [id]);

  if (loading) return <DetailSkeleton />;

  if (error || !tour) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center p-8">
          <AlertCircle className="mx-auto text-red-400 mb-3" size={48} />
          <h2 className="text-xl font-bold text-gray-700 mb-2">{error || "Tour পাওয়া যায়নি"}</h2>
          <Link to="/tours" className="text-emerald-600 hover:underline text-sm">← সব tours দেখুন</Link>
        </div>
      </div>
    );
  }

  const {
    title, location, price, duration_days, available_seats, max_seats,
    cover_image, images = [], description, included_services = [],
    start_date, end_date, category, rating, review_count, itinerary,
    meeting_point, guide_name,
  } = tour;

  // Build gallery: cover + extras
  const allImages = [cover_image, ...images].filter(Boolean);
  const isSoldOut = available_seats === 0;

  const openGallery = (idx) => { setGalleryIndex(idx); setGalleryOpen(true); };

  const formatDate = (d) => {
    if (!d) return "—";
    return new Date(d).toLocaleDateString("bn-BD", { day: "numeric", month: "long", year: "numeric" });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {galleryOpen && (
        <GalleryModal
          images={allImages}
          startIndex={galleryIndex}
          onClose={() => setGalleryOpen(false)}
        />
      )}

      <div className="max-w-5xl mx-auto px-4 py-6">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 mb-5 text-sm text-gray-500">
          <button onClick={() => navigate(-1)} className="flex items-center gap-1 hover:text-emerald-600 transition">
            <ArrowLeft size={15} />
            Back
          </button>
          <span>/</span>
          <Link to="/tours" className="hover:text-emerald-600 transition">Tours</Link>
          <span>/</span>
          <span className="text-gray-700 font-medium truncate max-w-[200px]">{title}</span>
        </div>

        {/* Image Gallery Grid */}
        {allImages.length > 0 && (
          <div className="grid grid-cols-3 grid-rows-2 gap-2 h-80 mb-6 rounded-2xl overflow-hidden">
            {/* Main large image */}
            <div
              className="col-span-2 row-span-2 relative cursor-pointer group"
              onClick={() => openGallery(0)}
            >
              <img
                src={allImages[0]}
                alt={title}
                className="w-full h-full object-cover group-hover:brightness-90 transition"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition" />
            </div>

            {/* Smaller images */}
            {allImages.slice(1, 4).map((img, i) => (
              <div
                key={i}
                className="relative cursor-pointer group overflow-hidden"
                onClick={() => openGallery(i + 1)}
              >
                <img src={img} alt={`View ${i + 2}`} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                {/* "More photos" overlay on last visible */}
                {i === 2 && allImages.length > 4 && (
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                    <span className="text-white font-bold text-lg">+{allImages.length - 4} more</span>
                  </div>
                )}
              </div>
            ))}

            {/* Placeholders if < 4 extra images */}
            {allImages.length === 1 &&
              [0, 1, 2].map((i) => (
                <div key={i} className="bg-gradient-to-br from-emerald-100 to-teal-100" />
              ))}
            {allImages.length === 2 && [0, 1].map((i) => (
              <div key={i} className="bg-gradient-to-br from-emerald-100 to-teal-100" />
            ))}
          </div>
        )}

        {/* No images fallback */}
        {allImages.length === 0 && (
          <div className="h-64 bg-gradient-to-br from-emerald-400 to-teal-600 rounded-2xl mb-6 flex items-center justify-center">
            <span className="text-8xl opacity-30">🏔️</span>
          </div>
        )}

        {/* Main layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Details */}
          <div className="lg:col-span-2 space-y-5">
            {/* Title + badges */}
            <div>
              <div className="flex flex-wrap gap-2 mb-2">
                {category && (
                  <span className="bg-emerald-100 text-emerald-700 text-xs font-semibold px-3 py-1 rounded-full">
                    {category}
                  </span>
                )}
              </div>
              <div className="flex items-start justify-between gap-3">
                <h1 className="text-2xl md:text-3xl font-extrabold text-gray-800 leading-tight">{title}</h1>
                <div className="flex gap-2 flex-shrink-0">
                  <button
                    onClick={() => setSaved(!saved)}
                    className={`p-2 rounded-xl border transition ${saved ? "bg-red-50 border-red-200 text-red-500" : "border-gray-200 text-gray-400 hover:border-red-200 hover:text-red-400"}`}
                  >
                    <Heart size={18} className={saved ? "fill-current" : ""} />
                  </button>
                  <button className="p-2 rounded-xl border border-gray-200 text-gray-400 hover:border-emerald-200 hover:text-emerald-500 transition">
                    <Share2 size={18} />
                  </button>
                </div>
              </div>

              {/* Location + Rating */}
              <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-gray-500">
                <div className="flex items-center gap-1">
                  <MapPin size={14} className="text-emerald-500" />
                  {location}
                </div>
                {rating > 0 && (
                  <div className="flex items-center gap-1">
                    <Star size={14} className="text-amber-400 fill-amber-400" />
                    <span className="font-semibold text-gray-700">{Number(rating).toFixed(1)}</span>
                    <span className="text-gray-400">({review_count} reviews)</span>
                  </div>
                )}
              </div>
            </div>

            {/* Quick stats bar */}
            <div className="grid grid-cols-3 gap-3">
              {[
                { icon: <Clock size={18} className="text-blue-500" />, label: "Duration", value: `${duration_days} Days` },
                { icon: <Users size={18} className="text-purple-500" />, label: "Available Seats", value: `${available_seats} / ${max_seats || "?"}` },
                { icon: <Calendar size={18} className="text-emerald-500" />, label: "Start Date", value: formatDate(start_date) },
              ].map(({ icon, label, value }) => (
                <div key={label} className="bg-white rounded-xl p-3 border border-gray-100 text-center shadow-sm">
                  <div className="flex justify-center mb-1">{icon}</div>
                  <p className="text-[11px] text-gray-400 uppercase tracking-wide mb-0.5">{label}</p>
                  <p className="text-sm font-bold text-gray-700">{value}</p>
                </div>
              ))}
            </div>

            {/* Description */}
            {description && (
              <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
                <h2 className="text-base font-bold text-gray-800 mb-3">Tour সম্পর্কে</h2>
                <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-line">{description}</p>
              </div>
            )}

            {/* Included Services */}
            {included_services.length > 0 && (
              <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
                <h2 className="text-base font-bold text-gray-800 mb-3">কি কি অন্তর্ভুক্ত</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {included_services.map((service, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm text-gray-600">
                      <CheckCircle2 size={15} className="text-emerald-500 flex-shrink-0" />
                      {service}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Itinerary */}
            {itinerary && itinerary.length > 0 && (
              <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
                <h2 className="text-base font-bold text-gray-800 mb-4">Day-by-Day Itinerary</h2>
                <div className="space-y-4">
                  {itinerary.map((day, i) => (
                    <div key={i} className="flex gap-3">
                      <div className="flex-shrink-0 w-8 h-8 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center text-xs font-bold">
                        {i + 1}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-700 text-sm">{day.title || `Day ${i + 1}`}</p>
                        {day.description && (
                          <p className="text-gray-500 text-xs mt-0.5 leading-relaxed">{day.description}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Additional info */}
            {(meeting_point || guide_name || end_date) && (
              <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
                <h2 className="text-base font-bold text-gray-800 mb-3">অতিরিক্ত তথ্য</h2>
                <div className="space-y-2 text-sm text-gray-600">
                  {meeting_point && (
                    <div className="flex gap-2"><span className="text-gray-400 w-24 flex-shrink-0">মিলনস্থল:</span><span>{meeting_point}</span></div>
                  )}
                  {guide_name && (
                    <div className="flex gap-2"><span className="text-gray-400 w-24 flex-shrink-0">গাইড:</span><span>{guide_name}</span></div>
                  )}
                  {end_date && (
                    <div className="flex gap-2"><span className="text-gray-400 w-24 flex-shrink-0">শেষ তারিখ:</span><span>{formatDate(end_date)}</span></div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Right: Booking Card */}
          <div className="lg:col-span-1">
            <div className="sticky top-6 bg-white rounded-2xl border border-gray-100 shadow-lg overflow-hidden">
              {/* Price header */}
              <div className="bg-gradient-to-br from-emerald-500 to-teal-600 p-5 text-white">
                <p className="text-emerald-100 text-xs uppercase tracking-wide mb-1">Price per person</p>
                <p className="text-4xl font-extrabold">৳{Number(price).toLocaleString()}</p>
                {duration_days && (
                  <p className="text-emerald-200 text-sm mt-1">{duration_days} days / {duration_days - 1} nights</p>
                )}
              </div>

              {/* Details */}
              <div className="p-5 space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">শুরুর তারিখ</span>
                  <span className="font-semibold text-gray-700">{formatDate(start_date)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">বাকি আসন</span>
                  <span className={`font-semibold ${available_seats <= 5 ? "text-red-500" : "text-gray-700"}`}>
                    {available_seats} টি
                  </span>
                </div>
                <div className="h-px bg-gray-100" />

                {/* Availability bar */}
                {max_seats > 0 && (
                  <div>
                    <div className="flex justify-between text-xs text-gray-400 mb-1.5">
                      <span>আসনের অবস্থা</span>
                      <span>{Math.round((available_seats / max_seats) * 100)}% বাকি</span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          available_seats / max_seats > 0.5 ? "bg-emerald-400" :
                          available_seats / max_seats > 0.2 ? "bg-amber-400" : "bg-red-400"
                        }`}
                        style={{ width: `${(available_seats / max_seats) * 100}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* Book Now button */}
                {isSoldOut ? (
                  <div className="w-full py-3.5 bg-gray-100 text-gray-400 rounded-xl text-center font-semibold text-sm">
                    Sold Out
                  </div>
                ) : (
                  <button
                    onClick={() => navigate(`/booking/${id}`)}
                    className="w-full py-3.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white rounded-xl font-bold text-sm shadow-md shadow-emerald-200 hover:shadow-lg hover:shadow-emerald-300 transition-all active:scale-95"
                  >
                    🎒 এখনই Book করুন
                  </button>
                )}

                <p className="text-center text-xs text-gray-400">
                  কোনো প্রশ্ন? <Link to="/contact" className="text-emerald-600 hover:underline">আমাদের সাথে যোগাযোগ করুন</Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TourDetail;
