import React, { useEffect, useState } from "react";

function Home() {
  const [turfs, setTurfs] = useState([]);

  // Dummy data (API varum varai)
  const dummyTurfs = [
    {
      _id: "1",
      name: "Green Field Turf",
      location: "Nagercoil",
      image:
        "https://images.unsplash.com/photo-1599058917212-d750089bc07e",
    },
    {
      _id: "2",
      name: "City Arena",
      location: "Kanyakumari",
      image:
        "https://images.unsplash.com/photo-1521412644187-c49fa049e84d",
    },
    {
      _id: "3",
      name: "Prime Sports Turf",
      location: "Marthandam",
      image:
        "https://images.unsplash.com/photo-1508609349937-5ec4ae374ebf",
    },
  ];

  useEffect(() => {
    // IPO dummy
    setTurfs(dummyTurfs);

    // LATER – API ready aana odane uncomment pannu
    /*
    fetch("http://localhost:5000/api/turfs")
      .then(res => res.json())
      .then(data => setTurfs(data));
    */
  }, []);

  return (
    <div className="px-8 pt-28">

      {/* HERO SECTION */}
      <section
        className="relative h-[520px] rounded-3xl overflow-hidden bg-center bg-cover"
        style={{
          backgroundImage:
            "url('https://wallpaperaccess.com/full/3468697.jpg')",
        }}
      >
        <div className="absolute inset-0 bg-black/50 flex flex-col justify-center px-14 text-white">
          <h1 className="text-5xl font-bold mb-4">
            Book Your Turf <br /> Play Your Game
          </h1>

          <p className="max-w-xl mb-6 text-sm">
            Find nearby premium turfs, check availability and book instantly.
            Football, Cricket, Badminton & more.
          </p>

          <button className="bg-green-500 hover:bg-green-600 px-6 py-3 rounded-full w-fit font-semibold">
            Book Now
          </button>
        </div>
      </section>

      {/* SPORTS CATEGORIES */}
      <section className="mt-16">
        <h2 className="text-2xl font-semibold mb-6">
          Choose Your Sport
        </h2>

        <div className="grid grid-cols-4 gap-6">
          {["Football", "Cricket", "Badminton", "Box Cricket"].map((sport) => (
            <div
              key={sport}
              className="p-6 rounded-xl shadow hover:shadow-lg cursor-pointer text-center font-medium"
            >
              {sport}
            </div>
          ))}
        </div>
      </section>

      {/* POPULAR TURFS */}
      <section className="mt-16">
        <h2 className="text-2xl font-semibold mb-6">
          Popular Turfs Near You
        </h2>

        <div className="grid grid-cols-3 gap-6">
          {turfs.map((turf) => (
            <div
              key={turf._id}
              className="rounded-xl shadow overflow-hidden hover:shadow-lg transition"
            >
              <img
                src={turf.image}
                alt={turf.name}
                className="h-40 w-full object-cover"
              />

              <div className="p-4">
                <h3 className="font-semibold text-lg">
                  {turf.name}
                </h3>

                <p className="text-sm text-gray-500">
                  {turf.location}
                </p>

                <button className="mt-4 w-full bg-black text-white py-2 rounded-lg hover:bg-gray-800">
                  View Slots
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CALL TO ACTION */}
      <section className="mt-20 mb-20 bg-black text-white rounded-3xl p-12 text-center">
        <h2 className="text-3xl font-bold mb-4">
          Ready to Play?
        </h2>
        <p className="mb-6">
          Book your turf in seconds and enjoy the game.
        </p>
        <button className="bg-green-500 px-8 py-3 rounded-full font-semibold hover:bg-green-600">
          Find Turf
        </button>
      </section>

    </div>
  );
}

export default Home;
