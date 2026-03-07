// import React, { useEffect, useMemo, useState } from "react";
// import { Link } from "react-router-dom";
// import BackButton from "../components/BackButton";

// /* COUNTER COMPONENT */
// function Counter({ end, duration = 2000, suffix = "" }) {
//   const prefersReducedMotion = useMemo(() => {
//     if (typeof window === "undefined") return false;
//     return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
//   }, []);

//   const [count, setCount] = useState(() => (prefersReducedMotion ? end : 0));

//   useEffect(() => {
//     if (prefersReducedMotion) {
//       return undefined;
//     }

//     let frameId = 0;
//     const startTime = performance.now();

//     const tick = (now) => {
//       const elapsed = now - startTime;
//       const progress = Math.min(elapsed / duration, 1);
//       const eased = 1 - Math.pow(1 - progress, 3);
//       const next = Math.round(end * eased);
//       setCount(next);
//       if (progress < 1) {
//         frameId = requestAnimationFrame(tick);
//       }
//     };

//     frameId = requestAnimationFrame(tick);
//     return () => cancelAnimationFrame(frameId);
//   }, [duration, end, prefersReducedMotion]);

//   return (
//     <>
//       {count.toLocaleString()}
//       {suffix}
//     </>
//   );
// }

// function About() {
//   const values = [
//     {
//       title: "Built for Speed",
//       desc: "Reserve the best turfs in seconds with real-time availability and instant confirmation.",
//       icon: "?",
//     },
//     {
//       title: "Verified Venues",
//       desc: "Every venue is reviewed for safety, surface quality, and amenities before it goes live.",
//       icon: "???",
//     },
//     {
//       title: "Player First",
//       desc: "We obsess over details that make the game smoother, from booking to kickoff.",
//       icon: "??",
//     },
//   ];

//   const milestones = [
//     { year: "2021", text: "Prototype launched with 12 partner turfs." },
//     { year: "2022", text: "Mobile-first booking flow redesigned for speed." },
//     { year: "2023", text: "Expanded to 10 cities and 5K+ weekly bookings." },
//     { year: "2024", text: "Introduced verified ratings and anti-cancellation policy." },
//   ];

//   const testimonials = [
//     {
//       name: "Rahul M.",
//       role: "Weekend Captain",
//       quote:
//         "Booking went from a 20-minute call chain to 20 seconds. We just play now.",
//     },
//     {
//       name: "Anika S.",
//       role: "Tournament Organizer",
//       quote:
//         "The venue quality is consistent. That reliability is everything for our events.",
//     },
//     {
//       name: "Imran K.",
//       role: "5-a-side Regular",
//       quote:
//         "Transparent pricing and instant confirmation. It feels like the app gets players.",
//     },
//   ];

//   return (
//     <div className="about-root pt-24 pb-28">
//       <div className="max-w-7xl mx-auto px-6 md:px-10 mb-6">
//         <BackButton text="Back" goTo="/" />
//       </div>

//       {/* HERO */}
//       <section className="relative mb-28">
//         <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(34,197,94,0.18),transparent_55%)]" />
//         <div className="absolute inset-0 bg-linear-to-r from-black/85 via-black/60 to-transparent" />

//         <img
//           src="https://images.unsplash.com/photo-1508609349937-5ec4ae374ebf"
//           alt="Players on a sports turf"
//           className="w-full h-[70vh] md:h-[78vh] object-cover"
//           loading="eager"
//           decoding="async"
//         />

//         <div className="absolute inset-0 flex items-center px-6 md:px-16 text-white">
//           <div className="max-w-2xl">
//             <p className="eyebrow mb-4">About the platform</p>
//             <h1 className="hero-title mb-6">
//               Built for <span className="text-green-400">Players</span>
//               <br /> Powered by <span className="text-green-400">Passion</span>
//             </h1>

//             <p className="text-base md:text-lg text-gray-200 mb-8 leading-relaxed">
//               A next-generation sports booking platform designed to help players
//               focus on the game ? not the hassle.
//             </p>

//             <div className="flex flex-wrap gap-4">
//               <Link className="btn-primary" to="/slot">
//                 Explore Turfs
//               </Link>
//               <Link className="btn-secondary" to="/videos">
//                 Watch How It Works
//               </Link>
//             </div>
//           </div>
//         </div>
//       </section>

//       {/* WHY WE EXIST */}
//       <section className="max-w-7xl mx-auto px-6 md:px-10 mb-28">
//         <div className="text-center mb-14">
//           <p className="eyebrow">Why players choose us</p>
//           <h2 className="section-title mt-3">
//             A booking experience <span className="text-green-500">crafted"</span> for teams
//           </h2>
//         </div>

//         <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
//           {values.map((item) => (
//             <div
//               key={item.title}
//               className="card hover:-translate-y-2 hover:shadow-2xl transition-all duration-500"
//             >
//               <div className="icon-badge">{item.icon}</div>
//               <h3 className="text-2xl font-bold mb-3 mt-6">{item.title}</h3>
//               <p className="text-gray-600 leading-relaxed">{item.desc}</p>
//             </div>
//           ))}
//         </div>
//       </section>

//       {/* IMPACT */}
//       <section className="max-w-7xl mx-auto px-6 md:px-10 mb-28">
//         <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
//           <div className="stat-card">
//             <h3 className="stat-number">
//               <Counter end={150} suffix="+" />
//             </h3>
//             <p className="stat-label">Turfs</p>
//           </div>

//           <div className="stat-card">
//             <h3 className="stat-number">
//               <Counter end={10000} suffix="+" />
//             </h3>
//             <p className="stat-label">Players</p>
//           </div>

//           <div className="stat-card">
//             <h3 className="stat-number">
//               <Counter end={20} suffix="+" />
//             </h3>
//             <p className="stat-label">Cities</p>
//           </div>

//           <div className="stat-card">
//             <h3 className="stat-number">
//               <Counter end={24} suffix="/7" />
//             </h3>
//             <p className="stat-label">Support</p>
//           </div>
//         </div>
//       </section>

//       {/* MISSION + TIMELINE */}
//       <section className="max-w-7xl mx-auto px-6 md:px-10 mb-28">
//         <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-12 items-start">
//           <div className="glass-panel">
//             <p className="eyebrow">Our mission</p>
//             <h3 className="section-title mt-3">Make every match feel effortless</h3>
//             <p className="text-gray-600 mt-4 leading-relaxed">
//               We build tools that remove friction for players and venue owners.
//               From instant booking to verified ratings, the goal is simple: more
//               time playing and less time planning.
//             </p>
//             <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
//               <div className="pill">Fair pricing, no surprises</div>
//               <div className="pill">Reliable confirmations</div>
//               <div className="pill">Trusted partner venues</div>
//               <div className="pill">Community-first design</div>
//             </div>
//           </div>

//           <div className="timeline">
//             <p className="eyebrow">Milestones</p>
//             <h3 className="section-title mt-3">How we got here</h3>
//             <div className="mt-6 space-y-5">
//               {milestones.map((item) => (
//                 <div key={item.year} className="timeline-item">
//                   <span className="timeline-year">{item.year}</span>
//                   <p className="text-gray-700">{item.text}</p>
//                 </div>
//               ))}
//             </div>
//           </div>
//         </div>
//       </section>

//       {/* TESTIMONIALS */}
//       <section className="max-w-7xl mx-auto px-6 md:px-10 mb-28">
//         <div className="text-center mb-12">
//           <p className="eyebrow">What players say</p>
//           <h2 className="section-title mt-3">Loved by teams across the city</h2>
//         </div>
//         <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
//           {testimonials.map((item) => (
//             <div key={item.name} className="testimonial-card">
//               <p className="text-gray-700 leading-relaxed">?{item.quote}?</p>
//               <div className="mt-6">
//                 <p className="font-semibold text-gray-900">{item.name}</p>
//                 <p className="text-sm text-gray-500">{item.role}</p>
//               </div>
//             </div>
//           ))}
//         </div>
//       </section>

//       {/* FINAL CTA */}
//       <section className="relative overflow-hidden">
//         <div className="absolute inset-0 bg-linear-to-r from-black via-gray-900 to-black"></div>
//         <div className="absolute inset-0 opacity-60 bg-[radial-gradient(circle_at_center,rgba(34,197,94,0.2),transparent_60%)]" />

//         <div className="relative max-w-7xl mx-auto px-6 md:px-10 py-24 text-center text-white">
//           <h2 className="cta-title mb-5">
//             Your Game <span className="text-green-400">Starts Here</span>
//           </h2>

//           <p className="text-gray-300 mb-10 max-w-2xl mx-auto text-lg">
//             Discover premium sports venues near you, book instantly, and focus
//             on what really matters ? the game.
//           </p>

//           <div className="flex justify-center gap-4 flex-wrap">
//             <Link className="btn-primary" to="/book">
//               Book a Turf
//             </Link>

//             <Link className="btn-ghost" to="/shop">
//               Explore Sports
//             </Link>
//           </div>
//         </div>
//       </section>

//       <style>{`
//         @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Archivo:wght@400;500;600;700&display=swap');

//         .about-root {
//           background: #f8fafc;
//           font-family: 'Archivo', 'Segoe UI', sans-serif;
//         }

//         .hero-title {
//           font-family: 'Bebas Neue', 'Archivo', sans-serif;
//           font-size: clamp(3rem, 6vw, 5.5rem);
//           letter-spacing: 0.02em;
//           line-height: 0.95;
//         }

//         .section-title {
//           font-family: 'Bebas Neue', 'Archivo', sans-serif;
//           font-size: clamp(2.3rem, 4vw, 3.4rem);
//           letter-spacing: 0.02em;
//           line-height: 1.05;
//         }

