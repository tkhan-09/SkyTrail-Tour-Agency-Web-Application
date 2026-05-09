import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "../api/axios";
import TourCard from "../components/TourCard";

export default function Home() {
  const [featured, setFeatured] = useState([]);

  useEffect(() => {
    axios.get("/tours/?limit=6")
      .then(r => setFeatured(r.data))
      .catch(() => setFeatured([]));
  }, []);

  return (
    <div className="min-h-screen bg-stone-50">
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-emerald-800 to-teal-900 text-white py-32 px-6 text-center overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[url('https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1400')] bg-cover bg-center" />
        <div className="relative max-w-3xl mx-auto">
          <p className="text-emerald-300 text-sm font-mono uppercase tracking-widest mb-4">Discover Bangladesh</p>
          <h1 className="font-display text-5xl md:text-6xl font-bold mb-6 leading-tight">
            Your Journey<br />Starts Here
          </h1>
          <p className="text-emerald-100 text-lg mb-10 max-w-xl mx-auto">
            Handcrafted tour packages across Bangladesh's most breathtaking destinations.
          </p>
          <Link
            to="/tours"
            className="inline-block bg-white text-emerald-800 font-semibold px-8 py-3 rounded-full hover:bg-emerald-50 transition"
          >
            Explore Tours
          </Link>
        </div>
      </section>

      {/* Featured Tours */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <div className="text-center mb-12">
          <p className="text-xs font-mono uppercase tracking-widest text-stone-400 mb-2">Hand-picked for you</p>
          <h2 className="font-display text-3xl font-bold text-stone-800">Featured Tours</h2>
        </div>
        {featured.length === 0 ? (
          <p className="text-center text-stone-400">No tours available yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featured.map(tour => <TourCard key={tour.id} tour={tour} />)}
          </div>
        )}
        <div className="text-center mt-10">
          <Link to="/tours" className="inline-block border border-emerald-600 text-emerald-700 px-6 py-2 rounded-full hover:bg-emerald-50 transition text-sm font-medium">
            View All Tours →
          </Link>
        </div>
      </section>

      {/* Why us */}
      <section className="bg-white py-20 px-6">
        <div className="max-w-4xl mx-auto text-center mb-12">
          <h2 className="font-display text-3xl font-bold text-stone-800">Why SkyTrail?</h2>
        </div>
        <div className="max-w-4xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-8 text-center">
          {[
            { icon: "🗺️", title: "Expert Guides", desc: "Local guides who know every hidden gem." },
            { icon: "💳", title: "Easy Booking", desc: "Book in minutes with bKash or cash." },
            { icon: "⭐", title: "Trusted Reviews", desc: "Thousands of happy travellers." },
          ].map(item => (
            <div key={item.title} className="p-6 rounded-2xl bg-stone-50 border border-stone-100">
              <div className="text-4xl mb-4">{item.icon}</div>
              <h3 className="font-semibold text-stone-800 mb-2">{item.title}</h3>
              <p className="text-stone-500 text-sm">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
