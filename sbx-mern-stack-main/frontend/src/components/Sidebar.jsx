import { Link, useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { FiX } from "react-icons/fi";
import { planningLinks } from "../sidebar/Planning";
import { batchTestLinks } from "../sidebar/BatchTest";

const Sidebar = ({ isOpen, setIsOpen }) => {
  const [activeGroup, setActiveGroup] = useState("planning");
  const location = useLocation();
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const isActive = (path, exact = false) => {
    if (location.pathname === path) return true;
    if (exact) return false;
    return location.pathname.startsWith(path + "/");
  };

  const linkItems = activeGroup === "planning" ? planningLinks : batchTestLinks;

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 md:hidden z-30"
          onClick={() => setIsOpen(false)}
        />
      )}
      <aside
        className={`fixed top-0 md:top-16 left-0 h-screen md:h-[calc(100vh-4rem)] w-[70%] md:w-64 shadow-xl transform transition-transform duration-300 ease-in-out z-40 text-sm font-sans text-gray-700 ${isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
          }`}
        style={{ backgroundColor: "#ffffff" }}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 md:hidden">
          <span className="font-semibold text-base">Menu</span>
          <button
            onClick={() => setIsOpen(false)}
            className="p-1 rounded-md hover:bg-gray-100"
            aria-label="Close sidebar"
          >
            <FiX className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        <div className="px-4 py-2 border-b border-gray-200 flex gap-2 justify-center">
          <button
            className={`px-3 py-1 rounded-lg text-sm font-semibold ${activeGroup === "planning" ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"}`}
            onClick={() => setActiveGroup("planning")}
          >
            Planning
          </button>
          <button
            className={`px-3 py-1 rounded-lg text-sm font-semibold ${activeGroup === "batchTest" ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"}`}
            onClick={() => setActiveGroup("batchTest")}
          >
            Batch Test
          </button>
        </div>

        <nav
          className="p-4 overflow-y-auto h-full hide-scrollbar"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          <ul className="space-y-2 pb-14">
            {linkItems.map((item) => (
              <li key={item.path}>
                <Link
                  to={item.path}
                  onClick={() => setIsOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${isActive(item.path, item.exact) ? "bg-blue-50 text-blue-700 shadow" : "text-gray-700 hover:bg-gray-100"}`}
                >
                  <item.icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;