//         .cta-title {
//           font-family: 'Bebas Neue', 'Archivo', sans-serif;
//           font-size: clamp(3rem, 5vw, 4.6rem);
//           letter-spacing: 0.02em;
//           line-height: 1;
//         }

//         .eyebrow {
//           text-transform: uppercase;
//           letter-spacing: 0.3em;
//           font-size: 0.7rem;
//           font-weight: 600;
//           color: rgba(15, 23, 42, 0.6);
//         }

//         .btn-primary {
//           background: #22c55e;
//           color: #0b0f13;
//           padding: 0.9rem 2.2rem;
//           border-radius: 999px;
//           font-weight: 700;
//           box-shadow: 0 12px 24px rgba(34, 197, 94, 0.35);
//           transition: transform 0.2s ease, background 0.2s ease;
//         }

//         .btn-primary:hover {
//           background: #16a34a;
//           transform: translateY(-2px);
//         }

//         .btn-secondary {
//           border: 1px solid rgba(255, 255, 255, 0.3);
//           padding: 0.9rem 2.2rem;
//           border-radius: 999px;
//           font-weight: 600;
//           color: #fff;
//           transition: background 0.2s ease, color 0.2s ease;
//         }

//         .btn-secondary:hover {
//           background: #fff;
//           color: #0f172a;
//         }

//         .btn-ghost {
//           border: 1px solid rgba(255, 255, 255, 0.25);
//           padding: 0.9rem 2.2rem;
//           border-radius: 999px;
//           font-weight: 600;
//           color: #fff;
//           transition: background 0.2s ease, color 0.2s ease;
//         }

//         .btn-ghost:hover {
//           background: #fff;
//           color: #0f172a;
//         }

//         .card {
//           position: relative;
//           background: rgba(255, 255, 255, 0.75);
//           border: 1px solid rgba(148, 163, 184, 0.35);
//           border-radius: 24px;
//           padding: 2.5rem 2.4rem;
//           backdrop-filter: blur(12px);
//         }

//         .icon-badge {
//           position: absolute;
//           top: -1.5rem;
//           left: 2.25rem;
//           width: 3.5rem;
//           height: 3.5rem;
//           border-radius: 1.25rem;
//           background: #22c55e;
//           color: #fff;
//           display: flex;
//           align-items: center;
//           justify-content: center;
//           font-size: 1.6rem;
//           box-shadow: 0 12px 20px rgba(34, 197, 94, 0.35);
//         }

//         .stat-card {
//           background: #fff;
//           border-radius: 24px;
//           padding: 2.5rem 1.5rem;
//           box-shadow: 0 16px 30px rgba(15, 23, 42, 0.08);
//           transition: transform 0.2s ease, box-shadow 0.2s ease;
//         }

//         .stat-card:hover {
//           transform: translateY(-4px);
//           box-shadow: 0 20px 40px rgba(15, 23, 42, 0.12);
//         }

//         .stat-number {
//           font-size: clamp(2.3rem, 4vw, 3.4rem);
//           font-weight: 800;
//           color: #22c55e;
//         }

//         .stat-label {
//           margin-top: 0.8rem;
//           color: #64748b;
//           font-weight: 600;
//         }

//         .glass-panel {
//           background: rgba(255, 255, 255, 0.85);
//           border: 1px solid rgba(148, 163, 184, 0.35);
//           border-radius: 28px;
//           padding: 2.8rem;
//           box-shadow: 0 18px 40px rgba(15, 23, 42, 0.08);
//         }

//         .pill {
//           border-radius: 999px;
//           border: 1px solid rgba(34, 197, 94, 0.35);
//           padding: 0.6rem 1rem;
//           font-weight: 600;
//           color: #0f172a;
//           background: rgba(34, 197, 94, 0.08);
//         }

//         .timeline {
//           background: #0f172a;
//           border-radius: 28px;
//           padding: 2.5rem;
//           color: #e2e8f0;
//           box-shadow: 0 18px 40px rgba(15, 23, 42, 0.25);
//         }

//         .timeline .eyebrow {
//           color: rgba(226, 232, 240, 0.7);
//         }

//         .timeline-item {
//           display: grid;
//           grid-template-columns: 70px 1fr;
//           gap: 1rem;
//           align-items: center;
//         }

//         .timeline-year {
//           font-size: 1.3rem;
//           font-weight: 700;
//           color: #22c55e;
//         }

//         .testimonial-card {
//           background: #fff;
//           border-radius: 24px;
//           padding: 2.2rem;
//           box-shadow: 0 14px 28px rgba(15, 23, 42, 0.08);
//         }
//       `}</style>
//     </div>
//   );
// }

// export default About;

// import React from "react";
// import { Link } from "react-router-dom";
// import BackButton from "../components/BackButton";

// function About() {
//   const features = [
//     {
//       icon: "⚡",
//       title: "Instant slot availability",
//       description: "Real-time availability with no double-bookings",
//     },
//     {
//       icon: "📅",
//       title: "Automated time-slot generation",
//       description: "Intelligent slot management and scheduling",
//     },
//     {
//       icon: "🔒",
//       title: "Secure booking system",
//       description: "Protected confirmations and data security",
//     },
//     {
//       icon: "💳",
//       title: "Smooth payment integration",
//       description: "Fast, secure, and hassle-free payments",
//     },
//     {
//       icon: "⭐",
//       title: "Transparent review system",
//       description: "Real player ratings and honest feedback",
//     },
//     {
//       icon: "📊",
//       title: "Powerful admin dashboards",
//       description: "Deep insights for owners and managers",
//     },
//   ];

//   const differentiators = [
//     {
//       icon: "🧑‍💼",
//       title: "Multi-Role Access Control",
//       description: "Tailored views for owners, managers, and players",
//     },
//     {
//       icon: "🗺",
//       title: "Region-Based Management",
//       description: "Organize turfs by city and zone for easy scaling",
//     },
//     {
//       icon: "⏱",
//       title: "Smart Slot Management",
//       description: "Auto-blocking, buffers, and recurring slots",
//     },
//     {
//       icon: "📱",
//       title: "User-Friendly Experience",
//       description: "Intuitive design for all users",
//     },
//     {
//       icon: "🔐",
//       title: "Security & Reliability",
//       description: "Enterprise-grade security standards",
//     },
//   ];

//   return (
//     <div className="min-h-screen bg-linear-to-b from-gray-50 to-white">
//       {/* Header with BackButton */}
//       <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-8">
//         <BackButton text="Back" goTo="/" />
//       </div>

//       {/* Hero Section - Who We Are */}
//       <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20">
//         <div className="bg-white/80 backdrop-blur-sm rounded-3xl border border-gray-200/50 p-8 md:p-12 shadow-xl hover:shadow-2xl transition-all duration-300">
//           <span className="text-sm font-semibold tracking-wider text-green-600 uppercase">
//             🚀 Who We Are
//           </span>
//           <h1 className="font-['Bebas_Neue'] text-5xl md:text-7xl lg:text-8xl tracking-tight text-gray-900 mt-2">
//             Zeta <span className="text-green-500">Turf</span>
//           </h1>
//           <p className="text-xl md:text-2xl text-gray-700 max-w-3xl mt-4 leading-relaxed">
//             A smart, scalable, and modern turf booking management platform
//             designed to simplify sports facility management.
//           </p>
//           <p className="text-lg text-gray-600 max-w-2xl mt-4">
//             We help turf owners, regional managers, and players connect through
//             a seamless digital ecosystem — making booking, management, and
//             payments effortless.
//           </p>
//           <div className="flex flex-wrap gap-4 mt-8">
//             <Link
//               to="/slot"
//               className="px-8 py-4 bg-green-500 text-gray-900 rounded-full font-bold shadow-lg shadow-green-500/30 hover:bg-green-600 hover:-translate-y-1 transition-all duration-200"
//             >
//               Explore Turfs
//             </Link>
//             <Link
//               to="/how-it-works"
//               className="px-8 py-4 border border-gray-300 text-gray-700 rounded-full font-semibold hover:bg-white hover:border-gray-400 hover:-translate-y-1 transition-all duration-200"
//             >
//               How It Works
//             </Link>
//           </div>
//         </div>
//       </section>

//       {/* Mission Section */}
//       <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20">
//         <div className="text-center mb-12">
//           <span className="text-sm font-semibold tracking-wider text-green-600 uppercase">
//             🎯 Our Mission
//           </span>
//           <h2 className="font-['Bebas_Neue'] text-4xl md:text-5xl text-gray-900 mt-2">
//             Digitize & streamline sports ground bookings
//           </h2>
//         </div>

//         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//           {features.map((feature, index) => (
//             <div
//               key={index}
//               className="group bg-white rounded-2xl p-6 border border-gray-200 hover:border-green-200 hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
//             >
//               <div className="text-4xl mb-4 group-hover:scale-110 transition-transform duration-300">
//                 {feature.icon}
//               </div>
//               <h3 className="text-xl font-bold text-gray-900 mb-2">
//                 {feature.title}
//               </h3>
//               <p className="text-gray-600">{feature.description}</p>
//             </div>
//           ))}
//         </div>

//         <div className="mt-8 p-6 bg-green-50 rounded-2xl border border-green-100">
//           <p className="text-lg text-gray-800 text-center">
//             ⚡ We aim to remove manual booking errors and bring complete
//             automation to turf management.
//           </p>
//         </div>
//       </section>

