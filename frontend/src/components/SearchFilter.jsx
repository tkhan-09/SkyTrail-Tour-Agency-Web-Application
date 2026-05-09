import { useState, useEffect } from "react";
import { Search, SlidersHorizontal, X, ChevronDown } from "lucide-react";

const DURATIONS = [
  { label: "Any Duration", value: "" },
  { label: "1–3 Days", value: "1-3" },
  { label: "4–7 Days", value: "4-7" },
  { label: "8–14 Days", value: "8-14" },
  { label: "15+ Days", value: "15+" },
];

const CATEGORIES = [
  "All", "Adventure", "Cultural", "Beach", "Mountain", "Wildlife", "Heritage", "Religious",
];

const MAX_PRICE_LIMIT = 50000;
const MIN_PRICE_LIMIT = 1000;

const SearchFilter = ({ onFilterChange, totalCount, filteredCount }) => {
  const [search, setSearch] = useState("");
  const [maxPrice, setMaxPrice] = useState(MAX_PRICE_LIMIT); // default = সব দেখাবে
  const [duration, setDuration] = useState("");
  const [category, setCategory] = useState("All");
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [durationOpen, setDurationOpen] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => {
      onFilterChange({ search, maxPrice, duration, category });
    }, 300);
    return () => clearTimeout(t);
  }, [search, maxPrice, duration, category, onFilterChange]);

  // ✅ Active filter: maxPrice কে active ধরব শুধু যদি সর্বোচ্চ থেকে কম হয়
  const hasActiveFilters =
    search !== "" ||
    maxPrice < MAX_PRICE_LIMIT ||
    duration !== "" ||
    category !== "All";

  const clearAll = () => {
    setSearch("");
    setMaxPrice(MAX_PRICE_LIMIT); // ✅ reset মানে সব দেখাবে
    setDuration("");
    setCategory("All");
  };

  const sliderPercent = ((maxPrice - MIN_PRICE_LIMIT) / (MAX_PRICE_LIMIT - MIN_PRICE_LIMIT)) * 100;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-6">
      {/* Search + Filter toggle */}
      <div className="flex gap-3 items-center">
        <div className="flex-1 relative">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search tours, destinations..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-300 focus:border-emerald-400 transition bg-gray-50"
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <button
          onClick={() => setShowAdvanced(!showAdvanced)}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border transition-all ${
            showAdvanced || hasActiveFilters
              ? "bg-emerald-50 border-emerald-300 text-emerald-700"
              : "border-gray-200 text-gray-600 hover:bg-gray-50"
          }`}
        >
          <SlidersHorizontal size={15} />
          Filters
          {hasActiveFilters && (
            <span className="bg-emerald-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
              !
            </span>
          )}
        </button>
      </div>

      {/* Category pills */}
      <div className="flex gap-2 mt-3 overflow-x-auto pb-1 scrollbar-hide">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`flex-shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
              category === cat
                ? "bg-emerald-500 text-white shadow-md shadow-emerald-200"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Advanced filters */}
      {showAdvanced && (
        <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Price slider */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
                Max Price
              </label>
              <span className="text-sm font-bold text-emerald-600">
                {maxPrice >= MAX_PRICE_LIMIT
                  ? "Any Price"
                  : `৳${maxPrice.toLocaleString()}`}
              </span>
            </div>
            <input
              type="range"
              min={MIN_PRICE_LIMIT}
              max={MAX_PRICE_LIMIT}
              step={500}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full h-2 rounded-full appearance-none cursor-pointer accent-emerald-500"
              style={{
                background: `linear-gradient(to right, #10b981 0%, #10b981 ${sliderPercent}%, #e5e7eb ${sliderPercent}%, #e5e7eb 100%)`,
              }}
            />
            <div className="flex justify-between text-[10px] text-gray-400 mt-1">
              <span>৳{MIN_PRICE_LIMIT.toLocaleString()}</span>
              <span>Any</span>
            </div>
          </div>

          {/* Duration dropdown */}
          <div className="relative">
            <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide block mb-2">
              Duration
            </label>
            <button
              onClick={() => setDurationOpen(!durationOpen)}
              className="w-full flex items-center justify-between px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-700 hover:border-emerald-300 transition focus:outline-none focus:ring-2 focus:ring-emerald-300"
            >
              <span>{DURATIONS.find((d) => d.value === duration)?.label || "Any Duration"}</span>
              <ChevronDown
                size={15}
                className={`text-gray-400 transition-transform ${durationOpen ? "rotate-180" : ""}`}
              />
            </button>
            {durationOpen && (
              <div className="absolute top-full mt-1 left-0 right-0 bg-white border border-gray-100 rounded-xl shadow-lg z-20 overflow-hidden">
                {DURATIONS.map((d) => (
                  <button
                    key={d.value}
                    onClick={() => { setDuration(d.value); setDurationOpen(false); }}
                    className={`w-full text-left px-4 py-2.5 text-sm hover:bg-emerald-50 transition ${
                      duration === d.value ? "text-emerald-600 font-semibold bg-emerald-50" : "text-gray-700"
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Result count + clear */}
      {(hasActiveFilters || totalCount > 0) && (
        <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-50">
          <p className="text-xs text-gray-500">
            Showing{" "}
            <span className="font-semibold text-gray-700">{filteredCount}</span>
            {" "}of{" "}
            <span className="font-semibold text-gray-700">{totalCount}</span>
            {" "}tours
          </p>
          {hasActiveFilters && (
            <button
              onClick={clearAll}
              className="text-xs text-red-400 hover:text-red-600 font-medium flex items-center gap-1 transition"
            >
              <X size={12} />
              Clear all
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchFilter;