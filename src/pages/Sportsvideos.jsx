import React, { useState } from "react";

const sportsData = {
  Cricket: [
    { title: "Cricket Highlight 1", url: "https://www.youtube.com/embed/xMjS_RAyk04" },
    { title: "Cricket Highlight 2", url: "https://www.youtube.com/embed/abcd1234" },
  ],
  Football: [
    { title: "Football Highlight 1", url: "https://www.youtube.com/embed/efgh5678" },
    { title: "Football Highlight 2", url: "https://www.youtube.com/embed/ijkl9012" },
  ],
  Basketball: [
    { title: "Basketball Highlight 1", url: "https://www.youtube.com/embed/mnop3456" },
    { title: "Basketball Highlight 2", url: "https://www.youtube.com/embed/qrst7890" },
  ],
  Kabaddi: [
    { title: "Kabaddi Highlight 1", url: "https://www.youtube.com/embed/CRfxDCsjeUo" },
    { title: "Kabaddi Highlight 2", url: "https://www.youtube.com/embed/nP5DttBrxmw" },
  ],
  Volleyball: [
    { title: "Volleyball Highlight 1", url: "https://www.youtube.com/embed/uvwx1234" },
    { title: "Volleyball Highlight 2", url: "https://www.youtube.com/embed/yzab5678" },
  ],
};

function Sportsvideos() {
  const [selectedSport, setSelectedSport] = useState("Cricket");

  return (
    <div className="bg-gray-50 min-h-screen pt-28 pb-20 px-6 md:px-12">
      {/* Page Title */}
      <h1 className="text-5xl font-extrabold text-center mb-12 text-gray-800">
        Sports Highlights
      </h1>

      {/* Category Tabs */}
      <div className="flex justify-center mb-10 space-x-4 flex-wrap">
        {Object.keys(sportsData).map((sport) => (
          <button
            key={sport}
            onClick={() => setSelectedSport(sport)}
            className={`px-5 py-2 font-semibold rounded-full transition-all duration-300 border ${
              selectedSport === sport
                ? "bg-blue-600 text-white shadow-lg border-blue-600"
                : "bg-white text-gray-700 hover:bg-blue-100 border-gray-200"
            }`}
          >
            {sport}
          </button>
        ))}
      </div>

      {/* Video Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {sportsData[selectedSport].map((video, index) => (
          <div
            key={index}
            className="bg-white rounded-3xl shadow-2xl overflow-hidden transform hover:-translate-y-2 hover:scale-105 transition-transform duration-300"
          >
            <div className="relative w-full h-56 md:h-64">
              <iframe
                className="w-full h-full rounded-t-3xl"
                src={video.url}
                title={video.title}
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              ></iframe>
            </div>

            <div className="p-6 border-t border-gray-100">
              <h2 className="text-lg md:text-xl font-semibold text-gray-800">
                {video.title}
              </h2>
              <p className="text-gray-500 text-sm mt-2">
                {selectedSport} Highlight Video
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Bottom Padding */}
      <div className="mt-20"></div>
    </div>
  );
}

export default Sportsvideos;