//       {/* What Makes Us Different */}
//       <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20">
//         <div className="bg-gray-900 rounded-3xl p-8 md:p-12 text-white">
//           <div className="text-center mb-10">
//             <span className="text-sm font-semibold tracking-wider text-green-400 uppercase">
//               ⚡ What Makes Zeta Turf Different?
//             </span>
//             <h2 className="font-['Bebas_Neue'] text-4xl md:text-5xl text-white mt-2">
//               Beyond traditional systems
//             </h2>
//           </div>

//           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//             {differentiators.map((item, index) => (
//               <div
//                 key={index}
//                 className="bg-gray-800/50 rounded-xl p-6 border border-gray-700 hover:border-green-500/50 transition-all duration-300 hover:-translate-y-1"
//               >
//                 <div className="text-3xl mb-3">{item.icon}</div>
//                 <h3 className="text-xl font-bold text-white mb-2">
//                   {item.title}
//                 </h3>
//                 <p className="text-gray-300 text-sm">{item.description}</p>
//               </div>
//             ))}
//           </div>
//         </div>
//       </section>

//       {/* Vision Section */}
//       <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20">
//         <div className="relative overflow-hidden rounded-3xl">
//           {/* Background gradient */}
//           <div className="absolute inset-0 bg-linear-to-r from-green-600 to-green-400"></div>
//           <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.8),transparent_60%)]"></div>

//           <div className="relative p-8 md:p-16 text-center text-white">
//             <span className="text-sm font-semibold tracking-wider text-white/80 uppercase mb-4 inline-block">
//               🌍 Our Vision
//             </span>
//             <h2 className="font-['Bebas_Neue'] text-4xl md:text-6xl text-white mb-6">
//               Complete sports facility <br />
//               <span className="text-yellow-300">management ecosystem</span>
//             </h2>

//             <p className="text-xl text-white/90 max-w-3xl mx-auto mb-8">
//               We envision a future where every sports facility — from local
//               grounds to professional arenas — operates digitally with full
//               transparency and automation.
//             </p>

//             <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-6 max-w-2xl mx-auto">
//               <p className="text-2xl font-bold text-white">
//                 Zeta Turf is not just a booking platform.
//               </p>
//               <p className="text-xl text-white mt-2">
//                 It's a complete sports facility management ecosystem.
//               </p>
//             </div>

//             <div className="flex flex-wrap gap-4 justify-center mt-10">
//               <Link
//                 to="/book"
//                 className="px-8 py-4 bg-white text-green-600 rounded-full font-bold shadow-lg hover:bg-gray-100 hover:-translate-y-1 transition-all duration-200"
//               >
//                 Book a Turf
//               </Link>
//               <Link
//                 to="/partner"
//                 className="px-8 py-4 border-2 border-white text-white rounded-full font-semibold hover:bg-white/10 hover:-translate-y-1 transition-all duration-200"
//               >
//                 Become a Partner
//               </Link>
//             </div>
//           </div>
//         </div>
//       </section>

//       {/* Stats Section (optional but adds credibility) */}
//       <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20">
//         <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
//           {[
//             { number: "200+", label: "Turfs" },
//             { number: "50K+", label: "Players" },
//             { number: "25+", label: "Cities" },
//             { number: "24/7", label: "Support" },
//           ].map((stat, index) => (
//             <div
//               key={index}
//               className="bg-white rounded-2xl p-6 text-center shadow-lg hover:shadow-xl transition-shadow"
//             >
//               <div className="text-3xl md:text-4xl font-bold text-green-500">
//                 {stat.number}
//               </div>
//               <div className="text-gray-600 font-medium mt-2">{stat.label}</div>
//             </div>
//           ))}
//         </div>
//       </section>
//     </div>
//   );
// }

// export default About;

// import React from "react";
// import { Link } from "react-router-dom";
// import BackButton from "../components/BackButton";

// function About() {
//   const features = [
//     {
//       icon: "⚡",
//       title: "Instant slot availability",
//       description: "Real-time availability with zero double-booking",
//       gradient: "from-amber-500 to-orange-500",
//     },
//     {
//       icon: "📅",
//       title: "Automated time-slot generation",
//       description: "AI-powered slot optimization",
//       gradient: "from-blue-500 to-cyan-500",
//     },
//     {
//       icon: "🔒",
//       title: "Secure booking system",
//       description: "Bank-grade encryption & protection",
//       gradient: "from-purple-500 to-pink-500",
//     },
//     {
//       icon: "💳",
//       title: "Smooth payment integration",
//       description: "20+ payment methods, instant settlements",
//       gradient: "from-emerald-500 to-teal-500",
//     },
//     {
//       icon: "⭐",
//       title: "Transparent review system",
//       description: "Verified players, authentic feedback",
//       gradient: "from-yellow-500 to-amber-500",
//     },
//     {
//       icon: "📊",
//       title: "Powerful admin dashboards",
//       description: "Real-time analytics & insights",
//       gradient: "from-indigo-500 to-purple-500",
//     },
//   ];

//   const differentiators = [
//     {
//       icon: "🧑‍💼",
//       title: "Multi-Role Access Control",
//       description: "Granular permissions for owners, managers, players",
//       metric: "3 role types",
//     },
//     {
//       icon: "🗺",
//       title: "Region-Based Management",
//       description: "Geo-distributed turf network",
//       metric: "25+ cities",
//     },
//     {
//       icon: "⏱",
//       title: "Smart Slot Management",
//       description: "Dynamic pricing & auto-buffers",
//       metric: "99.9% accuracy",
//     },
//     {
//       icon: "📱",
//       title: "User-Friendly Experience",
//       description: "Native-feel, 60fps interactions",
//       metric: "4.9★ rating",
//     },
//     {
//       icon: "🔐",
//       title: "Security & Reliability",
//       description: "SOC2 compliant, 99.99% uptime",
//       metric: "ISO 27001",
//     },
//   ];

//   const milestones = [
//     { year: "2023", event: "Platform Launch", desc: "12 partner turfs" },
//     { year: "2024", event: "Series A", desc: "$15M raised" },
//     { year: "2025", event: "Pan-India", desc: "50+ cities" },
//     { year: "2026", event: "Global", desc: "SE Asia expansion" },
//   ];

//   const gridPattern = {
//   backgroundImage: `url('data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%2322c55e" fill-opacity="0.05"%3E%3Cpath d="M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')`
// };

//   return (
//     <div className="relative min-h-screen bg-white overflow-hidden">
//       {/* Animated background elements */}
//       <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(34,197,94,0.15),transparent_50%)]" />
//       <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,rgba(168,85,247,0.1),transparent_50%)]" />
//       <div className="absolute top-0 left-0 right-0 h-96 bg-linear-to-b from-green-50/50 to-transparent" />

//       {/* Floating orbs */}
//       <div className="absolute top-20 left-10 w-72 h-72 bg-green-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob" />
//       <div className="absolute top-40 right-10 w-72 h-72 bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000" />
//       <div className="absolute bottom-20 left-1/3 w-72 h-72 bg-yellow-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000" />

//       {/* Header */}
//       <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-8">
//         <BackButton
//           text="Back"
//           goTo="/"
//           className="hover:scale-105 transition-transform"
//         />
//       </div>

//       {/* Hero Section - Who We Are */}
//       <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-32">
//         <div className="grid lg:grid-cols-2 gap-12 items-center">
//           <div className="space-y-6">
//             <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-50 border border-green-200 rounded-full">
//               <span className="relative flex h-2 w-2">
//                 <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
//                 <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
//               </span>
//               <span className="text-sm font-semibold text-green-700">
//                 🚀 Who We Are
//               </span>
//             </div>

//             <h1 className="text-6xl md:text-7xl lg:text-8xl font-black tracking-tight">
//               <span className="bg-linear-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
//                 Zeta
//               </span>
//               <br />
//               <span className="bg-linear-to-r from-green-600 to-green-400 bg-clip-text text-transparent">
//                 Turf
//               </span>
//             </h1>

//             <p className="text-xl text-gray-600 leading-relaxed max-w-xl">
//               A smart, scalable, and modern turf booking management platform
//               designed to simplify sports facility management.
//             </p>

//             <p className="text-lg text-gray-500">
//               We help turf owners, regional managers, and players connect
//               through a seamless digital ecosystem — making booking, management,
//               and payments effortless.
//             </p>

//             <div className="flex flex-wrap gap-4 pt-4">
//               <Link
//                 to="/slot"
//                 className="group relative px-8 py-4 bg-gray-900 text-white rounded-2xl font-semibold overflow-hidden transition-all duration-300 hover:scale-105 hover:shadow-2xl"
//               >
//                 <div className="absolute inset-0 bg-linear-to-r from-green-500 to-green-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
//                 <span className="relative">Explore Turfs →</span>
//               </Link>
//               <Link
//                 to="/how-it-works"
//                 className="px-8 py-4 border-2 border-gray-200 text-gray-700 rounded-2xl font-semibold hover:border-green-500 hover:text-green-600 hover:scale-105 transition-all duration-300"
//               >
//                 How It Works
//               </Link>
//             </div>
//           </div>

