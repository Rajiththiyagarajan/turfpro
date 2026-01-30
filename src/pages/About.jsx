import React, { useEffect, useState } from "react";
import BackButton from "../components/BackButton"; // Import BackButton

/* 🔢 COUNTER COMPONENT */
function Counter({ end, duration = 2000 }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let start = 0;
    const increment = end / (duration / 16);

    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(Math.ceil(start));
      }
    }, 16);

    return () => clearInterval(timer);
  }, [end, duration]);

  return <>{count}</>;
}

function About() {
  return (
    <div className="pt-28 pb-24 bg-gray-50">

      {/* BACK BUTTON */}
      <div className="max-w-7xl mx-auto px-10 mb-6">
        <BackButton text="Back" goTo="/" />
      </div>

      {/* HERO STRIP */}
      <section className="relative mb-40">
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/70 to-transparent"></div>

        <img
          src="https://images.unsplash.com/photo-1508609349937-5ec4ae374ebf"
          alt="sports"
          className="w-full h-[70vh] object-cover"
        />

        <div className="absolute inset-0 flex items-center px-16 text-white">
          <div className="max-w-2xl">
            <h1 className="text-6xl font-extrabold leading-tight mb-6">
              Built for <span className="text-green-500">Players</span>
              <br /> Powered by <span className="text-green-500">Passion</span>
            </h1>

            <p className="text-lg text-gray-200 mb-8">
              A next-generation sports booking platform designed to help
              players focus on the game — not the hassle.
            </p>

            <button className="bg-green-500 hover:bg-green-600 px-8 py-4 rounded-full font-semibold text-lg transition transform hover:scale-105">
              Explore Turfs
            </button>
          </div>
        </div>
      </section>

      {/* WHY WE EXIST – PREMIUM */}
      <section className="max-w-7xl mx-auto px-10 mb-40">
        <h2 className="text-4xl font-extrabold text-center mb-16">
          Why Players Choose <span className="text-green-500">Us</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          {[
            {
              title: "Instant Booking",
              desc: "Real-time availability with one-tap booking — no calls, no delays.",
              icon: "⚡",
            },
            {
              title: "Premium Venues",
              desc: "Handpicked, verified turfs built for performance and safety.",
              icon: "🏟️",
            },
            {
              title: "Player First",
              desc: "Designed by players who understand what the game needs.",
              icon: "🔥",
            },
          ].map((item, i) => (
            <div
              key={i}
              className="relative bg-white/70 backdrop-blur-xl border border-gray-200
              rounded-3xl p-12 hover:-translate-y-4 hover:shadow-2xl
              transition-all duration-500"
            >
              <div className="absolute -top-6 left-10 w-14 h-14 rounded-2xl bg-green-500 text-white
              flex items-center justify-center text-2xl shadow-lg">
                {item.icon}
              </div>

              <h3 className="text-2xl font-bold mb-4 mt-6">
                {item.title}
              </h3>
              <p className="text-gray-600 leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* IMPACT NUMBERS */}
      <section className="max-w-7xl mx-auto px-10 mb-40">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10 text-center">

          <div className="bg-white rounded-3xl p-12 shadow-md hover:shadow-xl transition">
            <h3 className="text-5xl font-extrabold text-green-500">
              <Counter end={150} />+
            </h3>
            <p className="mt-4 text-gray-600 font-medium">Turfs</p>
          </div>

          <div className="bg-white rounded-3xl p-12 shadow-md hover:shadow-xl transition">
            <h3 className="text-5xl font-extrabold text-green-500">
              <Counter end={10000} />+
            </h3>
            <p className="mt-4 text-gray-600 font-medium">Players</p>
          </div>

          <div className="bg-white rounded-3xl p-12 shadow-md hover:shadow-xl transition">
            <h3 className="text-5xl font-extrabold text-green-500">
              <Counter end={20} />+
            </h3>
            <p className="mt-4 text-gray-600 font-medium">Cities</p>
          </div>

          <div className="bg-white rounded-3xl p-12 shadow-md hover:shadow-xl transition">
            <h3 className="text-5xl font-extrabold text-green-500">
              <Counter end={24} />/7
            </h3>
            <p className="mt-4 text-gray-600 font-medium">Support</p>
          </div>

        </div>
      </section>

      {/* FINAL CTA – PREMIUM */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-black via-gray-900 to-black"></div>

        <div className="relative max-w-7xl mx-auto px-10 py-32 text-center text-white">
          <h2 className="text-6xl font-extrabold mb-6 leading-tight">
            Your Game <span className="text-green-500">Starts Here</span>
          </h2>

          <p className="text-gray-300 mb-12 max-w-2xl mx-auto text-lg">
            Discover premium sports venues near you, book instantly,
            and focus on what really matters — the game.
          </p>

          <div className="flex justify-center gap-6 flex-wrap">
            <button className="bg-green-500 hover:bg-green-600 px-12 py-5 rounded-full
            text-lg font-semibold transition transform hover:scale-105 shadow-xl">
              Book a Turf
            </button>

            <button className="border border-white/30 hover:bg-white hover:text-black
            px-12 py-5 rounded-full text-lg font-semibold transition">
              Explore Sports
            </button>
          </div>
        </div>
      </section>

    </div>
  );
}

export default About;
