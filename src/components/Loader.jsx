import React from "react";

function Loader() {
  return (
    <div className="relative h-screen w-full overflow-hidden bg-gradient-to-b from-black via-gray-900 to-black flex items-center justify-center text-white">

      {/* Stadium glow */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(34,197,94,0.18),transparent_65%)]"></div>

      {/* Football kick animation */}
      <div className="absolute bottom-28 left-[-100px] football-kick text-7xl">
        ⚽
      </div>

      {/* Center content */}
      <div className="relative z-10 flex flex-col items-center">
        <h1 className="text-4xl font-extrabold tracking-widest">
          TURF BOOKING
        </h1>

        <p className="mt-2 text-gray-400 text-sm">
          Getting the ground ready...
        </p>

        {/* Progress bar */}
        <div className="mt-8 w-72 h-2 bg-gray-700 rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-green-400 to-green-600 animate-loading"></div>
        </div>

        <p className="mt-3 text-xs text-gray-500 tracking-wider">
          Loading experience
        </p>
      </div>
    </div>
  );
}

export default Loader;