//           <div className="relative">
//             <div className="absolute inset-0 bg-linear-to-r from-green-400 to-purple-400 rounded-3xl blur-3xl opacity-20" />
//             <div className="relative bg-white/80 backdrop-blur-xl rounded-3xl border border-white/20 p-8 shadow-2xl">
//               <div className="grid grid-cols-2 gap-4">
//                 {[
//                   { label: "Turfs", value: "200+", change: "+45%", icon: "🏟️" },
//                   {
//                     label: "Players",
//                     value: "50K+",
//                     change: "+120%",
//                     icon: "👥",
//                   },
//                   { label: "Cities", value: "25+", change: "+80%", icon: "🌆" },
//                   {
//                     label: "Rating",
//                     value: "4.9★",
//                     change: "Top 1%",
//                     icon: "⭐",
//                   },
//                 ].map((stat) => (
//                   <div
//                     key={stat.label}
//                     className="bg-white rounded-xl p-4 border border-gray-100"
//                   >
//                     <div className="text-2xl mb-2">{stat.icon}</div>
//                     <div className="text-2xl font-bold text-gray-900">
//                       {stat.value}
//                     </div>
//                     <div className="text-sm text-gray-500">{stat.label}</div>
//                     <div className="text-xs text-green-600 font-medium mt-1">
//                       ↑ {stat.change}
//                     </div>
//                   </div>
//                 ))}
//               </div>
//             </div>
//           </div>
//         </div>
//       </section>

//       {/* Mission Section */}
//       <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-32">
//         <div className="text-center mb-16">
//           <span className="text-sm font-semibold tracking-wider text-green-600 uppercase bg-green-50 px-4 py-2 rounded-full">
//             🎯 Our Mission
//           </span>
//           <h2 className="text-4xl md:text-5xl font-bold mt-6 bg-linear-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
//             Digitize & streamline sports ground bookings
//           </h2>
//         </div>

//         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//           {features.map((feature, index) => (
//             <div
//               key={index}
//               className="group relative bg-white rounded-2xl p-6 border border-gray-100 hover:border-transparent transition-all duration-500 hover:scale-105 hover:shadow-2xl overflow-hidden"
//             >
//               <div
//                 className={`absolute inset-0 bg-linear-to-br ${feature.gradient} opacity-0 group-hover:opacity-5 transition-opacity duration-500`}
//               />
//               <div className="relative">
//                 <div
//                   className={`inline-block p-3 bg-linear-to-br ${feature.gradient} rounded-xl text-white text-2xl mb-4 group-hover:scale-110 transition-transform duration-300`}
//                 >
//                   {feature.icon}
//                 </div>
//                 <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-green-600 transition-colors">
//                   {feature.title}
//                 </h3>
//                 <p className="text-gray-600">{feature.description}</p>
//               </div>
//               <div
//                 className={`absolute bottom-0 left-0 right-0 h-1 bg-linear-to-r ${feature.gradient} scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left`}
//               />
//             </div>
//           ))}
//         </div>

//         <div className="mt-12 p-8 bg-linear-to-r from-green-50 to-emerald-50 rounded-3xl border border-green-100">
//           <p className="text-xl text-gray-800 text-center font-medium">
//             ⚡ We aim to remove manual booking errors and bring complete
//             automation to turf management.
//           </p>
//         </div>
//       </section>

//       {/* What Makes Us Different */}
//       <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-32">
//         <div className="relative bg-gray-900 rounded-3xl p-8 md:p-16 overflow-hidden">
//           {/* Animated background */}
//           <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(34,197,94,0.2),transparent_50%)]" />
//           <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_50%,rgba(168,85,247,0.2),transparent_50%)]" />

//           <div className="relative">
//             <div className="text-center mb-12">
//               <span className="inline-block px-4 py-2 bg-white/10 backdrop-blur-sm text-green-400 rounded-full text-sm font-semibold mb-4">
//                 ⚡ What Makes Us Different?
//               </span>
//               <h2 className="text-4xl md:text-5xl font-bold text-white">
//                 Beyond traditional systems
//               </h2>
//             </div>

//             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//               {differentiators.map((item, index) => (
//                 <div
//                   key={index}
//                   className="group relative bg-white/5 backdrop-blur-sm rounded-xl p-6 border border-white/10 hover:bg-white/10 transition-all duration-300 hover:-translate-y-2"
//                 >
//                   <div className="absolute top-0 right-0 p-4">
//                     <span className="text-xs font-mono text-green-400/60">
//                       {item.metric}
//                     </span>
//                   </div>
//                   <div className="text-4xl mb-4 group-hover:scale-110 transition-transform duration-300">
//                     {item.icon}
//                   </div>
//                   <h3 className="text-xl font-bold text-white mb-2">
//                     {item.title}
//                   </h3>
//                   <p className="text-gray-400 text-sm">{item.description}</p>
//                   <div className="absolute bottom-0 left-0 right-0 h-1 bg-linear-to-r from-green-500 to-green-400 scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left" />
//                 </div>
//               ))}
//             </div>
//           </div>
//         </div>
//       </section>

//       {/* Vision Section */}
//       <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-32">
//         <div className="grid lg:grid-cols-2 gap-12 items-center">
//           <div className="space-y-6">
//             <span className="text-sm font-semibold tracking-wider text-green-600 uppercase bg-green-50 px-4 py-2 rounded-full inline-block">
//               🌍 Our Vision
//             </span>
//             <h2 className="text-4xl md:text-5xl font-bold leading-tight">
//               <span className="bg-linear-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
//                 Complete sports facility
//               </span>
//               <br />
//               <span className="bg-linear-to-r from-green-600 to-green-400 bg-clip-text text-transparent">
//                 management ecosystem
//               </span>
//             </h2>

//             <p className="text-xl text-gray-600">
//               We envision a future where every sports facility — from local
//               grounds to professional arenas — operates digitally with full
//               transparency and automation.
//             </p>

//             <div className="bg-linear-to-r from-green-50 to-emerald-50 rounded-2xl p-6 border border-green-100">
//               <p className="text-lg font-semibold text-gray-900">
//                 "Zeta Turf is not just a booking platform."
//               </p>
//               <p className="text-lg text-green-700 mt-2">
//                 It's a complete sports facility management ecosystem.
//               </p>
//             </div>

//             <div className="flex flex-wrap gap-4 pt-4">
//               <Link
//                 to="/book"
//                 className="px-8 py-4 bg-linear-to-r from-green-500 to-green-400 text-white rounded-2xl font-semibold hover:shadow-2xl hover:scale-105 transition-all duration-300"
//               >
//                 Book a Turf
//               </Link>
//               <Link
//                 to="/partner"
//                 className="px-8 py-4 border-2 border-gray-200 text-gray-700 rounded-2xl font-semibold hover:border-green-500 hover:text-green-600 hover:scale-105 transition-all duration-300"
//               >
//                 Become a Partner →
//               </Link>
//             </div>
//           </div>

//           {/* Timeline */}
//           <div className="bg-gray-50 rounded-3xl p-8 border border-gray-200">
//             <h3 className="text-2xl font-bold text-gray-900 mb-6">
//               Our journey
//             </h3>
//             <div className="space-y-6">
//               {milestones.map((item, index) => (
//                 <div key={index} className="relative flex gap-4">
//                   <div className="flex flex-col items-center">
//                     <div className="w-3 h-3 bg-green-500 rounded-full" />
//                     {index < milestones.length - 1 && (
//                       <div className="w-0.5 h-16 bg-linear-to-b from-green-500 to-transparent" />
//                     )}
//                   </div>
//                   <div className="pb-6">
//                     <div className="text-sm font-mono text-green-600 font-semibold">
//                       {item.year}
//                     </div>
//                     <div className="text-lg font-bold text-gray-900">
//                       {item.event}
//                     </div>
//                     <div className="text-gray-600">{item.desc}</div>
//                   </div>
//                 </div>
//               ))}
//             </div>
//           </div>
//         </div>
//       </section>

//       {/* CTA Section */}
//       <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20">
//         <div className="relative bg-linear-to-r from-gray-900 to-gray-800 rounded-3xl p-12 md:p-20 overflow-hidden">
//           <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(34,197,94,0.2),transparent_50%)]" />
//           <div style={gridPattern} className="absolute inset-0 opacity-20" />
//           <div className="relative text-center text-white">
//             <h2 className="text-4xl md:text-5xl font-bold mb-6">
//               Ready to transform your
//               <br />
//               <span className="text-green-400">
//                 sports facility management?
//               </span>
//             </h2>

//             <p className="text-xl text-gray-300 max-w-2xl mx-auto mb-10">
//               Join 200+ turfs and 50,000+ players already using Zeta Turf
//             </p>

//             <div className="flex flex-wrap gap-4 justify-center">
//               <Link
//                 to="/get-started"
//                 className="px-8 py-4 bg-green-500 text-gray-900 rounded-2xl font-bold hover:bg-green-400 hover:scale-105 hover:shadow-2xl transition-all duration-300"
//               >
//                 Get Started Free
//               </Link>
//               <Link
//                 to="/contact"
//                 className="px-8 py-4 bg-white/10 backdrop-blur-sm text-white rounded-2xl font-semibold hover:bg-white/20 hover:scale-105 transition-all duration-300"
//               >
//                 Contact Sales
//               </Link>
//             </div>
//           </div>
//         </div>
//       </section>

//       <style>{`
//         @keyframes blob {
//           0% { transform: translate(0px, 0px) scale(1); }
//           33% { transform: translate(30px, -50px) scale(1.1); }
//           66% { transform: translate(-20px, 20px) scale(0.9); }
//           100% { transform: translate(0px, 0px) scale(1); }
//         }
//         .animate-blob {
//           animation: blob 7s infinite;
//         }
//         .animation-delay-2000 {
//           animation-delay: 2s;
//         }
//         .animation-delay-4000 {
//           animation-delay: 4s;
//         }
//       `}</style>
//     </div>
//   );
// }

// export default About;

// import React from "react";
// import { Link } from "react-router-dom";
// import BackButton from "../components/BackButton";

