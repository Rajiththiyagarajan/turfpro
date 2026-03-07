import React, { useState, useRef, useEffect } from "react";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import { useSelector, useDispatch } from "react-redux";
import { logout, openAuthModal } from "../features/auth/authSlice";
import { isApprovedOwner } from "../utils/accessControl";
import { Link, useNavigate, useLocation } from "react-router-dom";
function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
const location = useLocation();
const currentPath = location.pathname;
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const role = user?.role;
  const approvedOwner = isApprovedOwner(user);
  const canManageTurfs = role === "admin" || approvedOwner;
  const userMenuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);


  const handleLogout = () => {
    dispatch(logout());
    setUserMenuOpen(false);
    navigate("/");
  };
const getLinkClass = (path) => {
  const isActive = currentPath === path;

  return `px-6 py-2 rounded-lg text-lg transition ${
    isActive
      ? "bg-green-500 text-white font-semibold shadow-lg"
      : "text-gray-700 hover:bg-gray-100"
  }`;
};
  return (
    <nav className="fixed w-full z-50 bg-white shadow-md">
      <div className="mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Logo */}
          <div className="shrink-0">
            <Link
              to="/"
              className="text-gray-800 font-bold text-xl tracking-wide hover:text-gray-600 transition"
            >
              Turf
            </Link>
          </div>

          {/* Right Section */}
          <div className="flex items-center space-x-3">
            {role === "admin" && (
              <Link
                to="/admin/dashboard"
                className="hidden sm:inline-block bg-black text-white px-4 py-2 rounded-lg hover:bg-gray-800 shadow-lg transition"
              >
                Admin Dashboard
              </Link>
            )}

            {approvedOwner && (
              <>
                <Link
                  to="/owner/dashboard"
                  className="hidden sm:inline-block bg-black text-white px-4 py-2 rounded-lg hover:bg-gray-800 shadow-lg transition"
                >
                  Owner Dashboard
                </Link>
              </>
            )}

            {canManageTurfs && (
              <Link
                to="/owner/add-turf"
                className="hidden sm:inline-block bg-gray-800 text-white px-4 py-2 rounded-lg hover:bg-gray-700 shadow-lg transition transform hover:scale-105"
              >
                Add Turf
              </Link>
            )}
            {/* USER MENU (DESKTOP) */}
            {user ? (
              <div ref={userMenuRef} className="relative hidden sm:block">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 bg-gray-100 px-3 py-2 rounded-lg hover:bg-gray-200 transition"
                >
                  <AccountCircleIcon className="text-gray-700" />
                  <span className="font-medium text-gray-800">
                    {user.first_name || user.email.split("@")[0]}
                  </span>
                </button>

                {/* Dropdown */}
                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-40 bg-white rounded-lg shadow-lg border overflow-hidden z-50">
                    <button
                      onClick={() => {
                        navigate("/profile");
                        setUserMenuOpen(false);
                      }}
                      className="w-full text-left px-4 py-2 hover:bg-gray-100 text-gray-700"
                    >
                      Profile
                    </button>
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2 hover:bg-red-100 text-red-600"
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={() => dispatch(openAuthModal())}
                className="hidden sm:inline-block bg-black text-white px-4 py-2 rounded-lg hover:bg-gray-800 shadow-lg transition hover:cursor-pointer"
              >
                Login / Signup
              </button>
            )}

            {/* Hamburger */}
            <button
              onClick={() => setIsOpen(true)}
              className="text-gray-800 p-1 rounded-md hover:bg-gray-200 transition"
            >
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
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
          isOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
        onClick={() => setIsOpen(false)}
      />

      {/* Sidebar */}
      <div
        className={`fixed top-0 left-0 h-full bg-white shadow-xl transform transition-transform duration-300 z-50
        ${isOpen ? "translate-x-0" : "-translate-x-full"}
        w-4/5 sm:w-[35%]`}
      >
        <button
          onClick={() => setIsOpen(false)}
          className="absolute top-5 right-5 text-gray-800 m-2 py-2 px-3 hover:cursor-pointer  rounded-full hover:bg-gray-200"
        >
          X
        </button>

        <div className="flex flex-col items-center justify-center h-full space-y-3">
          {/* <Link to="/book" onClick={() => setIsOpen(false)} className="bg-gray-800 text-white px-6 py-3 rounded-lg text-lg">
            Book Your Spot
          </Link> */}
          {role === "admin" && (
            <Link
              to="/admin/dashboard"
              onClick={() => setIsOpen(false)}
              className="bg-black text-white px-6 py-3 rounded-lg text-lg"
            >
              Admin Dashboard
            </Link>
          )}

          {approvedOwner && (
            <>
              <Link
                to="/owner/dashboard"
                onClick={() => setIsOpen(false)}
                className="bg-black text-white px-6 py-3 rounded-lg text-lg"
              >
                Owner Dashboard
              </Link>
            </>
          )}

          {canManageTurfs && (
            <Link
              to="/owner/add-turf"
              onClick={() => setIsOpen(false)}
              className="bg-gray-800 text-white px-6 py-3 rounded-lg text-lg"
            >
              Add Turf
            </Link>
          )}
          <Link
            to="/"
            onClick={() => setIsOpen(false)}
            className={getLinkClass("/")}
          >
            Home
          </Link>
          <Link
            to="/about"
            onClick={() => setIsOpen(false)}
            className={getLinkClass("/about")}
          >
            About
          </Link>
          <Link
            to="/contact"
            onClick={() => setIsOpen(false)}
            className={getLinkClass("/contact")}
          >
            Contact
          </Link>
          {/* <Link to="/shop" onClick={() => setIsOpen(false)}>Shop</Link> */}

          {user ? (
            <>
              <button
                onClick={() => {
                  navigate("/profile");
                  setUserMenuOpen(false);
                  setIsOpen(false);
                }}
                className="text-gray-800 font-medium hover:cursor-pointer m-2 px-3 py-1 rounded-sm hover:bg-green-500"
              >
                Profile
              </button>
              <button
                onClick={handleLogout}
                className="text-red-600 font-medium hover:cursor-pointer m-2 px-3 py-1 rounded-sm hover:bg-red-600 hover:text-white"
              >
                Logout
              </button>
            </>
          ) : (
            <button
              onClick={() => {
                dispatch(openAuthModal());
                setIsOpen(false);
              }}
              className="bg-black text-white px-4 py-2 rounded-lg hover:cursor-pointer"
            >
              Login / Signup
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;

