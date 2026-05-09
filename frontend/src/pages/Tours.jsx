import { useState, useEffect, useMemo, useCallback } from "react";
import axios from "../api/axios";
import TourCard from "../components/TourCard";
import SearchFilter from "../components/SearchFilter";
import { Compass, AlertCircle, RefreshCw } from "lucide-react";

const MAX_PRICE_LIMIT = 50000;

// ✅ Location/title keyword → Category mapping
const CATEGORY_KEYWORDS = {
  Beach:     ["cox", "kuakata", "beach", "সমুদ্র", "সৈকত"],
  Wildlife:  ["sundarban", "সুন্দরবন", "wildlife", "safari", "forest", "বন"],
  Adventure: ["bandarban", "sajek", "trekking", "hiking", "adventure", "বান্দরবান", "সাজেক", "পাহাড়"],
  Mountain:  ["hill", "mountain", "peak", "চিম্বুক", "নীলগিরি", "নীলাচল"],
  Cultural:  ["sylhet", "cultural", "heritage", "সিলেট", "চা বাগান"],
  Heritage:  ["heritage", "historical", "ancient", "mosque", "temple", "মসজিদ", "মন্দির"],
  Religious: ["religious", "shrine", "দরগাহ", "তীর্থ"],
};

const getCategoryForTour = (tour) => {
  const text = `${tour.title} ${tour.location} ${tour.description}`.toLowerCase();
  for (const [cat, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    if (keywords.some((kw) => text.includes(kw))) return cat;
  }
  return "Other";
};

const SkeletonCard = () => (
  <div className="bg-white rounded-2xl overflow-hidden shadow-md animate-pulse">
    <div className="h-52 bg-gradient-to-br from-gray-200 to-gray-300" />
    <div className="p-4 space-y-3">
      <div className="flex gap-2">
        <div className="h-3 bg-gray-200 rounded-full w-16" />
        <div className="h-3 bg-gray-200 rounded-full w-20" />
      </div>
      <div className="h-4 bg-gray-200 rounded-full w-full" />
      <div className="h-4 bg-gray-200 rounded-full w-3/4" />
      <div className="flex gap-3 pt-1">
        <div className="h-3 bg-gray-100 rounded-full w-16" />
        <div className="h-3 bg-gray-100 rounded-full w-14" />
        <div className="h-3 bg-gray-100 rounded-full w-16" />
      </div>
      <div className="h-10 bg-gray-100 rounded-xl w-full mt-2" />
    </div>
  </div>
);

const Tours = () => {
  const [tours, setTours] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    search: "",
    maxPrice: MAX_PRICE_LIMIT,
    duration: "",
    category: "All",
  });

  const fetchTours = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.get("/tours");
      const data = res.data;
      const list = Array.isArray(data) ? data : (data.tours ?? []);
      // ✅ price Number করি + category auto-detect করি
      setTours(
        list.map((t) => ({
          ...t,
          price: Number(t.price),
          _category: t.category || getCategoryForTour(t),
        }))
      );
    } catch (err) {
      console.error(err);
      setError("Tours লোড করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTours();
  }, []);

  const handleFilterChange = useCallback((newFilters) => {
    setFilters(newFilters);
  }, []);

  const filteredTours = useMemo(() => {
    return tours.filter((tour) => {

      // ── Search ────────────────────────────────────────────────────────────
      if (filters.search) {
        const q = filters.search.toLowerCase();
        const matches =
          tour.title?.toLowerCase().includes(q) ||
          tour.location?.toLowerCase().includes(q) ||
          tour.description?.toLowerCase().includes(q);
        if (!matches) return false;
      }

      // ── Price ─────────────────────────────────────────────────────────────
      const maxPrice = Number(filters.maxPrice);
      if (maxPrice < MAX_PRICE_LIMIT) {
        if (tour.price > maxPrice) return false;
      }

      // ── Category ──────────────────────────────────────────────────────────
      // ✅ _category field দিয়ে exact match করছি
      if (filters.category !== "All") {
        if (tour._category !== filters.category) return false;
      }

      // ── Duration ──────────────────────────────────────────────────────────
      if (filters.duration) {
        const d = Number(tour.duration_days);
        if (filters.duration === "1-3" && (d < 1 || d > 3)) return false;
        if (filters.duration === "4-7" && (d < 4 || d > 7)) return false;
        if (filters.duration === "8-14" && (d < 8 || d > 14)) return false;
        if (filters.duration === "15+" && d < 15) return false;
      }

      return true;
    });
  }, [tours, filters]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero */}
      <div className="relative bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-700 overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice">
            <defs>
              <pattern id="dots" x="0" y="0" width="10" height="10" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r="1.5" fill="white" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#dots)" />
          </svg>
        </div>
        <div className="relative max-w-6xl mx-auto px-4 py-14 text-center text-white">
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur rounded-full px-4 py-1.5 text-sm font-medium mb-4">
            <Compass size={15} />
            Explore Bangladesh & Beyond
          </div>
          <h1 className="text-3xl md:text-5xl font-extrabold mb-3 tracking-tight">
            Find Your Perfect Tour
          </h1>
          <p className="text-emerald-100 text-base md:text-lg max-w-xl mx-auto">
            {tours.length > 0
              ? `${tours.length}+ handpicked tours waiting for you`
              : "Handpicked tours waiting for you"}
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        <SearchFilter
          onFilterChange={handleFilterChange}
          totalCount={tours.length}
          filteredCount={filteredTours.length}
        />

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center mb-6">
            <AlertCircle className="mx-auto text-red-400 mb-2" size={32} />
            <p className="text-red-600 font-medium mb-3">{error}</p>
            <button
              onClick={fetchTours}
              className="inline-flex items-center gap-2 bg-red-500 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-red-600 transition"
            >
              <RefreshCw size={14} />
              আবার চেষ্টা করুন
            </button>
          </div>
        )}

        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        )}

        {!loading && !error && (
          <>
            {filteredTours.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {filteredTours.map((tour) => (
                  <TourCard key={tour.id} tour={tour} />
                ))}
              </div>
            ) : (
              <div className="text-center py-20">
                <div className="text-6xl mb-4">🔍</div>
                <h3 className="text-xl font-bold text-gray-700 mb-2">
                  কোনো tour পাওয়া যায়নি
                </h3>
                <p className="text-gray-500 text-sm">
                  Filter পরিবর্তন করে আবার চেষ্টা করুন
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Tours;