// function About() {
//   return (
//     <div className="min-h-screen bg-white">
//       {/* Header */}
//       <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12">
//         <BackButton text="Back" goTo="/" />
//       </div>

//       {/* Who We Are */}
//       <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20">
//         <div className="max-w-3xl">
//           <span className="text-sm font-semibold tracking-wider text-green-600 uppercase">
//             🚀 Who We Are
//           </span>
//           <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mt-4 mb-6">
//             Zeta Turf
//           </h1>
//           <p className="text-xl text-gray-700 mb-4">
//             A smart, scalable, and modern turf booking management platform
//             designed to simplify sports facility management.
//           </p>
//           <p className="text-lg text-gray-600">
//             We help turf owners, regional managers, and players connect through
//             a seamless digital ecosystem — making booking, management, and
//             payments effortless.
//           </p>
//         </div>
//       </section>

//       {/* Our Mission */}
//       <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20">
//         <div className="max-w-3xl">
//           <span className="text-sm font-semibold tracking-wider text-green-600 uppercase">
//             🎯 Our Mission
//           </span>
//           <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mt-4 mb-6">
//             Digitize and streamline sports ground bookings
//           </h2>
//           <p className="text-lg text-gray-700 mb-6">
//             Our mission is to digitize and streamline sports ground bookings by
//             providing:
//           </p>

//           <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
//             <div className="flex items-start gap-3">
//               <span className="text-2xl">⚡</span>
//               <span className="text-gray-700">Instant slot availability</span>
//             </div>
//             <div className="flex items-start gap-3">
//               <span className="text-2xl">📅</span>
//               <span className="text-gray-700">
//                 Automated time-slot generation
//               </span>
//             </div>
//             <div className="flex items-start gap-3">
//               <span className="text-2xl">🔒</span>
//               <span className="text-gray-700">Secure booking system</span>
//             </div>
//             <div className="flex items-start gap-3">
//               <span className="text-2xl">💳</span>
//               <span className="text-gray-700">Smooth payment integration</span>
//             </div>
//             <div className="flex items-start gap-3">
//               <span className="text-2xl">⭐</span>
//               <span className="text-gray-700">
//                 Transparent review & rating system
//               </span>
//             </div>
//             <div className="flex items-start gap-3">
//               <span className="text-2xl">📊</span>
//               <span className="text-gray-700">
//                 Powerful admin & owner dashboards
//               </span>
//             </div>
//           </div>

//           <p className="text-lg text-gray-700 bg-green-50 p-6 rounded-xl border border-green-100">
//             We aim to remove manual booking errors and bring complete automation
//             to turf management.
//           </p>
//         </div>
//       </section>

//       {/* What Makes Zeta Turf Different */}
//       <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20">
//         <div className="bg-gray-900 rounded-2xl p-8 md:p-12">
//           <span className="text-sm font-semibold tracking-wider text-green-400 uppercase">
//             What Makes Zeta Turf Different?
//           </span>
//           <h2 className="text-3xl md:text-4xl font-bold text-white mt-4 mb-6">
//             Unlike traditional booking systems
//           </h2>

//           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//             <div className="flex items-start gap-3">
//               <span className="text-2xl">🧑‍💼</span>
//               <span className="text-gray-200">Multi-Role Access Control</span>
//             </div>
//             <div className="flex items-start gap-3">
//               <span className="text-2xl">🗺</span>
//               <span className="text-gray-200">
//                 Region-Based Turf Management
//               </span>
//             </div>
//             <div className="flex items-start gap-3">
//               <span className="text-2xl">⏱</span>
//               <span className="text-gray-200">Smart Slot Management</span>
//             </div>
//             <div className="flex items-start gap-3">
//               <span className="text-2xl">📱</span>
//               <span className="text-gray-200">User-Friendly Experience</span>
//             </div>
//             <div className="flex items-start gap-3">
//               <span className="text-2xl">🔐</span>
//               <span className="text-gray-200">Security & Reliability</span>
//             </div>
//           </div>
//         </div>
//       </section>

//       {/* Our Vision */}
//       <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20">
//         <div className="max-w-3xl">
//           <span className="text-sm font-semibold tracking-wider text-green-600 uppercase">
//             🌍 Our Vision
//           </span>
//           <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mt-4 mb-6">
//             A fully digital future for sports facilities
//           </h2>
//           <p className="text-lg text-gray-700 mb-4">
//             We envision a future where every sports facility — from local
//             grounds to professional arenas — operates digitally with full
//             transparency and automation.
//           </p>
//           <div className="mt-8 p-6 bg-linear-to-r from-green-50 to-emerald-50 rounded-xl border border-green-100">
//             <p className="text-xl font-semibold text-gray-900">
//               Zeta Turf is not just a booking platform.
//             </p>
//             <p className="text-xl text-green-700 mt-2">
//               It's a complete sports facility management ecosystem.
//             </p>
//           </div>
//         </div>
//       </section>

//       {/* CTA */}
//       <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20">
//         <div className="bg-linear-to-r from-green-600 to-green-500 rounded-2xl p-8 md:p-12 text-center">
//           <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
//             Ready to get started?
//           </h2>
//           <p className="text-lg text-white/90 mb-8">
//             Join the growing network of turf owners and players
//           </p>
//           <div className="flex flex-wrap gap-4 justify-center">
//             <Link
//               to="/slot"
//               className="px-8 py-3 bg-white text-green-600 rounded-full font-semibold hover:bg-gray-100 transition-colors"
//             >
//               Book a Turf
//             </Link>
//             <Link
//               to="/partner"
//               className="px-8 py-3 border-2 border-white text-white rounded-full font-semibold hover:bg-white/10 transition-colors"
//             >
//               List Your Turf
//             </Link>
//           </div>
//         </div>
//       </section>
//     </div>
//   );
// }

// export default About;

































// import React, { useEffect, useMemo, useState } from "react";
// import { Link } from "react-router-dom";
// import BackButton from "../components/BackButton";

// /* COUNTER COMPONENT */
// function Counter({ end, duration = 2000, suffix = "" }) {
//   const prefersReducedMotion = useMemo(() => {
//     if (typeof window === "undefined") return false;
//     return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
//   }, []);

//   const [count, setCount] = useState(() => (prefersReducedMotion ? end : 0));

//   useEffect(() => {
//     if (prefersReducedMotion) {
//       return undefined;
//     }

//     let frameId = 0;
//     const startTime = performance.now();

//     const tick = (now) => {
//       const elapsed = now - startTime;
//       const progress = Math.min(elapsed / duration, 1);
//       const eased = 1 - Math.pow(1 - progress, 3);
//       const next = Math.round(end * eased);
//       setCount(next);
//       if (progress < 1) {
//         frameId = requestAnimationFrame(tick);
//       }
//     };

//     frameId = requestAnimationFrame(tick);
//     return () => cancelAnimationFrame(frameId);
//   }, [duration, end, prefersReducedMotion]);

//   return (
//     <>
//       {count.toLocaleString()}
//       {suffix}
//     </>
//   );
// }

// function About() {
//   const features = [
//     {
//       icon: "⚡",
//       title: "Instant slot availability",
//       desc: "Real-time availability with zero double-booking",
//     },
//     {
//       icon: "📅",
//       title: "Automated time-slot generation",
//       desc: "AI-powered slot optimization and scheduling",
//     },
//     {
//       icon: "🔒",
//       title: "Secure booking system",
//       desc: "Bank-grade encryption for all transactions",
//     },
//     {
//       icon: "💳",
//       title: "Smooth payment integration",
//       desc: "Multiple payment methods with instant settlement",
//     },
//     {
//       icon: "⭐",
//       title: "Transparent review & rating system",
//       desc: "Verified players, authentic feedback",
//     },
//     {
//       icon: "📊",
//       title: "Powerful admin & owner dashboards",
//       desc: "Real-time analytics and business insights",
//     },
//   ];

//   const differentiators = [
//     { icon: "🧑‍💼", text: "Multi-Role Access Control" },
//     { icon: "🗺", text: "Region-Based Turf Management" },
//     { icon: "⏱", text: "Smart Slot Management" },
//     { icon: "📱", text: "User-Friendly Experience" },
//     { icon: "🔐", text: "Security & Reliability" },
//   ];

//   const milestones = [
//     { year: "2021", text: "Prototype launched with 12 partner turfs." },
//     { year: "2022", text: "Mobile-first booking flow redesigned for speed." },
//     { year: "2023", text: "Expanded to 10 cities and 5K+ weekly bookings." },
//     {
//       year: "2024",
//       text: "Introduced verified ratings and anti-cancellation policy.",
//     },
//   ];

//   return (
//     <div className="about-root pt-24 pb-28">
//       <div className="max-w-7xl mx-auto px-6 md:px-10 mb-6">
//         <BackButton text="Back" goTo="/" />
//       </div>

//       {/* HERO - Who We Are */}
//       <section className="relative mb-28">
//         <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(34,197,94,0.18),transparent_55%)]" />
//         <div className="absolute inset-0 bg-linear-to-r from-black/85 via-black/60 to-transparent" />

//         <img
//           src="https://images.unsplash.com/photo-1508609349937-5ec4ae374ebf"
//           alt="Players on a sports turf"
//           className="w-full h-[70vh] md:h-[78vh] object-cover"
//           loading="eager"
//           decoding="async"
//         />

//         <div className="absolute inset-0 flex items-center px-6 md:px-16 text-white">
//           <div className="max-w-2xl">
//             <p className="eyebrow mb-4">🚀 Who We Are</p>
//             <h1 className="hero-title mb-6">
//               <span className="text-green-400">Zeta</span> Turf
//             </h1>

