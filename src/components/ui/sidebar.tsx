import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { supabase } from "../../lib/supabaseClient";
import { LayoutDashboard, LogOut, Menu, Users, Store } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  async function logout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error("Logout failed:", error.message);
      return;
    }

    navigate("/login");
  }

  const isActive = (path: string) => location.pathname === path;

  return (
    <aside
      className={`h-screen flex flex-col shrink-0 z-30 transition-all duration-300
        bg-gradient-to-b from-slate-900 to-slate-800 text-white shadow-2xl
        ${collapsed ? "w-20" : "w-64"}
      `}
    >
      {/* HEADER */}
      <div className="p-5 flex items-center justify-between border-b border-white/10">
        {!collapsed && (
          <div>
            <h2 className="text-lg font-bold tracking-wide">
              Admin<span className="text-blue-400">Panel</span>
            </h2>
            <p className="text-[10px] text-gray-400 mt-1">Management System</p>
          </div>
        )}

        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-2 rounded-lg hover:bg-white/10 transition"
        >
          <Menu className="h-5 w-5 text-gray-300" />
        </button>
      </div>

      {/* NAV */}
      <nav className="flex flex-col gap-2 px-3 py-4 flex-1 overflow-y-auto">
        {/* Dashboard */}
        <Button
          variant="ghost"
          className={`w-full justify-start gap-3 rounded-xl font-medium transition-all
            ${
              isActive("/")
                ? "bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-lg"
                : "text-gray-300 hover:bg-white/10 hover:text-white"
            }
          `}
          onClick={() => navigate("/")}
        >
          <LayoutDashboard className="h-5 w-5" />
          {!collapsed && "Dashboard"}
        </Button>

        {/* Drivers */}
        <Button
          variant="ghost"
          className={`w-full justify-start gap-3 rounded-xl font-medium transition-all
            ${
              isActive("/drivers")
                ? "bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-lg"
                : "text-gray-300 hover:bg-white/10 hover:text-white"
            }
          `}
          onClick={() => navigate("/drivers")}
        >
          <Users className="h-5 w-5" />
          {!collapsed && "Drivers Directory"}
        </Button>

        {/* Franchise */}
        <Button
          variant="ghost"
          className={`w-full justify-start gap-3 rounded-xl font-medium transition-all
            ${
              isActive("/franchises")
                ? "bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-lg"
                : "text-gray-300 hover:bg-white/10 hover:text-white"
            }
          `}
          onClick={() => navigate("/franchises")}
        >
          <Store className="h-5 w-5" />
          {!collapsed && "Franchise Records"}
        </Button>
      </nav>

      {/* LOGOUT */}
      <div className="p-4 border-t border-white/10">
        <Button
          variant="ghost"
          className="w-full justify-start gap-3 rounded-xl text-gray-300 hover:bg-red-500/10 hover:text-red-400 transition"
          onClick={logout}
        >
          <LogOut className="h-4 w-4" />
          {!collapsed && "Logout"}
        </Button>
      </div>
    </aside>
  );
}
