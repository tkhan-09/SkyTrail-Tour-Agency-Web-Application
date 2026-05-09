import { Link } from "react-router-dom";
import { MapPin, Clock, Users, Star, ArrowRight } from "lucide-react";

const TourCard = ({ tour }) => {
  const {
    id,
    title,
    location,
    price,
    duration_days,
    available_seats,
    rating,
    review_count,
    image_url,
    category,
    is_featured,
  } = tour;

  const isSoldOut = available_seats === 0;
  const isLowStock = available_seats > 0 && available_seats <= 5;

  return (
    <div className="group relative bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-2xl transition-all duration-500 hover:-translate-y-1 flex flex-col">
      {/* Image */}
      <div className="relative h-52 overflow-hidden bg-gradient-to-br from-emerald-400 to-teal-600">
        {image_url ? (
          <img
            src={image_url}
            alt={title}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
            onError={(e) => {
              e.target.style.display = "none";
            }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-6xl opacity-30">🏔️</span>
          </div>
        )}

        {/* Overlay gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex gap-2">
          {is_featured && (
            <span className="bg-amber-400 text-amber-900 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wide">
              ⭐ Featured
            </span>
          )}
          {category && (
            <span className="bg-white/20 backdrop-blur text-white text-[10px] font-semibold px-2.5 py-1 rounded-full uppercase tracking-wide border border-white/30">
              {category}
            </span>
          )}
        </div>

        {/* Sold out overlay */}
        {isSoldOut && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <span className="bg-red-500 text-white text-sm font-bold px-4 py-2 rounded-full">
              Sold Out
            </span>
          </div>
        )}

        {/* Low stock badge */}
        {isLowStock && !isSoldOut && (
          <div className="absolute top-3 right-3">
            <span className="bg-red-500 text-white text-[10px] font-bold px-2.5 py-1 rounded-full animate-pulse">
              Only {available_seats} left!
            </span>
          </div>
        )}

        {/* Price pill */}
        <div className="absolute bottom-3 right-3">
          <div className="bg-white rounded-xl px-3 py-1.5 shadow-lg">
            <span className="text-xs text-gray-500 block leading-none">from</span>
            <span className="text-emerald-600 font-bold text-base leading-tight">
              ৳{Number(price).toLocaleString()}
            </span>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col flex-1">
        {/* Rating */}
        {rating > 0 && (
          <div className="flex items-center gap-1.5 mb-2">
            <div className="flex">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star
                  key={s}
                  size={12}
                  className={
                    s <= Math.round(rating)
                      ? "text-amber-400 fill-amber-400"
                      : "text-gray-200 fill-gray-200"
                  }
                />
              ))}
            </div>
            <span className="text-xs text-gray-500">
              {Number(rating).toFixed(1)} ({review_count || 0} reviews)
            </span>
          </div>
        )}

        <h3 className="font-bold text-gray-800 text-base leading-snug mb-1 line-clamp-2 group-hover:text-emerald-600 transition-colors">
          {title}
        </h3>

        {/* Meta */}
        <div className="flex items-center gap-3 mt-1 mb-3">
          <div className="flex items-center gap-1 text-gray-500 text-xs">
            <MapPin size={12} className="text-emerald-500" />
            <span className="truncate max-w-[90px]">{location}</span>
          </div>
          <div className="flex items-center gap-1 text-gray-500 text-xs">
            <Clock size={12} className="text-blue-400" />
            <span>{duration_days} days</span>
          </div>
          <div className="flex items-center gap-1 text-gray-500 text-xs">
            <Users size={12} className="text-purple-400" />
            <span>{available_seats} seats</span>
          </div>
        </div>

        {/* CTA */}
        <div className="mt-auto">
          <Link
            to={`/tours/${id}`}
            className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 ${
              isSoldOut
                ? "bg-gray-100 text-gray-400 cursor-not-allowed pointer-events-none"
                : "bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:from-emerald-600 hover:to-teal-600 hover:shadow-lg hover:shadow-emerald-200 active:scale-95"
            }`}
          >
            {isSoldOut ? "Sold Out" : "View Details"}
            {!isSoldOut && (
              <ArrowRight
                size={15}
                className="group-hover:translate-x-1 transition-transform"
              />
            )}
          </Link>
        </div>
      </div>
    </div>
  );
};

export default TourCard;