//             <p className="text-base md:text-lg text-gray-200 mb-4 leading-relaxed">
//               A smart, scalable, and modern turf booking management platform
//               designed to simplify sports facility management.
//             </p>

//             <p className="text-base md:text-lg text-gray-200 mb-8 leading-relaxed">
//               We help turf owners, regional managers, and players connect
//               through a seamless digital ecosystem — making booking, management,
//               and payments effortless.
//             </p>

//             <div className="flex flex-wrap gap-4">
//               <Link className="btn-primary" to="/slot">
//                 Explore Turfs
//               </Link>
//               <Link className="btn-secondary" to="/how-it-works">
//                 How It Works
//               </Link>
//             </div>
//           </div>
//         </div>
//       </section>

//       {/* OUR MISSION */}
//       <section className="max-w-7xl mx-auto px-6 md:px-10 mb-28">
//         <div className="text-center mb-14">
//           <p className="eyebrow">🎯 Our Mission</p>
//           <h2 className="section-title mt-3">
//             Digitize & streamline{" "}
//             <span className="text-green-500">sports ground bookings</span>
//           </h2>
//         </div>

//         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
//           {features.map((item) => (
//             <div
//               key={item.title}
//               className="card hover:-translate-y-2 hover:shadow-2xl transition-all duration-500 group"
//             >
//               <div className="icon-badge group-hover:scale-110 transition-transform duration-300">
//                 {item.icon}
//               </div>
//               <h3 className="text-xl font-bold mb-3 mt-6">{item.title}</h3>
//               <p className="text-gray-600 leading-relaxed">{item.desc}</p>
//             </div>
//           ))}
//         </div>

//         <div className="mt-12 text-center">
//           <div className="pill inline-block px-8 py-4 text-base">
//             ⚡ We aim to remove manual booking errors and bring complete
//             automation to turf management.
//           </div>
//         </div>
//       </section>

//       {/* WHAT MAKES ZETA TURF DIFFERENT */}
//       <section className="max-w-7xl mx-auto px-6 md:px-10 mb-28">
//         <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-12 items-start">
//           <div className="glass-panel">
//             <p className="eyebrow">⚡ What Makes Zeta Turf Different?</p>
//             <h3 className="section-title mt-3">Beyond traditional systems</h3>
//             <p className="text-gray-600 mt-4 leading-relaxed">
//               Unlike traditional booking systems, Zeta Turf offers a complete
//               ecosystem designed for modern sports facility management.
//             </p>
//             <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
//               {differentiators.map((item, index) => (
//                 <div key={index} className="pill flex items-center gap-2">
//                   <span>{item.icon}</span>
//                   <span>{item.text}</span>
//                 </div>
//               ))}
//             </div>
//           </div>

//           <div className="timeline">
//             <p className="eyebrow">📈 Milestones</p>
//             <h3 className="section-title mt-3">How we got here</h3>
//             <div className="mt-6 space-y-5">
//               {milestones.map((item) => (
//                 <div key={item.year} className="timeline-item">
//                   <span className="timeline-year">{item.year}</span>
//                   <p className="text-gray-300">{item.text}</p>
//                 </div>
//               ))}
//             </div>
//           </div>
//         </div>
//       </section>

//       {/* OUR VISION */}
//       <section className="max-w-7xl mx-auto px-6 md:px-10 mb-28">
//         <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
//           <div>
//             <p className="eyebrow">🌍 Our Vision</p>
//             <h2 className="section-title mt-3">
//               Complete sports facility{" "}
//               <span className="text-green-500">management ecosystem</span>
//             </h2>
//             <p className="text-gray-600 mt-4 text-lg leading-relaxed">
//               We envision a future where every sports facility — from local
//               grounds to professional arenas — operates digitally with full
//               transparency and automation.
//             </p>
//           </div>

//           <div className="stat-card text-center p-8">
//             <div className="text-2xl font-bold text-gray-900 mb-2">
//               Zeta Turf is not just a booking platform.
//             </div>
//             <div className="stat-number text-2xl">
//               It's a complete sports facility management ecosystem.
//             </div>
//           </div>
//         </div>
//       </section>

//       {/* IMPACT STATS */}
//       <section className="max-w-7xl mx-auto px-6 md:px-10 mb-28">
//         <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
//           <div className="stat-card">
//             <h3 className="stat-number">
//               <Counter end={200} suffix="+" />
//             </h3>
//             <p className="stat-label">Turfs</p>
//           </div>

//           <div className="stat-card">
//             <h3 className="stat-number">
//               <Counter end={50000} suffix="+" />
//             </h3>
//             <p className="stat-label">Players</p>
//           </div>

//           <div className="stat-card">
//             <h3 className="stat-number">
//               <Counter end={25} suffix="+" />
//             </h3>
//             <p className="stat-label">Cities</p>
//           </div>

//           <div className="stat-card">
//             <h3 className="stat-number">
//               <Counter end={24} suffix="/7" />
//             </h3>
//             <p className="stat-label">Support</p>
//           </div>
//         </div>
//       </section>

//       {/* FINAL CTA */}
//       <section className="relative overflow-hidden">
//         <div className="absolute inset-0 bg-linear-to-r from-black via-gray-900 to-black"></div>
//         <div className="absolute inset-0 opacity-60 bg-[radial-gradient(circle_at_center,rgba(34,197,94,0.2),transparent_60%)]" />

//         <div className="relative max-w-7xl mx-auto px-6 md:px-10 py-24 text-center text-white">
//           <h2 className="cta-title mb-5">
//             Ready to transform your{" "}
//             <span className="text-green-400">sports facility?</span>
//           </h2>

//           <p className="text-gray-300 mb-10 max-w-2xl mx-auto text-lg">
//             Join 200+ turfs and 50,000+ players already using Zeta Turf
//           </p>

//           <div className="flex justify-center gap-4 flex-wrap">
//             <Link className="btn-primary" to="/book">
//               Book a Turf
//             </Link>

//             <Link className="btn-ghost" to="/partner">
//               List Your Turf
//             </Link>
//           </div>
//         </div>
//       </section>

//       <style>{`
//         @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Archivo:wght@400;500;600;700&display=swap');

//         .about-root {
//           background: #f8fafc;
//           font-family: 'Archivo', 'Segoe UI', sans-serif;
//         }

//         .hero-title {
//           font-family: 'Bebas Neue', 'Archivo', sans-serif;
//           font-size: clamp(3rem, 6vw, 5.5rem);
//           letter-spacing: 0.02em;
//           line-height: 0.95;
//         }

//         .section-title {
//           font-family: 'Bebas Neue', 'Archivo', sans-serif;
//           font-size: clamp(2.3rem, 4vw, 3.4rem);
//           letter-spacing: 0.02em;
//           line-height: 1.05;
//         }

//         .cta-title {
//           font-family: 'Bebas Neue', 'Archivo', sans-serif;
//           font-size: clamp(3rem, 5vw, 4.6rem);
//           letter-spacing: 0.02em;
//           line-height: 1;
//         }

//         .eyebrow {
//           text-transform: uppercase;
//           letter-spacing: 0.3em;
//           font-size: 0.7rem;
//           font-weight: 600;
//           color: rgba(15, 23, 42, 0.6);
//         }

//         .btn-primary {
//           background: #22c55e;
//           color: #0b0f13;
//           padding: 0.9rem 2.2rem;
//           border-radius: 999px;
//           font-weight: 700;
//           box-shadow: 0 12px 24px rgba(34, 197, 94, 0.35);
//           transition: transform 0.2s ease, background 0.2s ease;
//           display: inline-block;
//         }

//         .btn-primary:hover {
//           background: #16a34a;
//           transform: translateY(-2px);
//         }

//         .btn-secondary {
//           border: 1px solid rgba(255, 255, 255, 0.3);
//           padding: 0.9rem 2.2rem;
//           border-radius: 999px;
//           font-weight: 600;
//           color: #fff;
//           transition: background 0.2s ease, color 0.2s ease;
//           display: inline-block;
//         }

//         .btn-secondary:hover {
//           background: #fff;
//           color: #0f172a;
//         }

//         .btn-ghost {
//           border: 1px solid rgba(255, 255, 255, 0.25);
//           padding: 0.9rem 2.2rem;
//           border-radius: 999px;
//           font-weight: 600;
//           color: #fff;
//           transition: background 0.2s ease, color 0.2s ease;
//           display: inline-block;
//         }

//         .btn-ghost:hover {
//           background: #fff;
//           color: #0f172a;
//         }

//         .card {
//           position: relative;
//           background: rgba(255, 255, 255, 0.75);
//           border: 1px solid rgba(148, 163, 184, 0.35);
//           border-radius: 24px;
//           padding: 2.5rem 2rem;
//           backdrop-filter: blur(12px);
//         }

//         .icon-badge {
//           position: absolute;
//           top: -1.5rem;
//           left: 2rem;
//           width: 3.5rem;
//           height: 3.5rem;
//           border-radius: 1.25rem;
//           background: #22c55e;
//           color: #fff;
//           display: flex;
//           align-items: center;
//           justify-content: center;
//           font-size: 1.6rem;
//           box-shadow: 0 12px 20px rgba(34, 197, 94, 0.35);
//         }

//         .stat-card {
//           background: #fff;
//           border-radius: 24px;
//           padding: 2.5rem 1.5rem;
//           box-shadow: 0 16px 30px rgba(15, 23, 42, 0.08);
//           transition: transform 0.2s ease, box-shadow 0.2s ease;
//         }

//         .stat-card:hover {
//           transform: translateY(-4px);
//           box-shadow: 0 20px 40px rgba(15, 23, 42, 0.12);
//         }

