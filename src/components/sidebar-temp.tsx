import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

const Sidebar: React.FC = () => {
  const navigate = useNavigate();   // hook to navigate
  const location = useLocation();   // hook to get current path
  const pathname = location.pathname; // current path

  // Function to style sidebar links
  const linkClass = (path: string) =>
    `block px-4 py-2 rounded-lg transition ${
      pathname === path
        ? "bg-blue-600 text-white" // active link style
        : "text-gray-300 hover:bg-gray-700" // normal link
    }`;

  // Logout handler
  const handleLogout = (event: React.MouseEvent<HTMLButtonElement>): void => {
    event.preventDefault();
    localStorage.removeItem("isLoggedIn"); // clear login flag
    navigate("/login", { replace: true });  // redirect to login page
  };

  return (
    <aside className="w-64 bg-gray-900 min-h-screen p-4 flex flex-col justify-between">
      {/* Top Section */}
      <div>
        <h2 className="text-white text-xl font-bold mb-6">Tricycle System</h2>
        <nav className="space-y-2">
          <Link to="/" className={linkClass("/")}>
            Dashboard
          </Link>
          <Link to="/franchises" className={linkClass("/franchises")}>
            Franchise Records
          </Link>
        </nav>
      </div>

      {/* Logout Button */}
      {pathname !== "/login" && (
        <button
          onClick={handleLogout}
          className="mt-6 w-full py-2 px-4 bg-red-600 rounded hover:bg-red-500 text-white font-medium transition"
        >
          Logout
        </button>
      )}
    </aside>
  );
};

export default Sidebar;
