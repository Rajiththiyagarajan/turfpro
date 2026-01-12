import React from "react";

function PageUnderConstruction() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-purple-500 via-pink-500 to-red-500 text-white">
      
      {/* Loading Spinner */}
      <div className="border-8 border-white border-t-transparent border-b-transparent rounded-full w-20 h-20 animate-spin mb-6"></div>
      
      {/* Main Text */}
      <h1 className="text-3xl font-bold mb-2">Page Under Construction</h1>
      <p className="text-lg font-light animate-pulse">Please wait, something awesome is coming!</p>
    </div>
  );
}

export default PageUnderConstruction;