//         .stat-number {
//           font-size: clamp(2.3rem, 4vw, 3.4rem);
//           font-weight: 800;
//           color: #22c55e;
//         }

//         .stat-label {
//           margin-top: 0.8rem;
//           color: #64748b;
//           font-weight: 600;
//         }

//         .glass-panel {
//           background: rgba(255, 255, 255, 0.85);
//           border: 1px solid rgba(148, 163, 184, 0.35);
//           border-radius: 28px;
//           padding: 2.8rem;
//           box-shadow: 0 18px 40px rgba(15, 23, 42, 0.08);
//         }

//         .pill {
//           border-radius: 999px;
//           border: 1px solid rgba(34, 197, 94, 0.35);
//           padding: 0.6rem 1rem;
//           font-weight: 600;
//           color: #0f172a;
//           background: rgba(34, 197, 94, 0.08);
//           transition: all 0.2s ease;
//         }

//         .pill:hover {
//           background: rgba(34, 197, 94, 0.15);
//           transform: translateY(-1px);
//         }

//         .timeline {
//           background: #0f172a;
//           border-radius: 28px;
//           padding: 2.5rem;
//           color: #e2e8f0;
//           box-shadow: 0 18px 40px rgba(15, 23, 42, 0.25);
//         }

//         .timeline .eyebrow {
//           color: rgba(226, 232, 240, 0.7);
//         }

//         .timeline-item {
//           display: grid;
//           grid-template-columns: 70px 1fr;
//           gap: 1rem;
//           align-items: center;
//           padding: 0.5rem 0;
//           border-bottom: 1px solid rgba(255, 255, 255, 0.1);
//         }

//         .timeline-item:last-child {
//           border-bottom: none;
//         }

//         .timeline-year {
//           font-size: 1.3rem;
//           font-weight: 700;
//           color: #22c55e;
//         }
//       `}</style>
//     </div>
//   );
// }

// export default About;



































