import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";

function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const user = JSON.parse(localStorage.getItem("user"));
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <nav className="fixed w-full z-50 bg-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">

          {/* Logo */}
          <div className="flex-shrink-0">
            <Link
              to="/"
              className="text-gray-800 font-bold text-xl tracking-wide hover:text-gray-600 transition"
            >
              Elevens
            </Link>
          </div>

          {/* Right Section */}
          <div className="flex items-center space-x-3">

            {/* Book Button (DESKTOP ONLY) */}
            <Link
              to="/book"
              className="hidden sm:inline-block bg-gray-800 text-white px-4 py-2 rounded-lg hover:bg-gray-700 shadow-lg transition transform hover:scale-105"
            >
              Book Your Spot
            </Link>

            {/* User / Login */}
            {user ? (
              <div className="hidden sm:flex items-center gap-2">
                <AccountCircleIcon className="text-gray-800 w-6 h-6" />
                <span className="text-gray-800 font-medium">
                  {user.email.split("@")[0]}
                </span>
                <button
                  onClick={handleLogout}
                  className="bg-red-500 px-2 py-1 rounded hover:bg-red-600 text-white"
                >
                  Logout
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="hidden sm:inline-block bg-black text-white px-4 py-2 rounded-lg  hover:bg-gray-800 shadow-lg transition transform hover:scale-105"
              >
                Login / Signup
              </Link>
            )}

            {/* Hamburger */}
            <button
              onClick={() => setIsOpen(true)}
              className="text-gray-800 focus:outline-none p-1 rounded-md hover:bg-gray-200 transition"
            >
              <svg
                className="w-6 h-6"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <rect x="7" y="4" width="18" height="2.5" rx="1.25" />
                <rect x="4" y="10.5" width="20" height="3" rx="1.5" />
                <rect x="9" y="17.5" width="12" height="2.5" rx="1.25" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Overlay */}
      <div
        className={`fixed inset-0 bg-black/20 backdrop-blur-sm transition-opacity duration-300 z-40 ${
          isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
        onClick={() => setIsOpen(false)}
      />

      {/* Sidebar */}
      <div
        className={`fixed top-0 left-0 h-full bg-white shadow-xl transform transition-transform duration-300 z-50
        ${isOpen ? "translate-x-0" : "-translate-x-full"}
        w-4/5 sm:w-[35%]`}
      >
        {/* Close */}
        <button
          onClick={() => setIsOpen(false)}
          className="absolute top-5 right-5 text-gray-800 p-2 rounded-full hover:bg-gray-200 transition"
        >
          <svg
            className="w-8 h-8"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>

        <div className="flex flex-col items-center justify-center h-full space-y-7 mt-10">

          {/* Mobile Book Button */}
          <Link
            to="/book"
            onClick={() => setIsOpen(false)}
            className="bg-gray-800 text-white px-6 py-3 rounded-lg text-lg font-medium hover:bg-gray-700 transition"
          >
            Book Your Spot
          </Link>

          <Link to="/" onClick={() => setIsOpen(false)} className="text-xl text-gray-800 hover:text-gray-600 font-medium">Home</Link>
          <Link to="/about" onClick={() => setIsOpen(false)} className="text-xl text-gray-800 hover:text-gray-600 font-medium">About</Link>
          <Link to="/videos" onClick={() => setIsOpen(false)} className="text-xl text-gray-800 hover:text-gray-600 font-medium">Videos</Link>
          <Link to="/partnership-form" onClick={() => setIsOpen(false)} className="text-xl text-gray-800 hover:text-gray-600 font-medium">Partner With Us</Link>
          <Link to="/contact" onClick={() => setIsOpen(false)} className="text-xl text-gray-800 hover:text-gray-600 font-medium">Contact</Link>
          <Link to="/shop" onClick={() => setIsOpen(false)} className="text-xl text-gray-800 hover:text-gray-600 font-medium">Shop</Link>

          {!user && (
            <Link to="/login" onClick={() => setIsOpen(false)} className="text-xl text-gray-800 hover:text-gray-600 font-medium">
              Login / Signup
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
