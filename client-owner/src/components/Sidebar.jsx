import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const links = [
    { name: "Dashboard", path: "/" },
    { name: "Parking Management", path: "/parking" },
    { name: "Slot Management", path: "/slots" },
    { name: "Bookings", path: "/bookings" },
    { name: "Revenue", path: "/revenue" },
  ];

  const handleLogout = () => {
    localStorage.removeItem("ownerToken");
    localStorage.removeItem("ownerUser");
    navigate("/auth");
  };

  const user = JSON.parse(localStorage.getItem("ownerUser") || "{}");

  return (
    <div className="w-64 bg-gray-900 text-white min-h-screen flex flex-col">
      <div className="p-6">
        <h1 className="text-2xl font-bold text-blue-400">Owner Panel</h1>
        {user.name && (
          <p className="text-sm text-gray-400 mt-2">Welcome, {user.name}</p>
        )}
      </div>
      <nav className="flex-1 px-4 space-y-2">
        {links.map((link) => (
          <Link
            key={link.name}
            to={link.path}
            className={`block px-4 py-3 rounded-md transition-colors ${
              location.pathname === link.path
                ? "bg-blue-600 text-white"
                : "text-gray-300 hover:bg-gray-800 hover:text-white"
            }`}
          >
            {link.name}
          </Link>
        ))}
      </nav>
      <div className="p-4 border-t border-gray-800">
        <button
          onClick={handleLogout}
          className="w-full text-left px-4 py-2 text-red-400 hover:text-red-300 transition-colors"
        >
          Logout
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