import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import BackButton from "../components/BackButton";
import Turf1 from "../assets/turf.jpg"
import Turf2 from "../assets/turf2.jpg";
/* COUNTER COMPONENT */
function Counter({ end, duration = 2000, suffix = "" }) {
  const prefersReducedMotion = useMemo(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  const [count, setCount] = useState(() => (prefersReducedMotion ? end : 0));

  useEffect(() => {
    if (prefersReducedMotion) {
      return undefined;
    }

    let frameId = 0;
    const startTime = performance.now();

    const tick = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = Math.round(end * eased);
      setCount(next);
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [duration, end, prefersReducedMotion]);

  return (
    <>
      {count.toLocaleString()}
      {suffix}
    </>
  );
}

function About() {
  const features = [
    {
      icon: "⚡",
      title: "Instant slot availability",
      desc: "Book your turf in seconds with real-time availability",
      bg: "from-yellow-500 to-orange-500",
    },
    {
      icon: "📅",
      title: "Automated time-slot generation",
      desc: "Smart scheduling that adapts to your needs",
      bg: "from-blue-500 to-cyan-500",
    },
    {
      icon: "🔒",
      title: "Secure booking system",
      desc: "Your bookings are protected with bank-grade security",
      bg: "from-purple-500 to-pink-500",
    },
    {
      icon: "💳",
      title: "Smooth payment integration",
      desc: "Multiple payment options with instant confirmation",
      bg: "from-emerald-500 to-teal-500",
    },
    {
      icon: "⭐",
      title: "Transparent review & rating system",
      desc: "Real feedback from real players",
      bg: "from-yellow-500 to-amber-500",
    },
    {
      icon: "📊",
      title: "Powerful admin & owner dashboards",
      desc: "Complete control over your turf business",
      bg: "from-indigo-500 to-purple-500",
    },
  ];

  const differentiators = [
    { icon: "🧑‍💼", text: "Multi-Role Access Control", color: "blue" },
    { icon: "🗺", text: "Region-Based Turf Management", color: "green" },
    { icon: "⏱", text: "Smart Slot Management", color: "purple" },
    { icon: "📱", text: "User-Friendly Experience", color: "orange" },
    { icon: "🔐", text: "Security & Reliability", color: "red" },
  ];

  const milestones = [
    { year: "2021", text: "First turf partner onboarded", icon: "🌱" },
    { year: "2022", text: "50+ turfs across 5 cities", icon: "🏙️" },
    { year: "2023", text: "10,000+ matches booked", icon: "⚽" },
    { year: "2024", text: "Pan-India expansion with 200+ turfs", icon: "🇮🇳" },
  ];

  return (
    <div className="about-root pt-20 pb-28">
      <div className="max-w-7xl mx-auto px-6 md:px-10 mb-6">
        <BackButton text="Back to Home" goTo="/" />
        <h1 className="mt-4 text-5xl font-semibold ">About </h1>
      </div>


      {/* HERO - Stadium Style */}
      <section className="relative mb-10 overflow-hidden rounded-3xl mx-6 md:mx-10 ">
        <div className="absolute inset-0 bg-linear-to-r from-green-700/90 to-green-700/90 mix-blend-multiply" />
        <img
          className="absolute inset-0 bg-cover bg-center opacity-20 w-full h-full"
          src={Turf2}
          alt="ground image"
        />
        {/* Stadium lights effect */}
        <div className="absolute top-0 left-1/4 w-32 h-32 bg-white/20 rounded-full blur-3xl"></div>
        <div className="absolute top-0 right-1/4 w-32 h-32 bg-white/20 rounded-full blur-3xl"></div>

        <div className="relative px-8 md:px-16 py-20 md:py-32 text-white">
          <div className="max-w-3xl">
            {/* Turf badge */}
            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full mb-6 border border-white/30">
              <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
              <span className="text-sm font-semibold tracking-wider">
                🏟️ ZETA TURF
              </span>
            </div>

            <h1 className="hero-title mb-6">
              <span className="text-yellow-300">Play</span> More,
              <br />
              <span className="text-yellow-300">Manage</span> Less
            </h1>

            <p className="text-xl md:text-2xl text-white/90 mb-4 font-light">
              A smart, scalable, and modern turf booking platform
            </p>

            <p className="text-lg text-white/80 mb-8 max-w-2xl leading-relaxed">
              We help turf owners, regional managers, and players connect
              through a seamless digital ecosystem — making booking, management,
              and payments effortless.
            </p>

            <div className="flex flex-wrap gap-4">
              <Link className="btn-ghost text-lg border-2" to="/">
                <span>View Turf</span>
                <span className="ml-2 group-hover:translate-x-1 inline-block transition-transform">
                  ⚽
                </span>{" "}
              </Link>
              {/* <Link className="btn-secondary" to="/how-it-works">
                Watch Demo
              </Link> */}
            </div>
          </div>
        </div>

        {/* Grass pattern bottom */}
        {/* <div className="absolute bottom-0 left-0 right-0 h-2 bg-linear-to-r from-green-600 via-green-400 to-green-600"></div> */}
      </section>

      {/* OUR MISSION - Field Grid */}
      <section className="max-w-7xl mx-auto px-6 md:px-10 mb-28">
        <div className="text-center mb-16">
          <div className="inline-block bg-green-100 px-4 py-2 rounded-full mb-4">
            <span className="text-sm font-semibold text-green-700">
              🎯 OUR MISSION
            </span>
          </div>
          <h2 className="section-title text-gray-900">
            Digitize & streamline
            <br />
            <span className="text-green-600">sports ground bookings</span>
          </h2>
          <p className="text-gray-600 mt-4 max-w-2xl mx-auto">
            Everything you need to manage and book turfs, all in one place
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((item, index) => (
            <div
              key={index}
              className="group relative bg-white rounded-2xl p-6 border border-gray-200 hover:border-green-200 transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl"
            >
              {/* Top accent */}
              <div
                className={`absolute top-0 left-0 right-0 h-1 bg-linear-to-r ${item.bg} rounded-t-2xl opacity-0 group-hover:opacity-100 transition-opacity`}
              ></div>

              <div
                className={`inline-flex items-center justify-center w-14 h-14 bg-linear-to-br ${item.bg} rounded-xl text-white text-2xl mb-4 group-hover:scale-110 transition-transform shadow-lg`}
              >
                {item.icon}
              </div>

              <h3 className="text-xl font-bold text-gray-900 mb-2">
                {item.title}
              </h3>
              <p className="text-gray-600">{item.desc}</p>

              {/* Field marker dots */}
              <div className="absolute bottom-3 right-3 flex gap-1">
                <span className="w-1 h-1 bg-green-200 rounded-full"></span>
                <span className="w-1 h-1 bg-green-300 rounded-full"></span>
                <span className="w-1 h-1 bg-green-400 rounded-full"></span>
              </div>
            </div>
          ))}
        </div>

        {/* Mission statement card */}
        <div className="mt-12 bg-linear-to-r from-green-600 to-green-500 rounded-2xl p-8 text-white text-center relative overflow-hidden">
          {/* <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23ffffff" fill-opacity="0.1"%3E%3Cpath d="M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] opacity-20"></div> */}
          <div
            className={`absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23ffffff" fill-opacity="0.1"%3E%3Cpath d="M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] opacity-20`}
          />
          <p className="text-xl font-medium relative z-10">
            ⚡ We aim to remove manual booking errors and bring complete
            automation to turf management.
          </p>
        </div>
      </section>

      {/* WHAT MAKES US DIFFERENT - Stadium Section */}
      <section className="max-w-7xl mx-auto px-6 md:px-10 mb-28">
        <div className="bg-gray-900 rounded-3xl overflow-hidden relative">
          {/* Stadium pattern background */}
          <div className="absolute inset-0 opacity-10">
            <div
              className="h-full w-full"
              style={{
                backgroundImage:
                  "radial-gradient(circle at 2px 2px, white 1px, transparent 0)",
                backgroundSize: "40px 40px",
              }}
            ></div>
          </div>

          <div className="relative p-8 md:p-12 lg:p-16">
            <div className="text-center mb-12">
              <span className="inline-block bg-green-500/20 text-green-400 px-4 py-2 rounded-full text-sm font-semibold mb-4">
                ⚡ WHAT MAKES US DIFFERENT?
              </span>
              <h2 className="text-4xl md:text-5xl font-bold text-white">
                Beyond Traditional
                <br />
                <span className="text-green-400">Booking Systems</span>
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-w-4xl mx-auto">
              {differentiators.map((item, index) => (
                <div
                  key={index}
                  className="group bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10 hover:bg-white/10 transition-all duration-300 hover:-translate-y-1"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`text-2xl bg-linear-to-br from-${item.color}-500 to-${item.color}-600 w-10 h-10 rounded-lg flex items-center justify-center text-white`}
                    >
                      {item.icon}
                    </div>
                    <span className="text-white font-medium">{item.text}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* OUR VISION - Scoreboard Style */}
      <section className="max-w-7xl mx-auto px-6 md:px-10 mb-28">
        <div className="grid lg:grid-cols-2 gap-8 items-center">
          <div className="bg-white rounded-2xl p-8 shadow-xl border border-gray-200">
            <div className="inline-block bg-green-100 px-4 py-2 rounded-full mb-4">
              <span className="text-sm font-semibold text-green-700">
                🌍 OUR VISION
              </span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Complete Sports Facility
              <br />
              <span className="text-green-600">Management Ecosystem</span>
            </h2>
            <p className="text-lg text-gray-700 mb-6">
              We envision a future where every sports facility — from local
              grounds to professional arenas — operates digitally with full
              transparency and automation.
            </p>

            {/* Scoreboard style card */}
            <div className="bg-gray-900 rounded-xl p-6 text-white relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/10 rounded-full blur-2xl"></div>
              <p className="text-xl font-semibold mb-2">
                Zeta Turf is not just a booking platform.
              </p>
              <p className="text-2xl font-bold text-green-400">
                It's a complete sports facility management ecosystem.
              </p>
            </div>
          </div>

          {/* Journey timeline - Football style */}
          <div className="bg-linear-to-br from-gray-50 to-white rounded-2xl p-8 border border-gray-200">
            <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <span className="text-3xl">📋</span> Our Journey
            </h3>
            <div className="space-y-6">
              {milestones.map((item, index) => (
                <div key={index} className="flex items-start gap-4 group">
                  <div className="relative">
                    <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                      {item.icon}
                    </div>
                    {index < milestones.length - 1 && (
                      <div className="absolute top-12 left-6 w-0.5 h-12 bg-linear-to-b from-green-200 to-transparent"></div>
                    )}
                  </div>
                  <div className="flex-1 pb-4 border-b border-gray-100 group-hover:border-green-200 transition-colors">
                    <div className="text-sm font-mono text-green-600 font-bold">
                      {item.year}
                    </div>
                    <div className="text-gray-800 font-medium">{item.text}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* IMPACT STATS - Scoreboard */}
      <section className="max-w-7xl mx-auto px-6 md:px-10 mb-28">
        <div className="bg-gray-900 rounded-3xl p-8 md:p-12 relative overflow-hidden">
          {/* Scoreboard grid background */}
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                "linear-gradient(rgba(34, 197, 94, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(34, 197, 94, 0.1) 1px, transparent 1px)",
              backgroundSize: "50px 50px",
            }}
          ></div>

          <div className="relative">
            <div className="text-center mb-8">
              <span className="text-green-400 font-semibold tracking-wider text-sm">
                📊 LIVE STATS
              </span>
              <h3 className="text-3xl font-bold text-white mt-2">
                Turf Network Growth
              </h3>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
              <div className="stat-card bg-white/10 border-0 backdrop-blur-sm">
                <div className="text-4xl mb-2">🏟️</div>
                <h3 className="stat-number text-green-400">
                  <Counter end={200} suffix="+" />
                </h3>
                <p className="stat-label text-gray-300">Turfs</p>
              </div>

              <div className="stat-card bg-white/10 border-0 backdrop-blur-sm">
                <div className="text-4xl mb-2">👥</div>
                <h3 className="stat-number text-green-400">
                  <Counter end={50000} suffix="+" />
                </h3>
                <p className="stat-label text-gray-300">Players</p>
              </div>

              <div className="stat-card bg-white/10 border-0 backdrop-blur-sm">
                <div className="text-4xl mb-2">🌆</div>
                <h3 className="stat-number text-green-400">
                  <Counter end={25} suffix="+" />
                </h3>
                <p className="stat-label text-gray-300">Cities</p>
              </div>

              <div className="stat-card bg-white/10 border-0 backdrop-blur-sm">
                <div className="text-4xl mb-2">⚡</div>
                <h3 className="stat-number text-green-400">
                  <Counter end={24} suffix="/7" />
                </h3>
                <p className="stat-label text-gray-300">Support</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FINAL CTA - Match Day */}
      <section className="relative mx-6 md:mx-10 rounded-3xl overflow-hidden py-5">
        <div className="absolute inset-0">
          <img
            src={Turf1}
            alt="Stadium"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-linear-to-r from-green-600/90 to-green-500/90 mix-blend-multiply"></div>
        </div>

        {/* Stadium lights */}
        <div className="absolute top-0 left-1/4 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
        <div className="absolute top-0 right-1/4 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>

        <div className="relative px-6 md:px-12 py-20 text-center text-white">
          <h2 className="cta-title mb-4">
            Ready for
            <br />
            <span className="text-yellow-300">Kickoff?</span>
          </h2>

          <p className="text-white/90 mb-10 max-w-2xl mx-auto text-lg">
            Join 200+ turfs and 50,000+ players already using Zeta Turf
          </p>

          <div className="flex justify-center gap-4 flex-wrap">
            {/* <Link className="btn-primary group text-lg" to="/book">
              <span>Book a Turf</span>
              <span className="ml-2 group-hover:translate-x-1 inline-block transition-transform">
                ⚽
              </span>
            </Link> */}

            <Link className="btn-ghost text-lg border-2" to="/admin/dashboard">
              <span>Dashboard</span>
              <span className="ml-2 group-hover:translate-x-1 inline-block transition-transform">
                {/* 📃👧🗒️📝📒 */}
                📝
              </span>{" "}
            </Link>
          </div>

          {/* Grass pattern */}
          {/* <div className="absolute bottom-0 left-0 right-0 h-2 bg-linear-to-r from-green-400 via-green-300 to-green-400"></div> */}
        </div>
      </section>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Archivo:wght@400;500;600;700;800&display=swap');

        .about-root {
          background: #f8fafc;
          font-family: 'Archivo', sans-serif;
        }

        .hero-title {
          font-family: 'Bebas Neue', sans-serif;
          font-size: clamp(3.5rem, 8vw, 6rem);
          letter-spacing: 0.02em;
          line-height: 0.9;
          text-shadow: 0 4px 8px rgba(0,0,0,0.2);
        }

        .section-title {
          font-family: 'Bebas Neue', sans-serif;
          font-size: clamp(2.5rem, 5vw, 4rem);
          letter-spacing: 0.02em;
          line-height: 1.1;
        }

        .cta-title {
          font-family: 'Bebas Neue', sans-serif;
          font-size: clamp(3rem, 6vw, 5rem);
          letter-spacing: 0.02em;
          line-height: 1;
          text-shadow: 0 4px 12px rgba(0,0,0,0.3);
        }

        .btn-primary {
          background: #277311;
          color: #FFFFFF;
          padding: 1rem 2.5rem;
          border-radius: 999px;
          font-weight: 700;
          box-shadow: 0 12px 24px rgba(34, 197, 94, 0.35);
          transition: all 0.2s ease;
          display: inline-flex;
          align-items: center;
        }

        .btn-primary:hover {
          background: #199E51;
          transform: translateY(-2px);
          box-shadow: 0 20px 30px rgba(34, 197, 94, 0.4);
        }

        .btn-secondary {
          border: 2px solid rgba(255, 255, 255, 0.3);
          padding: 1rem 2.5rem;
          border-radius: 999px;
          font-weight: 600;
          color: #fff;
          transition: all 0.2s ease;
          backdrop-filter: blur(8px);
        }

        .btn-secondary:hover {
          background: #fff;
          color: #0f172a;
          border-color: #fff;
        }

        .btn-ghost {
          border: 2px solid rgba(255, 255, 255, 0.3);
          padding: 1rem 1.8rem;
          border-radius: 999px;
          font-weight: 600;
          color: #fff;
          transition: all 0.2s ease;
          backdrop-filter: blur(8px);
        }

        .btn-ghost:hover {
          background: #2BA158;
          color: #fff;
          border-color: #000;
          backdrop-filter: blur(8px);

        }

        .stat-card {
          background: #fff;
          border-radius: 24px;
          padding: 2rem 1rem;
          transition: all 0.3s ease;
        }

        .stat-card:hover {
          transform: translateY(-4px);
        }

        .stat-number {
          font-size: clamp(2rem, 3vw, 2.8rem);
          font-weight: 800;
        }

        .stat-label {
          margin-top: 0.5rem;
          font-weight: 600;
        }
      `}</style>
    </div>
  );
}

export default About;