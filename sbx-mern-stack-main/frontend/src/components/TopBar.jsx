import { useState, useEffect, useRef } from "react";
import { FiMenu, FiUser, FiLogOut, FiChevronDown } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const TopBar = ({ isOpen, setIsOpen }) => {
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const { user, logout, isAuthenticated } = useAuth();
  const profileMenuRef = useRef(null);

  const onLogout = () => {
    setProfileMenuOpen(false);
    logout();
    navigate("/login");
  };

  useEffect(() => {
    const onOutsideClick = (event) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target)) {
        setProfileMenuOpen(false);
      }
    };

    if (profileMenuOpen) {
      window.addEventListener("mousedown", onOutsideClick);
    } else {
      window.removeEventListener("mousedown", onOutsideClick);
    }

    return () => window.removeEventListener("mousedown", onOutsideClick);
  }, [profileMenuOpen]);

  return (
    <div className="fixed top-0 left-0 right-0 z-30 bg-white border-b border-gray-200">
      <div className="flex items-center justify-between gap-4 px-4 py-3">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
          aria-label="Toggle sidebar"
        >
          <FiMenu className="w-6 h-6 text-gray-700" />
        </button>

        <h2 className="text-xl font-semibold text-indigo-600">QRMS Dashboard</h2>

        <div className="relative" ref={profileMenuRef}>
          {isAuthenticated && user ? (
            <>
              <button
                onClick={() => setProfileMenuOpen((prev) => !prev)}
                className="flex items-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-1 hover:bg-gray-100 transition"
                aria-label="Profile menu"
                type="button"
              >
                <FiUser className="w-5 h-5 text-indigo-600" />
                <FiChevronDown className={`w-4 h-4 text-gray-500 transition-transform ${profileMenuOpen ? "rotate-180" : ""}`} />
              </button>

              {profileMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-lg bg-white border border-gray-200 shadow-lg z-50">
                  <div className="p-3 border-b border-gray-100">
                    <p className="text-sm font-semibold text-gray-800 truncate">{user.username}</p>
                    <p className="text-xs text-gray-500 capitalize">{user.role} role</p>
                    <p className="text-xs text-gray-500 truncate">{user.email}</p>
                  </div>
                  <button
                    onClick={onLogout}
                    className="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                    type="button"
                  >
                    <div className="flex items-center gap-2">
                      <FiLogOut className="w-4 h-4" />
                      Logout
                    </div>
                  </button>
                </div>
              )}
            </>
          ) : (
            <span className="text-sm text-gray-500">Not signed in</span>
          )}
        </div>
      </div>
    </div>
  );
};

export default TopBar;

