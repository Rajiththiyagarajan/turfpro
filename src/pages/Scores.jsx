import React, { useEffect, useState } from "react";

function Scores() {
  const [matches, setMatches] = useState([]);
  const [scores, setScores] = useState({});

  useEffect(() => {
    // 1. fetch list of matches
    const fetchMatches = async () => {
      try {
        const res = await fetch("https://cricscore-api.appspot.com/csa");
        const data = await res.json();
        setMatches(data.slice(0, 5)); // limit to first 5 matches
      } catch (error) {
        console.error(error);
      }
    };

    fetchMatches();

    // refresh matches every 30 seconds
    const interval = setInterval(fetchMatches, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    // 2. fetch score for each match
    const fetchScores = async () => {
      const newScores = {};
      for (const m of matches) {
        try {
          const res = await fetch(
            `https://cricscore-api.appspot.com/csa?id=${m.id}`
          );
          const json = await res.json();
          newScores[m.id] = json[0]; // first item has score
        } catch (err) {
          console.error(err);
        }
      }
      setScores(newScores);
    };

    if (matches.length > 0) fetchScores();
  }, [matches]);

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <h1 className="text-3xl font-bold text-center mb-6 text-indigo-700">
        Live Cricket Scores
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {matches.length === 0 && (
          <p className="text-center col-span-full">No live matches found.</p>
        )}

        {matches.map((m) => {
          const s = scores[m.id];
          return (
            <div
              key={m.id}
              className="bg-white rounded-xl shadow-lg p-5 border-l-4 border-indigo-500 hover:shadow-xl transition"
            >
              <h2 className="text-xl font-bold mb-2">
                {m.t1} vs {m.t2}
              </h2>

              {s ? (
                <>
                  <p className="text-lg font-semibold text-gray-800">
                    {s.score}
                  </p>
                  <p className="text-sm text-gray-500 mt-1">
                    {s.status || "Live"}
                  </p>
                </>
              ) : (
                <p className="text-gray-500">Fetching score…</p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default Scores;
